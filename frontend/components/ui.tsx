import { IconoAlerta, IconoCheck, IconoInfo } from './iconos';

type Tono = 'info' | 'exito' | 'alerta' | 'peligro';

const TONOS_AVISO: Record<Tono, string> = {
  info: 'border-marca-200 bg-marca-50 text-marca-900',
  exito: 'border-exito-600/25 bg-exito-50 text-exito-700',
  alerta: 'border-alerta-500/30 bg-alerta-50 text-alerta-700',
  peligro: 'border-peligro-500/30 bg-peligro-50 text-peligro-700',
};

/** Mensaje destacado: confirmaciones, advertencias y errores comprensibles para el usuario. */
export function Aviso({
  tono = 'info',
  titulo,
  children,
  className = '',
}: {
  tono?: Tono;
  titulo?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const Icono = tono === 'exito' ? IconoCheck : tono === 'info' ? IconoInfo : IconoAlerta;
  return (
    <div
      role={tono === 'peligro' || tono === 'alerta' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${TONOS_AVISO[tono]} ${className}`}
    >
      <Icono className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 space-y-1">
        {titulo ? <p className="font-semibold">{titulo}</p> : null}
        {children ? <div className="leading-relaxed">{children}</div> : null}
      </div>
    </div>
  );
}

const TONOS_INSIGNIA = {
  neutro: 'bg-papel text-tinta-suave ring-borde',
  marca: 'bg-marca-50 text-marca-700 ring-marca-200',
  exito: 'bg-exito-50 text-exito-700 ring-exito-600/20',
  alerta: 'bg-alerta-50 text-alerta-700 ring-alerta-500/25',
  peligro: 'bg-peligro-50 text-peligro-700 ring-peligro-500/25',
  voltio: 'bg-voltio-100 text-voltio-700 ring-voltio-500/30',
} as const;

export type TonoInsignia = keyof typeof TONOS_INSIGNIA;

export function Insignia({ tono = 'neutro', children }: { tono?: TonoInsignia; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONOS_INSIGNIA[tono]}`}>
      {children}
    </span>
  );
}

/** Estado vacío de una vista: mensaje y una acción para continuar. */
export function EstadoVacio({
  icono,
  titulo,
  descripcion,
  accion,
}: {
  icono?: React.ReactNode;
  titulo: string;
  descripcion?: string;
  accion?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-borde bg-white px-6 py-14 text-center">
      {icono ? <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-marca-50 text-marca-600">{icono}</div> : null}
      <h2 className="font-titulo text-lg font-semibold text-tinta">{titulo}</h2>
      {descripcion ? <p className="mt-2 max-w-md text-sm text-tinta-tenue">{descripcion}</p> : null}
      {accion ? <div className="mt-6">{accion}</div> : null}
    </div>
  );
}

/** Encabezado de página con título, descripción y acciones opcionales. */
export function EncabezadoPagina({
  titulo,
  descripcion,
  acciones,
  antetitulo,
}: {
  titulo: string;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  antetitulo?: string;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {antetitulo ? <p className="text-xs font-semibold tracking-wider text-marca-600 uppercase">{antetitulo}</p> : null}
        <h1 className="font-titulo text-2xl font-bold tracking-tight text-tinta sm:text-3xl">{titulo}</h1>
        {descripcion ? <div className="mt-1.5 text-sm text-tinta-tenue sm:text-base">{descripcion}</div> : null}
      </div>
      {acciones ? <div className="flex shrink-0 flex-wrap gap-2">{acciones}</div> : null}
    </div>
  );
}

/** Bloque gris animado para los estados de carga. */
export function Esqueleto({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-borde/70 ${className}`} aria-hidden />;
}

export function Tarjeta({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-borde bg-white p-5 shadow-tarjeta sm:p-6 ${className}`}>{children}</section>;
}
