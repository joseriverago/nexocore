import { Esqueleto } from '@/components/ui';

export default function CargandoCatalogo() {
  return (
    <div className="mx-auto grid max-w-tienda gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:px-8" role="status">
      <span className="sr-only">Cargando productos…</span>
      <Esqueleto className="h-10 lg:h-96" />
      <div>
        <Esqueleto className="h-12 w-52" />
        <Esqueleto className="mt-5 h-11" />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="mt-5 flex items-center gap-5 border-t border-borde py-4">
            <Esqueleto className="size-24 sm:size-32" />
            <Esqueleto className="h-10 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}
