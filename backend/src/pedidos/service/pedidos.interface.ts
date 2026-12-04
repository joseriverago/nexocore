import { Billetera, MedioPago } from '../../caja/entity/enums';
import { InicioPago } from '../../caja/entity/pago.entity';
import { Pedido, SubPedido } from '../entity/pedido.entity';

export const IPEDIDOS = Symbol('IPedidos');

export interface ItemSolicitado {
  productoId: string;
  cantidad: number;
}

export interface DatosPedido {
  datosCliente: { nombres: string; documento: string; correo: string; telefono: string };
  direccionEntrega: { direccion: string; distrito: string; referencia?: string };
  items: ItemSolicitado[];
  medioPago: MedioPago;
  billetera?: Billetera;
  codigoOperacion?: string;
  codigoCupon?: string;
}

export interface PedidoRegistrado {
  pedido: Pedido;
  pago: InicioPago;
}

/** Interfaz provista por el subsistema Pedidos. */
export interface IPedidos {
  registrarPedido(datos: DatosPedido, clienteId: string | null): Promise<PedidoRegistrado>;
  confirmarPedido(pedidoId: string): Promise<Pedido>;
  obtenerPedido(numero: string): Promise<Pedido>;
  listarPedidos(): Promise<Pedido[]>;
  listarPorVendedor(vendedorId: string): Promise<SubPedido[]>;
  listarPorCliente(clienteId: string): Promise<Pedido[]>;
  verificarPagoBilletera(pedidoId: string, aprobado: boolean): Promise<Pedido>;
}
