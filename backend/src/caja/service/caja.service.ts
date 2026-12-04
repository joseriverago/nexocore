import { Inject, Injectable } from '@nestjs/common';
import { ConflictoError, NoEncontradoError } from '../../comun/errores';
import { Transaccion } from '../../comun/transaccion';
import { Boleta, Comprobante, Factura } from '../entity/comprobante.entity';
import { Billetera, EstadoPago, MedioPago } from '../entity/enums';
import { InicioPago, Pago, PagoBilletera, PagoContraEntrega, PagoTarjeta } from '../entity/pago.entity';
import {
  ICOMPROBANTE_REPOSITORY,
  IComprobanteRepository,
  ICUPON_REPOSITORY,
  ICuponRepository,
  IPAGO_REPOSITORY,
  IPagoRepository,
} from '../repository/caja.repositories';
import {
  ContextoPago,
  DatosComprobante,
  ICaja,
  ItemImporte,
  TASA_IGV,
  Totales,
  VerificacionPago,
} from './caja.interface';
import { IPASARELA_PAGO, IPasarelaPago } from './pasarela-pago.interface';

const aSoles = (centimos: number) => centimos / 100;

@Injectable()
export class CajaService implements ICaja {
  constructor(
    @Inject(IPAGO_REPOSITORY) private readonly pagos: IPagoRepository,
    @Inject(ICOMPROBANTE_REPOSITORY) private readonly comprobantes: IComprobanteRepository,
    @Inject(ICUPON_REPOSITORY) private readonly cupones: ICuponRepository,
    @Inject(IPASARELA_PAGO) private readonly pasarela: IPasarelaPago,
    private readonly transaccion: Transaccion,
  ) {}

  /**
   * Los precios incluyen IGV. Se calcula en céntimos para no acumular errores de redondeo:
   * total = subtotal − descuento; operación gravada = total / 1,18; IGV = total − gravada.
   */
  async calcularTotales(items: ItemImporte[], codigoCupon?: string | null): Promise<Totales> {
    const subtotal = items.reduce((suma, i) => suma + Math.round(i.precioUnitario * 100) * i.cantidad, 0);

    let descuento = 0;
    let cupon: Totales['cupon'] = null;
    let avisoCupon: string | null = null;
    if (codigoCupon?.trim()) {
      const encontrado = await this.cupones.porCodigo(codigoCupon);
      if (encontrado?.esValido(new Date())) {
        descuento = encontrado.calcularDescuento(subtotal);
        cupon = { codigo: encontrado.codigo, porcentaje: encontrado.porcentaje };
      } else {
        avisoCupon = encontrado ? 'Este cupón ya no está vigente' : 'Este cupón no existe';
      }
    }

    const total = subtotal - descuento;
    const operacionGravada = Math.round(total / (1 + TASA_IGV));
    return {
      subtotal: aSoles(subtotal),
      descuento: aSoles(descuento),
      operacionGravada: aSoles(operacionGravada),
      igv: aSoles(total - operacionGravada),
      total: aSoles(total),
      cupon,
      avisoCupon,
    };
  }

  async iniciarPago(
    pedidoId: string,
    monto: number,
    medio: MedioPago,
    codigoOperacion: string | undefined,
    contexto: ContextoPago,
  ): Promise<InicioPago> {
    const pago = this.crearPago(medio, contexto.billetera, codigoOperacion);
    pago.pedidoId = pedidoId;
    pago.monto = monto;
    const inicio = await pago.iniciar(this.pasarela, contexto.numeroPedido);
    await this.pagos.guardar(pago);
    return inicio;
  }

  async verificarPago(pedidoId: string): Promise<VerificacionPago> {
    const pago = await this.buscarPago(pedidoId);
    if (pago.estado === EstadoPago.PAGADO) {
      return { aprobado: true };
    }
    if (pago instanceof PagoTarjeta) {
      const consulta = await this.pasarela.consultarEstado(pago.sesionId);
      if (consulta.estado === EstadoPago.PAGADO) {
        pago.confirmar();
        await this.pagos.guardar(pago);
        return { aprobado: true };
      }
      return { aprobado: false, urlPago: consulta.url ?? null };
    }
    if (pago instanceof PagoContraEntrega) {
      // Se cobra al entregar: el pedido se confirma con el pago pendiente.
      return { aprobado: pago.estado !== EstadoPago.RECHAZADO };
    }
    // Yape o Plin: solo después de que el administrador verifica la operación.
    return { aprobado: false };
  }

  async confirmarOperacion(pedidoId: string): Promise<Pago> {
    const pago = await this.buscarBilletera(pedidoId);
    pago.confirmar();
    return this.pagos.guardar(pago);
  }

  async rechazarOperacion(pedidoId: string): Promise<Pago> {
    const pago = await this.buscarBilletera(pedidoId);
    pago.rechazar();
    return this.pagos.guardar(pago);
  }

  async emitirComprobante(datos: DatosComprobante): Promise<Comprobante> {
    return this.transaccion.ejecutar(async () => {
      const existente = await this.comprobantes.porPedido(datos.pedidoId);
      if (existente) return existente;

      const esFactura = datos.documento.length === 11;
      const comprobante = esFactura
        ? Object.assign(new Factura(), { ruc: datos.documento, razonSocial: datos.nombreCliente })
        : Object.assign(new Boleta(), { dni: datos.documento, nombreCliente: datos.nombreCliente });
      comprobante.serie = esFactura ? Factura.SERIE : Boleta.SERIE;
      comprobante.numero = await this.comprobantes.siguienteNumero(comprobante.serie);
      comprobante.pedidoId = datos.pedidoId;
      comprobante.operacionGravada = datos.operacionGravada;
      comprobante.igv = datos.igv;
      comprobante.total = datos.total;
      return this.comprobantes.guardar(comprobante);
    });
  }

  async obtenerComprobante(pedidoId: string): Promise<Comprobante> {
    const comprobante = await this.comprobantes.porPedido(pedidoId);
    if (!comprobante) {
      throw new NoEncontradoError('El comprobante se emite cuando el pedido queda confirmado');
    }
    return comprobante;
  }

  obtenerPagos(pedidoIds: string[]): Promise<Pago[]> {
    return this.pagos.porPedidos(pedidoIds);
  }

  private crearPago(medio: MedioPago, billetera?: Billetera, codigoOperacion?: string): Pago {
    switch (medio) {
      case MedioPago.TARJETA:
        return new PagoTarjeta();
      case MedioPago.BILLETERA: {
        const pago = new PagoBilletera();
        pago.billetera = billetera ?? Billetera.YAPE;
        pago.registrarOperacion(codigoOperacion ?? '');
        return pago;
      }
      default:
        return new PagoContraEntrega();
    }
  }

  private async buscarPago(pedidoId: string): Promise<Pago> {
    const pago = await this.pagos.porPedido(pedidoId);
    if (!pago) {
      throw new NoEncontradoError('El pedido no tiene un pago registrado');
    }
    return pago;
  }

  private async buscarBilletera(pedidoId: string): Promise<PagoBilletera> {
    const pago = await this.buscarPago(pedidoId);
    if (!(pago instanceof PagoBilletera)) {
      throw new ConflictoError('Este pedido no se pagó con Yape ni con Plin');
    }
    return pago;
  }
}
