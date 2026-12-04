import Link from 'next/link';

/** Marca NexoCore: un núcleo (chip) con un nodo de conexión. */
export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="NexoCore, ir al inicio">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect x="3" y="3" width="26" height="26" rx="8" className="fill-marca-600" />
        <rect x="10" y="10" width="12" height="12" rx="3" className="fill-white" />
        <rect x="13.5" y="13.5" width="5" height="5" rx="1.2" className="fill-marca-600" />
        <circle cx="24.5" cy="7.5" r="3.5" className="fill-voltio-300" />
      </svg>
      <span className={`font-titulo text-lg font-bold tracking-tight ${claro ? 'text-white' : 'text-tinta'}`}>
        Nexo<span className={claro ? 'text-voltio-300' : 'text-marca-600'}>Core</span>
      </span>
    </Link>
  );
}
