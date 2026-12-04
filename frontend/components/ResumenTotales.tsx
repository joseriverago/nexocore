import { soles } from '@/lib/formato';
import { Esqueleto } from './ui';

export interface ImportesResumen {
  subtotal: number;
  descuento: number;
  operacionGravada: number;
  igv: number;
  total: number;
}

/**
 * Subtotal, descuento, operación gravada, IGV (18 %) y total en soles (HU-10 CA1).
 * Los importes siempre vienen de la API, así que coinciden en el carrito, el checkout y la confirmación (HU-10 CA3).
 */
export function ResumenTotales({
  totales,
  cupon,
  cargando = false,
  titulo = 'Resumen',
  children,
}: {
  totales: ImportesResumen | null;
  cupon?: string | null;
  cargando?: boolean;
  titulo?: string;
  children?: React.ReactNode;
}) {
  return (
    <section aria-label="Resumen de importes" className="rounded-2xl border border-borde bg-white p-5 shadow-tarjeta">
      <h2 className="font-titulo text-base font-semibold text-tinta">{titulo}</h2>
      {!totales ? (
        <div className="mt-4 space-y-3">
          <Esqueleto className="h-4" />
          <Esqueleto className="h-4 w-3/4" />
          <Esqueleto className="h-4 w-2/3" />
          <Esqueleto className="h-7" />
        </div>
      ) : (
        <dl className={`mt-4 space-y-2.5 text-sm transition-opacity ${cargando ? 'opacity-50' : ''}`} aria-busy={cargando || undefined}>
          <Fila etiqueta="Subtotal" valor={soles(totales.subtotal)} />
          <Fila
            etiqueta={cupon ? `Descuento (${cupon})` : 'Descuento'}
            valor={totales.descuento > 0 ? `− ${soles(totales.descuento)}` : soles(0)}
            destacar={totales.descuento > 0}
          />
          <div className="border-t border-dashed border-borde pt-2.5">
            <Fila etiqueta="Operación gravada" valor={soles(totales.operacionGravada)} tenue />
            <Fila etiqueta="IGV (18 %)" valor={soles(totales.igv)} tenue />
          </div>
          <div className="flex items-baseline justify-between border-t border-borde pt-3">
            <dt className="font-semibold text-tinta">Total</dt>
            <dd className="font-titulo text-xl font-bold text-tinta tabular-nums">{soles(totales.total)}</dd>
          </div>
          <p className="text-xs text-tinta-tenue">Los precios incluyen IGV.</p>
        </dl>
      )}
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}

function Fila({ etiqueta, valor, destacar = false, tenue = false }: { etiqueta: string; valor: string; destacar?: boolean; tenue?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-0.5">
      <dt className={tenue ? 'text-tinta-tenue' : 'text-tinta-suave'}>{etiqueta}</dt>
      <dd className={`tabular-nums ${destacar ? 'font-semibold text-exito-700' : tenue ? 'text-tinta-tenue' : 'text-tinta'}`}>{valor}</dd>
    </div>
  );
}
