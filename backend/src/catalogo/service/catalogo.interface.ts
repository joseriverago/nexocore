import { Categoria } from '../entity/categoria.entity';
import { DatosProducto, Producto } from '../entity/producto.entity';
import { FiltroProductos } from '../repository/producto.repository';

export const ICATALOGO = Symbol('ICatalogo');

/** Producto con su stock (de Logística) y el nombre de su vendedor (de Cuentas). */
export interface ProductoDisponible {
  producto: Producto;
  stock: number;
  vendedor: string;
}

/** Interfaz provista por el subsistema Catálogo. */
export interface ICatalogo {
  listarProductos(filtro: FiltroProductos): Promise<ProductoDisponible[]>;
  obtenerDetalle(slug: string): Promise<ProductoDisponible>;
  /** Precios vigentes para registrar un pedido; incluye los productos inactivos. */
  obtenerProductos(ids: string[]): Promise<ProductoDisponible[]>;
  /** vendedorId null: productos de la tienda NexoCore (los gestiona el administrador). */
  listarPorVendedor(vendedorId: string | null): Promise<ProductoDisponible[]>;
  registrarProducto(datos: DatosProducto, vendedorId: string | null): Promise<ProductoDisponible>;
  actualizarProducto(id: string, datos: Partial<DatosProducto>, vendedorId: string | null): Promise<ProductoDisponible>;
  listarCategorias(): Promise<Categoria[]>;
  /** Arma el texto de búsqueda de los productos que aún no lo tienen; devuelve cuántos completó. */
  completarTextosDeBusqueda(): Promise<number>;
}
