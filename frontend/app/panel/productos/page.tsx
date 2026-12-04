import type { Metadata } from 'next';
import Link from 'next/link';
import { BotonEnlace } from '@/components/Button';
import { IconoChip, IconoMas } from '@/components/iconos';
import { Aviso, EncabezadoPagina, EstadoVacio, Insignia } from '@/components/ui';
import { api } from '@/lib/api-client';
import { soles } from '@/lib/formato';
import { exigirRol } from '@/lib/sesion';
import type { Categoria, ProductoDetalle } from '@/lib/tipos';
import { FormularioProducto } from './FormularioProducto';

export const metadata: Metadata = { title: 'Productos' };
export const dynamic = 'force-dynamic';

type Busqueda = Promise<{ nuevo?: string; editar?: string; guardado?: string }>;

/**
 * PanelProductosPage. El administrador gestiona los productos de la tienda (HU-20) y
 * cada vendedor solo los suyos (HU-25). El formulario se abre con ?nuevo o ?editar={id}.
 */
export default async function PanelProductosPage({ searchParams }: { searchParams: Busqueda }) {
  const usuario = await exigirRol(['ADMINISTRADOR', 'VENDEDOR'], '/panel/productos');
  const { nuevo, editar, guardado } = await searchParams;
  const [productos, categorias] = await Promise.all([api.get<ProductoDetalle[]>('/productos/propios'), api.get<Categoria[]>('/categorias')]);
  const esAdmin = usuario.rol === 'ADMINISTRADOR';
  const enEdicion = typeof editar === 'string' ? productos.find((p) => p.id === editar) : undefined;
  const editarAjeno = typeof editar === 'string' && !enEdicion;
  const mostrarFormulario = nuevo !== undefined || Boolean(enEdicion);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        antetitulo="Catálogo"
        titulo={esAdmin ? 'Productos de la tienda' : 'Mis productos'}
        descripcion={
          esAdmin
            ? 'Productos que vende NexoCore. Los de cada vendedor los gestiona su dueño.'
            : // Evita el punto doble cuando la razón social termina en «S.A.C.».
              `Lo que publicas aparece en el catálogo con el nombre de ${usuario.nombre.replace(/\.$/, '')}.`
        }
        acciones={
          mostrarFormulario ? null : (
            <BotonEnlace href="/panel/productos?nuevo">
              <IconoMas className="size-4.5" />
              Nuevo producto
            </BotonEnlace>
          )
        }
      />

      {guardado ? (
        <Aviso tono="exito">{guardado === 'nuevo' ? 'Producto registrado. Ya aparece en el catálogo público.' : 'Cambios guardados. El catálogo ya muestra los nuevos datos.'}</Aviso>
      ) : null}
      {editarAjeno ? (
        <Aviso tono="peligro" titulo="No puedes ver ni editar este producto">
          El producto no existe o pertenece a otro vendedor.
        </Aviso>
      ) : null}

      {mostrarFormulario ? (
        <FormularioProducto key={enEdicion?.id ?? 'nuevo'} producto={enEdicion ?? null} categorias={categorias} puedeDestacar={esAdmin} />
      ) : null}

      {productos.length === 0 ? (
        <EstadoVacio
          icono={<IconoChip className="size-7" />}
          titulo="Todavía no hay productos"
          descripcion="Registra tu primer producto para que aparezca en el catálogo."
          accion={mostrarFormulario ? undefined : <BotonEnlace href="/panel/productos?nuevo">Registrar producto</BotonEnlace>}
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-borde bg-white shadow-tarjeta" aria-label="Listado de productos">
          <div className="hidden grid-cols-[minmax(0,2.4fr)_minmax(0,1.2fr)_7rem_6rem_6rem_5rem] gap-4 border-b border-borde bg-papel px-5 py-2.5 text-xs font-semibold text-tinta-tenue uppercase md:grid">
            <span>Nombre</span>
            <span>Categoría</span>
            <span className="text-right">Precio</span>
            <span className="text-right">Stock</span>
            <span>Estado</span>
            <span className="sr-only">Acciones</span>
          </div>
          <ul className="divide-y divide-borde">
            {productos.map((producto) => (
              <li
                key={producto.id}
                className={`grid grid-cols-2 gap-x-4 gap-y-1.5 px-5 py-3.5 text-sm md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.2fr)_7rem_6rem_6rem_5rem] md:items-center ${
                  producto.id === enEdicion?.id ? 'bg-marca-50' : ''
                }`}
              >
                <div className="col-span-2 min-w-0 md:col-span-1">
                  <Link href={`/productos/${producto.slug}`} className="line-clamp-2 font-semibold text-tinta hover:text-marca-700">
                    {producto.nombre}
                  </Link>
                  {producto.destacado ? <span className="text-xs text-voltio-700">★ Destacado</span> : null}
                </div>
                <span className="text-tinta-suave">
                  <span className="text-xs text-tinta-tenue md:hidden">Categoría: </span>
                  {producto.categoria.nombre}
                </span>
                <span className="text-right font-medium tabular-nums md:text-right">{soles(producto.precio)}</span>
                <span className={`tabular-nums md:text-right ${producto.stock <= 3 ? 'font-semibold text-alerta-700' : ''}`}>
                  <span className="text-xs font-normal text-tinta-tenue md:hidden">Stock: </span>
                  {producto.stock}
                  {producto.stock <= 3 ? <span className="sr-only"> (stock bajo)</span> : null}
                </span>
                <span className="text-right md:text-left">
                  <Insignia tono={producto.activo ? 'exito' : 'neutro'}>{producto.activo ? 'Activo' : 'Inactivo'}</Insignia>
                </span>
                <Link href={`/panel/productos?editar=${producto.id}`} className="col-span-2 text-sm font-semibold text-marca-700 hover:underline md:col-span-1 md:text-right">
                  Editar
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
