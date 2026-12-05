import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { BotonEnlace } from '@/components/Button';
import { IconoBuscar, IconoChip } from '@/components/iconos';
import { FilaProducto } from '@/components/ProductCard';
import { Aviso, EstadoVacio } from '@/components/ui';
import { api, consulta } from '@/lib/api-client';
import type { Categoria, ProductoResumen } from '@/lib/tipos';
import { SelectorOrden } from './SelectorOrden';

type Parametros = Promise<{ texto?: string; categoria?: string; orden?: string }>;

const ORDENES = ['precio_asc', 'precio_desc', 'recientes'] as const;

function limpiar(parametros: Awaited<Parametros>) {
  const texto = typeof parametros.texto === 'string' ? parametros.texto.trim().slice(0, 80) : '';
  const categoria = typeof parametros.categoria === 'string' ? parametros.categoria.trim().slice(0, 80) : '';
  const orden = ORDENES.find((o) => o === parametros.orden) ?? '';
  return { texto, categoria, orden };
}

export async function generateMetadata({ searchParams }: { searchParams: Parametros }): Promise<Metadata> {
  const { texto } = limpiar(await searchParams);
  return {
    title: texto ? `Resultados para «${texto}»` : 'Catálogo',
    description: 'Explora componentes de PC, laptops, monitores y periféricos. Busca, filtra por categoría y ordena por precio.',
  };
}

/**
 * CatalogoPage: búsqueda, filtro por categoría y orden por precio combinables (HU-02, HU-03, HU-04, HU-28).
 * La búsqueda es aproximada: la API devuelve los productos parecidos, del más al menos relevante.
 */
export default async function CatalogoPage({ searchParams }: { searchParams: Parametros }) {
  const { texto, categoria, orden } = limpiar(await searchParams);
  const [categorias, productos] = await Promise.all([
    api.get<Categoria[]>('/categorias'),
    api.get<ProductoResumen[]>(`/productos${consulta({ texto, categoria, orden })}`),
  ]);
  const categoriaActual = categorias.find((c) => c.slug === categoria);
  const hayFiltros = Boolean(texto || categoria);
  // Ningún producto tiene todas las palabras tal cual: se muestran los más parecidos.
  const soloParecidos = Boolean(texto) && productos.length > 0 && productos.every((p) => (p.relevancia ?? 1) < 1);

  const enlace = (cambios: Partial<{ texto: string; categoria: string; orden: string }>) => {
    const valores = { texto, categoria, orden, ...cambios };
    return `/productos${consulta(valores)}`;
  };

  return (
    <div className="bg-white">
      <div className="mx-auto grid max-w-tienda gap-6 px-4 py-7 sm:px-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-9 lg:px-8">
        <nav aria-label="Categorías" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 font-semibold">Categorías</p>
          <ul className="flex gap-2 overflow-x-auto px-1 py-1 lg:flex-col lg:gap-1">
            <li>
              <Chip href={enlace({ categoria: '' })} activo={!categoria}>
                Todas
              </Chip>
            </li>
            {categorias.map((c) => (
              <li key={c.id}>
                <Chip href={enlace({ categoria: c.slug })} activo={c.slug === categoria}>
                  {c.nombre}
                </Chip>
              </li>
            ))}
          </ul>
        </nav>
        <section className="min-w-0" aria-labelledby="titulo-catalogo">
          <div className="flex flex-col gap-1">
            <h1 id="titulo-catalogo" className="font-titulo text-4xl font-bold tracking-tight sm:text-5xl">
              {categoriaActual ? categoriaActual.nombre : 'Catálogo'}
            </h1>
            <p className="text-sm text-tinta-tenue" aria-live="polite">
              {productos.length === 1 ? '1 producto' : `${productos.length} productos`}
              {texto ? (
                <>
                  {' '}
                  para «<span className="font-semibold text-tinta-suave">{texto}</span>»
                </>
              ) : null}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
            <Form action="/productos" role="search" className="relative flex-1">
              {categoria ? <input type="hidden" name="categoria" value={categoria} /> : null}
              {orden ? <input type="hidden" name="orden" value={orden} /> : null}
              <label htmlFor="buscar-catalogo" className="sr-only">
                Buscar por nombre o palabra clave
              </label>
              <input
                id="buscar-catalogo"
                type="search"
                name="texto"
                key={texto}
                defaultValue={texto}
                maxLength={80}
                placeholder="Busca por nombre o palabra clave"
                className="h-11 w-full rounded-xl border border-borde bg-white pr-24 pl-4 text-sm placeholder:text-tinta-tenue focus:border-marca-500 focus:ring-3 focus:ring-marca-100 focus:outline-none"
              />
              <button
                type="submit"
                className="absolute inset-y-1 right-1 inline-flex items-center gap-1.5 rounded-lg bg-marca-600 px-3 text-sm font-semibold text-white hover:bg-marca-700"
              >
                <IconoBuscar className="size-4" />
                Buscar
              </button>
            </Form>
            <SelectorOrden orden={orden} texto={texto} categoria={categoria} />
          </div>

          {hayFiltros ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-tinta-tenue">Filtros activos:</span>
              {texto ? (
                <Link href={enlace({ texto: '' })} className="rounded-full bg-marca-50 px-3 py-1 font-medium text-marca-700 hover:bg-marca-100">
                  «{texto}» ✕
                </Link>
              ) : null}
              {categoriaActual ? (
                <Link href={enlace({ categoria: '' })} className="rounded-full bg-marca-50 px-3 py-1 font-medium text-marca-700 hover:bg-marca-100">
                  {categoriaActual.nombre} ✕
                </Link>
              ) : null}
              <Link href="/productos" className="font-semibold text-tinta-suave underline-offset-2 hover:underline">
                Ver todos los productos
              </Link>
            </div>
          ) : null}

          {soloParecidos ? (
            <Aviso tono="info" className="mt-4">
              No encontramos «{texto}» tal cual. Te mostramos los productos más parecidos, del más al menos relevante.
            </Aviso>
          ) : null}

          <div className="mt-6">
            {productos.length > 0 ? (
              <div className="divide-y divide-borde border-y border-borde">
                {productos.map((producto, indice) => (
                  <FilaProducto key={producto.id} producto={producto} prioridad={indice < 4} />
                ))}
              </div>
            ) : hayFiltros ? (
              <EstadoVacio
                icono={<IconoBuscar className="size-7" />}
                titulo="Sin resultados"
                descripcion={
                  texto
                    ? `No encontramos productos para «${texto}»${categoriaActual ? ` en ${categoriaActual.nombre}` : ''}. Prueba con otra palabra o revisa la ortografía.`
                    : 'No hay productos en esta categoría por ahora.'
                }
                accion={
                  <div className="flex flex-wrap justify-center gap-2">
                    {texto ? <BotonEnlace href={enlace({ texto: '' })}>Limpiar búsqueda</BotonEnlace> : null}
                    <BotonEnlace href="/productos" variante="secundario">
                      Ver todos los productos
                    </BotonEnlace>
                  </div>
                }
              />
            ) : (
              <EstadoVacio
                icono={<IconoChip className="size-7" />}
                titulo="El catálogo está vacío por ahora"
                descripcion="Estamos preparando nuevos productos. Vuelve pronto."
                accion={<BotonEnlace href="/">Volver al inicio</BotonEnlace>}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Chip({ href, activo, children }: { href: string; activo: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={activo ? 'page' : undefined}
      className={`inline-flex min-h-10 items-center rounded-lg border px-3 lg:w-full text-sm font-medium whitespace-nowrap transition-colors ${
        activo ? 'border-voltio-200 bg-voltio-100 text-marca-950' : 'border-transparent bg-papel text-tinta-suave lg:bg-white hover:border-marca-300 hover:text-marca-700'
      }`}
    >
      {children}
    </Link>
  );
}
