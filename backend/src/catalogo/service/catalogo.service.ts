import { Inject, Injectable } from '@nestjs/common';
import { AccesoDenegadoError, NoEncontradoError, ReglaNegocioError } from '../../comun/errores';
import { Transaccion } from '../../comun/transaccion';
import { aSlug } from '../../comun/utilidades';
import { ICUENTAS, ICuentas, NOMBRE_TIENDA } from '../../cuentas/service/cuentas.interface';
import { ILOGISTICA, ILogistica } from '../../logistica/service/logistica.interface';
import { Categoria } from '../entity/categoria.entity';
import { Especificacion } from '../entity/especificacion.entity';
import { DatosProducto, Producto } from '../entity/producto.entity';
import { ICATEGORIA_REPOSITORY, ICategoriaRepository } from '../repository/categoria.repository';
import { FiltroProductos, IPRODUCTO_REPOSITORY, IProductoRepository } from '../repository/producto.repository';
import { ICatalogo, ProductoDisponible } from './catalogo.interface';

@Injectable()
export class CatalogoService implements ICatalogo {
  constructor(
    @Inject(IPRODUCTO_REPOSITORY) private readonly productos: IProductoRepository,
    @Inject(ICATEGORIA_REPOSITORY) private readonly categorias: ICategoriaRepository,
    @Inject(ILOGISTICA) private readonly logistica: ILogistica,
    @Inject(ICUENTAS) private readonly cuentas: ICuentas,
    private readonly transaccion: Transaccion,
  ) {}

  async listarProductos(filtro: FiltroProductos): Promise<ProductoDisponible[]> {
    const productos = await this.productos.buscar(filtro);
    // Con ids (carrito e inventario) vuelven también los no publicables: el DTO los marca como no disponibles.
    return this.completar(filtro.ids ? productos : productos.filter((p) => p.esPublicable()));
  }

  async obtenerDetalle(slug: string): Promise<ProductoDisponible> {
    const producto = await this.productos.porSlug(slug);
    if (!producto || !producto.esPublicable()) {
      throw new NoEncontradoError('Producto no encontrado');
    }
    const [detalle] = await this.completar([producto]);
    return detalle;
  }

  async obtenerProductos(ids: string[]): Promise<ProductoDisponible[]> {
    return this.completar(await this.productos.porIds(ids));
  }

  async listarPorVendedor(vendedorId: string | null): Promise<ProductoDisponible[]> {
    return this.completar(await this.productos.porVendedor(vendedorId));
  }

  async registrarProducto(datos: DatosProducto, vendedorId: string | null): Promise<ProductoDisponible> {
    return this.transaccion.ejecutar(async () => {
      const categoria = await this.buscarCategoria(datos.categoriaId);
      const producto = new Producto();
      producto.vendedorId = vendedorId;
      producto.categoria = categoria;
      producto.slug = await this.generarSlug(datos.nombre);
      producto.imagenUrl = datos.imagenUrl || `/productos/${categoria.slug}.svg`;
      producto.especificaciones = [];
      producto.activo = true;
      // Solo la tienda decide qué productos se destacan en el inicio.
      producto.destacado = vendedorId === null ? (datos.destacado ?? false) : false;
      producto.actualizar(datos);
      const vendedor = await this.nombreVendedor(vendedorId);
      producto.indexarBusqueda(vendedor);
      const guardado = await this.productos.guardar(producto);
      await this.logistica.establecerStock(guardado.id, datos.stock);
      return { producto: guardado, stock: datos.stock, vendedor };
    });
  }

  async actualizarProducto(id: string, datos: Partial<DatosProducto>, vendedorId: string | null): Promise<ProductoDisponible> {
    return this.transaccion.ejecutar(async () => {
      const producto = await this.productos.porId(id);
      if (!producto) {
        throw new NoEncontradoError('Producto no encontrado');
      }
      this.verificarPropietario(producto, vendedorId);
      if (datos.categoriaId !== undefined) {
        producto.categoria = await this.buscarCategoria(datos.categoriaId);
      }
      if (vendedorId === null && datos.destacado !== undefined) {
        producto.destacado = datos.destacado;
      }
      // Las especificaciones se reemplazan completas; si no llegan, se conservan las actuales.
      const especificaciones =
        datos.especificaciones ?? (producto.especificaciones ?? []).map((e) => ({ nombre: e.nombre, valor: e.valor }));
      producto.actualizar({ ...datos, especificaciones });
      const vendedor = await this.nombreVendedor(producto.vendedorId);
      producto.indexarBusqueda(vendedor);
      const guardado = await this.productos.guardar(producto);
      if (datos.stock !== undefined) {
        await this.logistica.establecerStock(guardado.id, datos.stock);
      }
      const stock = datos.stock ?? (await this.logistica.consultarStock([guardado.id])).get(guardado.id) ?? 0;
      return { producto: guardado, stock, vendedor };
    });
  }

  async completarTextosDeBusqueda(): Promise<number> {
    const pendientes = await this.productos.sinTextoDeBusqueda();
    for (const producto of pendientes) {
      producto.indexarBusqueda(await this.nombreVendedor(producto.vendedorId));
      await this.productos.guardarTextoDeBusqueda(producto.id, producto.busqueda);
    }
    return pendientes.length;
  }

  listarCategorias(): Promise<Categoria[]> {
    return this.categorias.todas();
  }

  /** Genera un slug único a partir del nombre: «Ryzen 5 7600» → «ryzen-5-7600», «ryzen-5-7600-2»… */
  private async generarSlug(nombre: string): Promise<string> {
    const base = aSlug(nombre) || 'producto';
    let slug = base;
    for (let n = 2; await this.productos.porSlug(slug); n++) {
      slug = `${base}-${n}`;
    }
    return slug;
  }

  private verificarPropietario(producto: Producto, vendedorId: string | null): void {
    if (!producto.perteneceA(vendedorId)) {
      throw new AccesoDenegadoError('Este producto pertenece a otro vendedor');
    }
  }

  private async buscarCategoria(id: string): Promise<Categoria> {
    const categoria = await this.categorias.porId(id);
    if (!categoria) {
      throw new ReglaNegocioError('La categoría no existe', { errores: { categoriaId: 'Elige una categoría' } });
    }
    return categoria;
  }

  /** Agrega a cada producto su stock y el nombre de su vendedor. */
  private async completar(productos: Producto[]): Promise<ProductoDisponible[]> {
    const stock = await this.logistica.consultarStock(productos.map((p) => p.id));
    const ids = [...new Set(productos.map((p) => p.vendedorId))];
    const nombres = new Map(await Promise.all(ids.map(async (id) => [id, await this.nombreVendedor(id)] as const)));
    return productos.map((producto) => ({
      producto: Object.assign(producto, {
        especificaciones: producto.especificaciones ?? ([] as Especificacion[]),
      }),
      stock: stock.get(producto.id) ?? 0,
      vendedor: nombres.get(producto.vendedorId) ?? NOMBRE_TIENDA,
    }));
  }

  private async nombreVendedor(vendedorId: string | null): Promise<string> {
    if (!vendedorId) return NOMBRE_TIENDA;
    return (await this.cuentas.obtenerVendedor(vendedorId))?.razonSocial ?? 'Vendedor';
  }
}
