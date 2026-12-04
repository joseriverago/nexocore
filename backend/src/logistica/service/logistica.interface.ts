import { Despacho } from '../entity/despacho.entity';
import { Inventario } from '../entity/inventario.entity';

export const ILOGISTICA = Symbol('ILogistica');

export interface ItemCantidad {
  productoId: string;
  cantidad: number;
  /** Nombre del producto, para indicar cuál corregir si falta stock. */
  nombre?: string;
}

export interface DatosDespacho {
  numeroPedido: string;
  subPedidoId: string;
  vendedorId: string | null;
  correoCliente: string;
  destinatario: string;
  direccion: string;
  distrito: string;
  telefono: string;
}

/** Interfaz provista por el subsistema Logística. */
export interface ILogistica {
  consultarStock(productoIds: string[]): Promise<Map<string, number>>;
  /** Lanza StockInsuficienteError con el producto que se debe corregir. */
  verificarStock(items: ItemCantidad[]): Promise<void>;
  /** Vuelve a comprobar el stock con las filas bloqueadas y lo descuenta. */
  descontarStock(items: ItemCantidad[]): Promise<void>;
  establecerStock(productoId: string, cantidad: number): Promise<void>;
  listarInventario(): Promise<Inventario[]>;
  crearDespachos(datos: DatosDespacho[]): Promise<Despacho[]>;
  /** vendedorId undefined: todos (administrador); string: los del vendedor. */
  listarDespachos(vendedorId?: string): Promise<Despacho[]>;
  avanzarDespacho(id: string, vendedorId: string | null): Promise<Despacho>;
  seguirPedido(numero: string, correo: string): Promise<Despacho[]>;
  despachosDeSubPedidos(subPedidoIds: string[]): Promise<Despacho[]>;
}
