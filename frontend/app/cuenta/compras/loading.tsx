import { Esqueleto } from '@/components/ui';

export default function CargandoCompras() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6" role="status" aria-live="polite">
      <span className="sr-only">Cargando tus compras…</span>
      <Esqueleto className="h-4 w-24" />
      <Esqueleto className="mt-3 h-8 w-56" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Esqueleto key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
