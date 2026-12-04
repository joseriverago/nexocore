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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-borde bg-white shadow-tarjeta transition-shadow hover:shadow-flotante">
      <Link href={`/productos/${producto.slug}`} className="relative block aspect-[4/3] bg-linear-to-br from-papel to-marca-50/60 p-5">
        <ImagenProducto src={producto.imagenUrl} alt={producto.nombre} prioridad={prioridad} className="transition-transform duration-300 group-hover:scale-[1.03]" />
        {producto.destacado ? (
          <span className="absolute top-3 left-3">
            <Insignia tono="voltio">Destacado</Insignia>
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-tinta-tenue">{producto.categoria.nombre}</p>
          <h3 className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold text-tinta">
            <Link href={`/productos/${producto.slug}`} className="hover:text-marca-700">
              {producto.nombre}
            </Link>
          </h3>
          <p className="text-xs text-tinta-tenue">
            Vendido por <span className="font-medium text-tinta-suave">{producto.vendedor.nombre}</span>
          </p>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2">
          <p className="font-titulo text-lg font-bold text-tinta">{soles(producto.precio)}</p>
          <Disponibilidad producto={producto} />
        </div>
        <BotonAgregarCarrito producto={producto} tamano="sm" />
      </div>
    </article>
  );
}
