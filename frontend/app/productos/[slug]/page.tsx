import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { BotonAgregarCarrito } from '@/components/BotonAgregarCarrito';
import { IconoCamion, IconoEscudo, IconoTienda } from '@/components/iconos';
import { ImagenProducto } from '@/components/ImagenProducto';
import { Disponibilidad } from '@/components/ProductCard';
import { api, ErrorApi } from '@/lib/api-client';
import { soles } from '@/lib/formato';
import type { ProductoDetalle } from '@/lib/tipos';

type Parametros = Promise<{ slug: string }>;

/** Una sola consulta por solicitud, compartida por la metadata y la página. */
const obtenerProducto = cache(async (slug: string): Promise<ProductoDetalle | null> => {
  try {
    return await api.get<ProductoDetalle>(`/productos/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: { params: Parametros }): Promise<Metadata> {
  const producto = await obtenerProducto((await params).slug);
  if (!producto) return { title: 'Producto no encontrado' };
  return {
    title: producto.nombre,
    description: producto.descripcion.slice(0, 155),
  };
}

/** ProductoPage: especificaciones, precio, stock y vendedor (HU-05). */
export default async function ProductoPage({ params }: { params: Parametros }) {
  const producto = await obtenerProducto((await params).slug);
  if (!producto) notFound();
  const agotado = !producto.disponible || producto.stock <= 0;

  return (
    <div className="mx-auto max-w-tienda px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta" className="text-sm text-tinta-tenue">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/productos" className="hover:text-marca-700">
              Catálogo
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/productos?categoria=${producto.categoria.slug}`} className="hover:text-marca-700">
              {producto.categoria.nombre}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="truncate font-medium text-tinta-suave" aria-current="page">
            {producto.nombre}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative aspect-square rounded-3xl border border-borde bg-linear-to-br from-white to-marca-50 p-8 shadow-tarjeta sm:p-12">
          <ImagenProducto src={producto.imagenUrl} alt={producto.nombre} prioridad className={agotado ? 'opacity-60 grayscale' : ''} />
          {agotado ? (
            <span className="absolute top-5 left-5 rounded-full bg-peligro-600 px-3 py-1 text-sm font-bold text-white">Agotado</span>
          ) : null}
        </div>

        <div className="flex flex-col">
          <p className="text-sm font-medium text-marca-700">{producto.categoria.nombre}</p>
          <h1 className="mt-1 font-titulo text-2xl leading-tight font-bold tracking-tight sm:text-3xl">{producto.nombre}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-tinta-tenue">
            <IconoTienda className="size-4" />
            Vendido por <span className="font-semibold text-tinta-suave">{producto.vendedor.nombre}</span>
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <p className="font-titulo text-3xl font-bold text-tinta">{soles(producto.precio)}</p>
            <Disponibilidad producto={producto} />
          </div>
          <p className="mt-1 text-xs text-tinta-tenue">Precio con IGV incluido.</p>

          <div className="mt-6 rounded-2xl border border-borde bg-white p-4">
            {agotado ? (
              <p className="mb-3 text-sm text-peligro-700">
                Este producto está agotado por ahora. No se puede agregar al carrito hasta que vuelva a tener stock.
              </p>
            ) : (
              <p className="mb-3 text-sm text-tinta-suave">
                Stock disponible: <span className="font-semibold">{producto.stock} unidades</span>
              </p>
            )}
            <BotonAgregarCarrito producto={producto} conCantidad tamano="lg" />
          </div>

          <ul className="mt-4 grid gap-2 text-sm text-tinta-suave sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <IconoCamion className="size-4.5 text-marca-600" /> Envío a Lima Metropolitana
            </li>
            <li className="flex items-center gap-2">
              <IconoEscudo className="size-4.5 text-marca-600" /> Pago seguro con Stripe (modo de prueba)
            </li>
          </ul>

          <section className="mt-8" aria-labelledby="titulo-descripcion">
            <h2 id="titulo-descripcion" className="font-titulo text-lg font-semibold">
              Descripción
            </h2>
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-tinta-suave">{producto.descripcion}</p>
          </section>

          <section className="mt-8" aria-labelledby="titulo-especificaciones">
            <h2 id="titulo-especificaciones" className="font-titulo text-lg font-semibold">
              Especificaciones
            </h2>
            {producto.especificaciones.length ? (
              <dl className="mt-3 divide-y divide-borde overflow-hidden rounded-2xl border border-borde bg-white text-sm">
                {producto.especificaciones.map((e) => (
                  <div key={`${e.nombre}-${e.valor}`} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-4 py-2.5">
                    <dt className="text-tinta-tenue">{e.nombre}</dt>
                    <dd className="font-medium text-tinta">{e.valor}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-2 text-sm text-tinta-tenue">El vendedor no registró especificaciones.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
