import { Esqueleto } from '@/components/ui';

export default function CargandoProducto() {
  return (
    <div className="mx-auto max-w-tienda px-4 py-8 sm:px-6 lg:px-8" role="status" aria-live="polite">
      <span className="sr-only">Cargando producto…</span>
      <Esqueleto className="h-4 w-56" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <Esqueleto className="aspect-square rounded-3xl" />
        <div>
          <Esqueleto className="h-4 w-28" />
          <Esqueleto className="mt-3 h-9" />
          <Esqueleto className="mt-2 h-9 w-2/3" />
          <Esqueleto className="mt-6 h-10 w-40" />
          <Esqueleto className="mt-6 h-32" />
          <Esqueleto className="mt-8 h-24" />
        </div>
      </div>
    </div>
  );
}
