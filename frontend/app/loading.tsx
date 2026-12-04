export default function Cargando() {
  return (
    <div className="mx-auto flex max-w-tienda items-center justify-center px-4 py-24" role="status" aria-live="polite">
      <span className="size-8 animate-spin rounded-full border-3 border-marca-200 border-t-marca-600" aria-hidden />
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
