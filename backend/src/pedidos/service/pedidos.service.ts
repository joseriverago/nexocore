import { randomInt } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { MedioPago } from '../../caja/entity/enums';
import { ICAJA, ICaja } from '../../caja/service/caja.interface';
import { ICATALOGO, ICatalogo, ProductoDisponible } from '../../catalogo/service/catalogo.interface';
import { ConflictoError, NoEncontradoError, PagoNoAprobadoError } from '../../comun/errores';
import { Transaccion } from '../../comun/transaccion';
import { ILOGISTICA, ILogistica, ItemCantidad } from '../../logistica/service/logistica.interface';
import { EstadoPedido, ItemPedido, Pedido, SubPedido } from '../entity/pedido.entity';
import {
  IPEDIDO_REPOSITORY,
  IPedidoRepository,
  ISUBPEDIDO_REPOSITORY,
  ISubPedidoRepository,
} from '../repository/pedido.repository';
import { DatosPedido, IPedidos, ItemSolicitado, PedidoRegistrado } from './pedidos.interface';

// Sin 0/O ni 1/I para que el número se pueda dictar sin confusiones.
const ALFABETO = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

interface LineaPedido {
  disponible: ProductoDisponible;
  cantidad: number;
}

@Injectable()
export class PedidosService implements IPedidos {
  constructor(
    @Inject(IPEDIDO_REPOSITORY) private readonly pedidos: IPedidoRepository,
    @Inject(ISUBPEDIDO_REPOSITORY) private readonly subPedidos: ISubPedidoRepository,
    @Inject(ICATALOGO) private readonly catalogo: ICatalogo,
    @Inject(ICAJA) private readonly caja: ICaja,
    @Inject(ILOGISTICA) private readonly logistica: ILogistica,
    private readonly transaccion: Transaccion,
  ) {}

  async registrarPedido(datos: DatosPedido, clienteId: string | null): Promise<PedidoRegistrado> {
    return this.transaccion.ejecutar(async () => {
      const solicitados = this.unificar(datos.items);

      // Los precios se toman del catálogo, nunca de los que envía el navegador.
      const productos = await this.catalogo.obtenerProductos(solicitados.map((i) => i.productoId));
      const lineas: LineaPedido[] = solicitados.map((item) => {
        const disponible = productos.find((p) => p.producto.id === item.productoId);
        if (!disponible || !disponible.producto.esPublicable()) {
          throw new ConflictoError('Uno de los productos ya no está a la venta. Retíralo del carrito para continuar.', {
            productoId: item.productoId,
          });
        }
        return { disponible, cantidad: item.cantidad };
      });

      await this.logistica.verificarStock(this.aItemsCantidad(lineas));

      const totales = await this.caja.calcularTotales(
        lineas.map((l) => ({ precioUnitario: l.disponible.producto.precio, cantidad: l.cantidad })),
        datos.codigoCupon,
      );

      const pedido = new Pedido();
      pedido.numero = await this.generarNumero();
      pedido.clienteId = clienteId;
      pedido.estado = EstadoPedido.PENDIENTE_PAGO;
      pedido.medioPago = datos.medioPago;
      pedido.codigoCupon = totales.cupon?.codigo ?? null;
      pedido.datosCliente = { ...datos.datosCliente, correo: datos.datosCliente.correo.toLowerCase() };
      pedido.direccionEntrega = { ...datos.direccionEntrega, referencia: datos.direccionEntrega.referencia || null };
      pedido.asignarTotales(totales);
      for (const sub of this.agruparPorVendedor(lineas)) {
        pedido.agregarSubPedido(sub);
      }
      const guardado = await this.pedidos.guardar(pedido);

      const pago = await this.caja.iniciarPago(guardado.id, guardado.total, datos.medioPago, datos.codigoOperacion, {
        numeroPedido: guardado.numero,
        billetera: datos.billetera,
      });
      return { pedido: guardado, pago };
    });
  }

  /**
   * Confirma el pedido en una sola transacción: verifica el pago, vuelve a comprobar
   * y descuenta el stock, crea un despacho por subpedido, marca el pedido CONFIRMADO
   * y emite el comprobante. Es idempotente: si ya está confirmado, no repite nada.
   */
  async confirmarPedido(pedidoId: string): Promise<Pedido> {
    return this.transaccion.ejecutar(async () => {
      const pedido = await this.pedidos.porIdBloqueado(pedidoId);
      if (!pedido) {
        throw new NoEncontradoError('Pedido no encontrado');
      }
      if (pedido.estado === EstadoPedido.CONFIRMADO) {
        return pedido;
      }
      if (pedido.estado === EstadoPedido.CANCELADO) {
        throw new ConflictoError('El pedido fue cancelado');
      }

      const verificacion = await this.caja.verificarPago(pedido.id);
      if (!verificacion.aprobado) {
        throw new PagoNoAprobadoError(
          pedido.medioPago === MedioPago.BILLETERA
            ? 'El pago con Yape o Plin está por verificar'
            : 'El pago todavía no fue aprobado',
          { urlPago: verificacion.urlPago ?? null },
        );
      }

      await this.logistica.descontarStock(
        pedido.items().map((i) => ({ productoId: i.productoId, cantidad: i.cantidad, nombre: i.nombreProducto })),
      );

      const { datosCliente, direccionEntrega } = pedido;
      await this.logistica.crearDespachos(
        pedido.subPedidos.map((sub) => ({
          numeroPedido: pedido.numero,
          subPedidoId: sub.id,
          vendedorId: sub.vendedorId,
          correoCliente: datosCliente.correo,
          destinatario: datosCliente.nombres,
          direccion: direccionEntrega.referencia
            ? `${direccionEntrega.direccion} (${direccionEntrega.referencia})`
            : direccionEntrega.direccion,
          distrito: direccionEntrega.distrito,
          telefono: datosCliente.telefono,
        })),
      );

      pedido.confirmar();
      await this.pedidos.guardar(pedido);

      await this.caja.emitirComprobante({
        pedidoId: pedido.id,
        documento: datosCliente.documento,
        nombreCliente: datosCliente.nombres,
        operacionGravada: pedido.operacionGravada(),
        igv: pedido.igv,
        total: pedido.total,
      });
      return pedido;
    });
  }

  async obtenerPedido(numero: string): Promise<Pedido> {
    const pedido = await this.pedidos.porNumero(numero);
    if (!pedido) {
      throw new NoEncontradoError('Pedido no encontrado');
    }
    return pedido;
  }

  listarPedidos(): Promise<Pedido[]> {
    return this.pedidos.todos();
  }

  listarPorVendedor(vendedorId: string): Promise<SubPedido[]> {
    return this.subPedidos.porVendedor(vendedorId);
  }

  listarPorCliente(clienteId: string): Promise<Pedido[]> {
    return this.pedidos.porCliente(clienteId);
  }

  /** El administrador revisa el código de operación de Yape o Plin y lo aprueba o lo rechaza. */
  async verificarPagoBilletera(pedidoId: string, aprobado: boolean): Promise<Pedido> {
    return this.transaccion.ejecutar(async () => {
      const pedido = await this.pedidos.porIdBloqueado(pedidoId);
      if (!pedido) {
        throw new NoEncontradoError('Pedido no encontrado');
      }
      if (pedido.medioPago !== MedioPago.BILLETERA) {
        throw new ConflictoError('Este pedido no se pagó con Yape ni con Plin');
      }
      if (pedido.estado !== EstadoPedido.PENDIENTE_PAGO) {
        throw new ConflictoError('El pago de este pedido ya fue revisado');
      }
      if (aprobado) {
        await this.caja.confirmarOperacion(pedido.id);
        return this.confirmarPedido(pedido.id);
      }
      await this.caja.rechazarOperacion(pedido.id);
      pedido.cancelar();
      return this.pedidos.guardar(pedido);
    });
  }

  /** Un subpedido por vendedor (la tienda NexoCore cuenta como uno). */
  private agruparPorVendedor(lineas: LineaPedido[]): SubPedido[] {
    const grupos = new Map<string | null, SubPedido>();
    for (const { disponible, cantidad } of lineas) {
      const vendedorId = disponible.producto.vendedorId;
      let sub = grupos.get(vendedorId);
      if (!sub) {
        sub = Object.assign(new SubPedido(), { vendedorId, items: [], subtotal: 0 });
        grupos.set(vendedorId, sub);
      }
      sub.agregarItem(
        Object.assign(new ItemPedido(), {
          productoId: disponible.producto.id,
          nombreProducto: disponible.producto.nombre,
          precioUnitario: disponible.producto.precio,
          cantidad,
        }),
      );
    }
    return [...grupos.values()];
  }

  private async generarNumero(): Promise<string> {
    for (;;) {
      const sufijo = Array.from({ length: 8 }, () => ALFABETO[randomInt(ALFABETO.length)]).join('');
      const numero = `NC-${sufijo}`;
      if (!(await this.pedidos.existeNumero(numero))) return numero;
    }
  }

  private unificar(items: ItemSolicitado[]): ItemSolicitado[] {
    const mapa = new Map<string, number>();
    for (const item of items) {
      mapa.set(item.productoId, (mapa.get(item.productoId) ?? 0) + item.cantidad);
    }
    return [...mapa].map(([productoId, cantidad]) => ({ productoId, cantidad }));
  }

  private aItemsCantidad(lineas: LineaPedido[]): ItemCantidad[] {
    return lineas.map((l) => ({ productoId: l.disponible.producto.id, cantidad: l.cantidad, nombre: l.disponible.producto.nombre }));
  }
}
