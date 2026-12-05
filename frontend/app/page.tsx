import type { Metadata } from 'next';
import Link from 'next/link';
import { BotonEnlace } from '@/components/Button';
import { CarruselPortada, type DiapositivaPortada } from '@/components/CarruselPortada';
import { IconoBilletera, IconoCamion, IconoChip, IconoFlecha, IconoEscudo } from '@/components/iconos';
import { ProductCard } from '@/components/ProductCard';
import { EstadoVacio } from '@/components/ui';
import { api } from '@/lib/api-client';
import type { Categoria, ProductoResumen } from '@/lib/tipos';

export const metadata: Metadata = {
  title: { absolute: 'NexoCore | Componentes de PC, laptops y periféricos en Lima' },
  description: 'Arma, mejora o renueva tu equipo: procesadores, tarjetas gráficas, laptops, monitores y periféricos con envío en Lima.',
};

const CATEGORIAS_CON_FOTO = new Set([
  'procesadores', 'tarjetas-graficas', 'placas-madre', 'memorias-ram', 'almacenamiento',
  'fuentes-de-poder', 'laptops', 'monitores', 'perifericos',
]);

export const dynamic = 'force-dynamic';

const PORTADAS: DiapositivaPortada[] = [
  { slug: 'asus-dual-geforce-rtx-4070-super-12-gb', nombre: 'ASUS Dual GeForce RTX 4070 Super', imagen: '/marca/portada.webp' },
  { slug: 'lenovo-loq-15-ryzen-7-rtx-4060', nombre: 'Lenovo LOQ 15', imagen: '/marca/lenovo-loq.webp' },
  { slug: 'samsung-990-evo-1-tb-nvme', nombre: 'Samsung 990 EVO de 1 TB', imagen: '/marca/samsung-990-evo.webp' },
  { slug: 'audifonos-hyperx-cloud-iii', nombre: 'HyperX Cloud III', imagen: '/marca/hyperx-cloud-iii.webp' },
];

/** InicioPage: presentación, categorías y productos destacados (HU-01). */
export default async function InicioPage() {
  const [categorias, productos] = await Promise.all([
    api.get<Categoria[]>('/categorias'),
    api.get<ProductoResumen[]>('/productos'),
  ]);
  const destacados = productos.filter((p) => p.destacado);
  const disponibles = new Set(productos.filter((p) => p.disponible).map((p) => p.slug));
  const diapositivas = PORTADAS.filter((p) => disponibles.has(p.slug));

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#050e26] text-white">
        <div className="relative mx-auto grid max-w-tienda md:grid-cols-[0.9fr_1.1fr]">
          <div className="relative z-10 px-4 pt-10 pb-4 sm:px-6 md:py-14 lg:px-8 lg:py-16">
            <h1 className="max-w-[15ch] font-titulo text-5xl leading-[0.98] font-bold tracking-tight sm:text-6xl lg:text-[4.1rem]">
              El <span className="text-voltio-300">núcleo</span> de tu próximo equipo.
            </h1>
            <BotonEnlace href="/productos" variante="acento" className="mt-7">
              Explorar catálogo <IconoFlecha className="size-4" />
            </BotonEnlace>
          </div>
          {diapositivas.length ? (
            <CarruselPortada diapositivas={diapositivas} />
          ) : (
            <div aria-hidden className="relative min-h-40 overflow-hidden sm:min-h-52">
              <img src="/marca/portada.webp" alt="" className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-b from-[#050e26] via-transparent to-transparent md:bg-linear-to-r" />
            </div>
          )}
        </div>
      </section>
      <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-b border-borde bg-white px-4 py-4 text-sm font-semibold sm:gap-x-16">
        <li className="flex items-center gap-2"><IconoCamion className="size-5 text-marca-600" />Envíos en Lima</li>
        <li className="flex items-center gap-2"><IconoBilletera className="size-5 text-marca-600" />Tarjeta, Yape o Plin</li>
        <li className="flex items-center gap-2"><IconoEscudo className="size-5 text-marca-600" />Vendedores verificados</li>
      </ul>

      <section className="mx-auto max-w-tienda px-4 pt-14 sm:px-6 lg:px-8" aria-labelledby="titulo-destacados">
        <div className="flex items-end justify-between gap-4">
          <h2 id="titulo-destacados" className="font-titulo text-3xl font-bold tracking-tight">
            Destacados
          </h2>
          <Link href="/productos" className="text-sm font-semibold text-marca-700 hover:underline">
            Ver catálogo
          </Link>
        </div>
        {destacados.length ? (
          <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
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

      <section className="mx-auto max-w-tienda px-4 pt-14 sm:px-6 lg:px-8" aria-labelledby="titulo-categorias">
        <div className="flex items-end justify-between gap-4">
          <h2 id="titulo-categorias" className="font-titulo text-3xl font-bold tracking-tight">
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
                <span className="grid size-16 place-items-center overflow-hidden rounded-xl bg-papel">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {CATEGORIAS_CON_FOTO.has(categoria.slug) ? <img src={`/productos/${categoria.slug}-1.webp`} alt="" className="h-full w-full object-contain" loading="lazy" /> : <IconoChip />}
                </span>
                <span className="text-sm font-semibold text-tinta group-hover:text-marca-700">{categoria.nombre}</span>
              </Link>
            </li>
          ))}
        </ul>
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
