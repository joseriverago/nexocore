import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { BotonEnlace } from '@/components/Button';
import { IconoBuscar, IconoChip } from '@/components/iconos';
import { ProductCard } from '@/components/ProductCard';
import { EstadoVacio } from '@/components/ui';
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

/** CatalogoPage: búsqueda, filtro por categoría y orden por precio combinables (HU-02, HU-03, HU-04, HU-28). */
export default async function CatalogoPage({ searchParams }: { searchParams: Parametros }) {
  const { texto, categoria, orden } = limpiar(await searchParams);
  const [categorias, productos] = await Promise.all([
    api.get<Categoria[]>('/categorias'),
    api.get<ProductoResumen[]>(`/productos${consulta({ texto, categoria, orden })}`),
  ]);
  const categoriaActual = categorias.find((c) => c.slug === categoria);
  const hayFiltros = Boolean(texto || categoria);

  const enlace = (cambios: Partial<{ texto: string; categoria: string; orden: string }>) => {
    const valores = { texto, categoria, orden, ...cambios };
    return `/productos${consulta(valores)}`;
  };

  return (
    <div className="mx-auto max-w-tienda px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold tracking-wider text-marca-600 uppercase">Catálogo</p>
        <h1 className="font-titulo text-2xl font-bold tracking-tight sm:text-3xl">
          {categoriaActual ? categoriaActual.nombre : 'Todos los productos'}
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

      <nav aria-label="Categorías" className="mt-4 -mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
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

      <div className="mt-6">
        {productos.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {productos.map((producto, indice) => (
              <ProductCard key={producto.id} producto={producto} prioridad={indice < 4} />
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
    </div>
  );
}

function Chip({ href, activo, children }: { href: string; activo: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={activo ? 'page' : undefined}
      className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors ${
        activo ? 'border-marca-600 bg-marca-600 text-white' : 'border-borde bg-white text-tinta-suave hover:border-marca-300 hover:text-marca-700'
      }`}
    >
      {children}
    </Link>
  );
}
