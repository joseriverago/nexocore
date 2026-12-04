import type { Metadata } from 'next';
import Link from 'next/link';
import { BotonEnlace } from '@/components/Button';
import { IconoBilletera, IconoCamion, IconoChip, IconoFlecha, IconoRecibo, IconoTienda } from '@/components/iconos';
import { ProductCard } from '@/components/ProductCard';
import { EstadoVacio } from '@/components/ui';
import { api } from '@/lib/api-client';
import type { Categoria, ProductoResumen } from '@/lib/tipos';

export const metadata: Metadata = {
  title: { absolute: 'NexoCore | Componentes de PC, laptops y periféricos en Lima' },
  description: 'Arma, mejora o renueva tu equipo: procesadores, tarjetas gráficas, laptops, monitores y periféricos con envío en Lima.',
};

export const dynamic = 'force-dynamic';

/** InicioPage: presentación, categorías y productos destacados (HU-01). */
export default async function InicioPage() {
  const [categorias, destacados] = await Promise.all([
    api.get<Categoria[]>('/categorias'),
    api.get<ProductoResumen[]>('/productos?destacados=true'),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-marca-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(rgba(142,169,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(142,169,255,.25) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
          aria-hidden
        />
        <div className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-marca-500/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-tienda items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-voltio-300 ring-1 ring-white/15">
              <span className="size-1.5 rounded-full bg-voltio-300" aria-hidden />
              Tecnología con envío en Lima
            </p>
            <h1 className="mt-5 font-titulo text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              El núcleo de tu próximo <span className="text-voltio-300">equipo</span>.
            </h1>
            <p className="mt-4 max-w-xl text-base text-marca-100 sm:text-lg">
              Procesadores, tarjetas gráficas, memorias, laptops y periféricos de NexoCore y de vendedores verificados, en una sola compra.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <BotonEnlace href="/productos" variante="acento" tamano="lg">
                Explorar el catálogo
                <IconoFlecha className="size-4.5" />
              </BotonEnlace>
              <BotonEnlace href="/seguimiento" tamano="lg" className="border border-white/20 bg-white/5 text-white hover:bg-white/10">
                Seguir mi pedido
              </BotonEnlace>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            {[
              { icono: <IconoBilletera />, titulo: 'Tarjeta, Yape, Plin o contra entrega', texto: 'Elige cómo pagar' },
              { icono: <IconoCamion />, titulo: 'Seguimiento por despacho', texto: 'Con tu número de orden' },
              { icono: <IconoRecibo />, titulo: 'Boleta o factura', texto: 'Simulada, lista para imprimir' },
              { icono: <IconoTienda />, titulo: 'Vendedores verificados', texto: 'Aprobados por NexoCore' },
            ].map((ventaja) => (
              <li key={ventaja.titulo} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <span className="grid size-10 place-items-center rounded-xl bg-voltio-300 text-marca-950">{ventaja.icono}</span>
                <p className="mt-3 font-semibold text-white">{ventaja.titulo}</p>
                <p className="mt-0.5 text-xs text-marca-200">{ventaja.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-tienda px-4 pt-14 sm:px-6 lg:px-8" aria-labelledby="titulo-categorias">
        <div className="flex items-end justify-between gap-4">
          <h2 id="titulo-categorias" className="font-titulo text-2xl font-bold tracking-tight">
            Categorías
          </h2>
          <Link href="/productos" className="text-sm font-semibold text-marca-700 hover:underline">
            Ver todo
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
          {categorias.map((categoria) => (
            <li key={categoria.id}>
              <Link
                href={`/productos?categoria=${categoria.slug}`}
                className="group flex h-full flex-col items-center gap-3 rounded-2xl border border-borde bg-white p-4 text-center shadow-tarjeta transition hover:-translate-y-0.5 hover:border-marca-300"
              >
                <span className="grid size-16 place-items-center rounded-xl bg-papel p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/productos/${categoria.slug}.svg`} alt="" className="h-full w-full object-contain" loading="lazy" />
                </span>
                <span className="text-sm font-semibold text-tinta group-hover:text-marca-700">{categoria.nombre}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-tienda px-4 pt-14 sm:px-6 lg:px-8" aria-labelledby="titulo-destacados">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="titulo-destacados" className="font-titulo text-2xl font-bold tracking-tight">
              Destacados
            </h2>
            <p className="mt-1 text-sm text-tinta-tenue">Lo más buscado de la semana.</p>
          </div>
          <Link href="/productos" className="text-sm font-semibold text-marca-700 hover:underline">
            Ver catálogo
          </Link>
        </div>
        {destacados.length ? (
          <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {destacados.map((producto, indice) => (
              <ProductCard key={producto.id} producto={producto} prioridad={indice < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EstadoVacio
              icono={<IconoChip className="size-7" />}
              titulo="Pronto tendremos destacados"
              descripcion="Mientras tanto, revisa todo el catálogo."
              accion={<BotonEnlace href="/productos">Ver catálogo</BotonEnlace>}
            />
          </div>
        )}
      </section>

      <section className="mx-auto max-w-tienda px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-5 rounded-3xl bg-linear-to-r from-marca-600 to-marca-800 p-8 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-titulo text-2xl font-bold">¿Vendes tecnología?</h2>
            <p className="mt-1 max-w-xl text-sm text-marca-100">
              Pymes, emprendedores y marcas pueden publicar sus productos en NexoCore. Revisamos cada solicitud.
            </p>
          </div>
          <BotonEnlace href="/vender" variante="acento">
            Solicitar cuenta de vendedor
          </BotonEnlace>
        </div>
      </section>
    </>
  );
}
