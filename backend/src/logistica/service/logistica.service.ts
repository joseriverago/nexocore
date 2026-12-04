import { Inject, Injectable } from '@nestjs/common';
import { AccesoDenegadoError, NoEncontradoError, StockInsuficienteError } from '../../comun/errores';
import { Transaccion } from '../../comun/transaccion';
import { Despacho, EstadoDespacho } from '../entity/despacho.entity';
import { Inventario } from '../entity/inventario.entity';
import { IDESPACHO_REPOSITORY, IDespachoRepository } from '../repository/despacho.repository';
import { IINVENTARIO_REPOSITORY, IInventarioRepository } from '../repository/inventario.repository';
import { DatosDespacho, ILogistica, ItemCantidad } from './logistica.interface';

/** Suma las cantidades de un mismo producto que aparece en varias líneas. */
function agrupar(items: ItemCantidad[]): ItemCantidad[] {
  const mapa = new Map<string, ItemCantidad>();
  for (const item of items) {
    const previo = mapa.get(item.productoId);
    mapa.set(item.productoId, previo ? { ...previo, cantidad: previo.cantidad + item.cantidad } : { ...item });
  }
  return [...mapa.values()];
}

@Injectable()
export class LogisticaService implements ILogistica {
  constructor(
    @Inject(IINVENTARIO_REPOSITORY) private readonly inventarios: IInventarioRepository,
    @Inject(IDESPACHO_REPOSITORY) private readonly despachos: IDespachoRepository,
    private readonly transaccion: Transaccion,
  ) {}

  async consultarStock(productoIds: string[]): Promise<Map<string, number>> {
    const inventarios = await this.inventarios.porProductos(productoIds);
    return new Map(inventarios.map((i) => [i.productoId, i.stock]));
  }

  async verificarStock(items: ItemCantidad[]): Promise<void> {
    const solicitados = agrupar(items);
    const inventarios = await this.inventarios.porProductos(solicitados.map((i) => i.productoId));
    this.comprobar(solicitados, inventarios);
  }

  async descontarStock(items: ItemCantidad[]): Promise<void> {
    await this.transaccion.ejecutar(async () => {
      const solicitados = agrupar(items);
      const inventarios = await this.inventarios.porProductos(
        solicitados.map((i) => i.productoId),
        true,
      );
      this.comprobar(solicitados, inventarios);
      for (const item of solicitados) {
        const inventario = inventarios.find((i) => i.productoId === item.productoId)!;
        inventario.descontar(item.cantidad);
        await this.inventarios.guardar(inventario);
      }
    });
  }

  async establecerStock(productoId: string, cantidad: number): Promise<void> {
    const [existente] = await this.inventarios.porProductos([productoId]);
    const inventario = existente ?? Object.assign(new Inventario(), { productoId, stock: 0 });
    inventario.establecer(cantidad);
    await this.inventarios.guardar(inventario);
  }

  listarInventario(): Promise<Inventario[]> {
    return this.inventarios.todos();
  }

  async crearDespachos(datos: DatosDespacho[]): Promise<Despacho[]> {
    return this.transaccion.ejecutar(async () => {
      // Idempotente: si un subpedido ya tiene despacho, no se crea otro.
      const existentes = await this.despachos.porSubPedidos(datos.map((d) => d.subPedidoId));
      const resultado: Despacho[] = [...existentes];
      for (const dato of datos) {
        if (existentes.some((e) => e.subPedidoId === dato.subPedidoId)) continue;
        const despacho = new Despacho();
        despacho.numeroPedido = dato.numeroPedido;
        despacho.subPedidoId = dato.subPedidoId;
        despacho.vendedorId = dato.vendedorId;
        despacho.correoCliente = dato.correoCliente.toLowerCase();
        despacho.estado = EstadoDespacho.REGISTRADO;
        despacho.direccion = {
          destinatario: dato.destinatario,
          direccion: dato.direccion,
          distrito: dato.distrito,
          telefono: dato.telefono,
        };
        resultado.push(await this.despachos.guardar(despacho));
      }
      return resultado;
    });
  }

  listarDespachos(vendedorId?: string): Promise<Despacho[]> {
    return this.despachos.porVendedor(vendedorId);
  }

  async avanzarDespacho(id: string, vendedorId: string | null): Promise<Despacho> {
    const despacho = await this.despachos.porId(id);
    if (!despacho) {
      throw new NoEncontradoError('Despacho no encontrado');
    }
    this.verificarResponsable(despacho, vendedorId);
    despacho.avanzar();
    return this.despachos.guardar(despacho);
  }

  async seguirPedido(numero: string, correo: string): Promise<Despacho[]> {
    const despachos = await this.despachos.porPedido(numero, correo);
    if (despachos.length === 0) {
      throw new NoEncontradoError('Pedido no encontrado');
    }
    return despachos;
  }

  despachosDeSubPedidos(subPedidoIds: string[]): Promise<Despacho[]> {
    return this.despachos.porSubPedidos(subPedidoIds);
  }

  private verificarResponsable(despacho: Despacho, vendedorId: string | null): void {
    if (!despacho.estaACargoDe(vendedorId)) {
      throw new AccesoDenegadoError('Este despacho está a cargo de otro vendedor');
    }
  }

  private comprobar(solicitados: ItemCantidad[], inventarios: Inventario[]): void {
    for (const item of solicitados) {
      const inventario = inventarios.find((i) => i.productoId === item.productoId);
      const disponible = inventario?.stock ?? 0;
      if (!inventario || !inventario.hayDisponible(item.cantidad)) {
        const nombre = item.nombre ?? 'un producto';
        throw new StockInsuficienteError(
          disponible === 0
            ? `«${nombre}» ya no tiene stock. Retíralo del carrito para continuar.`
            : `Solo quedan ${disponible} unidades de «${nombre}». Reduce la cantidad para continuar.`,
          { productoId: item.productoId, disponible },
        );
      }
    }
  }
}
