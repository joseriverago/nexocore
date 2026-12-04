import { Esqueleto } from '@/components/ui';

export default function CargandoPanel() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Cargando…</span>
      <Esqueleto className="h-4 w-24" />
      <Esqueleto className="mt-3 h-8 w-64" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Esqueleto key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
