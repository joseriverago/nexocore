import Link from 'next/link';
import { soles } from '@/lib/formato';
import type { ProductoResumen } from '@/lib/tipos';
import { BotonAgregarCarrito } from './BotonAgregarCarrito';
import { ImagenProducto } from './ImagenProducto';
import { Insignia } from './ui';

/** Disponibilidad visible en tarjetas y detalle. */
export function Disponibilidad({ producto }: { producto: ProductoResumen }) {
  if (!producto.disponible || producto.stock <= 0) return <Insignia tono="peligro">Agotado</Insignia>;
  if (producto.stock === 1) return <Insignia tono="alerta">Última unidad</Insignia>;
  if (producto.stock <= 3) return <Insignia tono="alerta">Últimas {producto.stock} unidades</Insignia>;
  return <Insignia tono="exito">En stock · {producto.stock}</Insignia>;
}

/** Tarjeta del catálogo: imagen, nombre, precio, disponibilidad y vendedor (HU-02 CA1). */
export function ProductCard({ producto, prioridad = false }: { producto: ProductoResumen; prioridad?: boolean }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-borde bg-white shadow-tarjeta transition-shadow hover:shadow-flotante">
      <Link href={`/productos/${producto.slug}`} className="relative block aspect-square overflow-hidden bg-[#f1f0ef]">
        <ImagenProducto src={producto.imagenUrl} alt={producto.nombre} prioridad={prioridad}
          className="transition-transform duration-300 group-hover:scale-[1.03]" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-tinta-tenue">{producto.categoria.nombre}</p>
          <h3 className="line-clamp-2 min-h-10 text-base leading-5 font-semibold text-tinta">
            <Link href={`/productos/${producto.slug}`} className="hover:text-marca-700">
              {producto.nombre}
            </Link>
          </h3>
          <p className="text-xs text-tinta-tenue">
            Vendido por <span className="font-medium text-tinta-suave">{producto.vendedor.nombre}</span>
          </p>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2">
          <p className="font-titulo text-xl font-bold text-marca-600">{soles(producto.precio)}</p>
          <Disponibilidad producto={producto} />
        </div>
        <BotonAgregarCarrito producto={producto} tamano="sm" />
      </div>
    </article>
  );
}

/** Vista de lista para comparar el precio, el vendedor y las características del catálogo. */
export function FilaProducto({ producto, prioridad }: { producto: ProductoResumen; prioridad: boolean }) {
  const href = `/productos/${producto.slug}`;
  return (
    <article className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-5 sm:grid-cols-[9rem_minmax(0,1fr)_11rem] sm:gap-x-6 xl:grid-cols-[11rem_minmax(0,1fr)_8.5rem_10rem]">
      <Link href={href} className="block aspect-square overflow-hidden sm:row-span-2 xl:row-span-1 rounded-lg bg-[#f1f0ef]">
        <ImagenProducto src={producto.imagenUrl} alt={producto.nombre} prioridad={prioridad} />
      </Link>
      <div className="min-w-0 sm:row-span-2 xl:row-span-1">
        <h2 className="font-titulo text-base leading-tight font-bold sm:text-xl">
          <Link href={href} className="hover:text-marca-700">{producto.nombre}</Link>
        </h2>
        <p className="mt-2 text-sm text-tinta-suave">Vendido por {producto.vendedor.nombre}</p>
        <p className="mt-1 text-xs leading-relaxed text-tinta-tenue sm:text-sm">
          {producto.caracteristicas?.length
            ? producto.caracteristicas.map(({ nombre, valor }) => `${nombre}: ${valor}`).join(' · ')
            : producto.categoria.nombre}
        </p>
      </div>
      <div className="flex flex-col items-start gap-1.5 sm:col-start-3 sm:row-start-1 sm:self-end xl:self-center">
        <p className="font-titulo text-lg leading-tight font-bold tabular-nums sm:text-xl">{soles(producto.precio)}</p>
        <Disponibilidad producto={producto} />
      </div>
      <div className="min-w-0 sm:col-start-3 sm:row-start-2 xl:col-start-4 xl:row-start-1">
        <BotonAgregarCarrito producto={producto} tamano="sm" compacto />
      </div>
    </article>
  );
}
