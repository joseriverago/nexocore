import { Esqueleto } from '@/components/ui';

/** Indicador de carga del catálogo (HU-02 CA3). */
export default function CargandoCatalogo() {
  return (
    <div className="mx-auto max-w-tienda px-4 py-8 sm:px-6 lg:px-8" role="status" aria-live="polite">
      <span className="sr-only">Cargando productos…</span>
      <Esqueleto className="h-4 w-24" />
      <Esqueleto className="mt-3 h-8 w-64" />
      <Esqueleto className="mt-6 h-11" />
      <div className="mt-4 flex gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Esqueleto key={i} className="h-9 w-28 rounded-full" />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-borde bg-white p-4">
            <Esqueleto className="aspect-[4/3]" />
            <Esqueleto className="mt-4 h-3 w-20" />
            <Esqueleto className="mt-2 h-4" />
            <Esqueleto className="mt-2 h-4 w-2/3" />
            <Esqueleto className="mt-4 h-9" />
          </div>
        ))}
      </div>
    </div>
  );
}
