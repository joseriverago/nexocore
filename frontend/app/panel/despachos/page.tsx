import type { Metadata } from 'next';
import { BotonAccion } from '@/components/BotonAccion';
import { IconoCamion } from '@/components/iconos';
import { EncabezadoPagina, EstadoVacio, Insignia, type TonoInsignia } from '@/components/ui';
import { avanzarDespachoAccion } from '@/lib/acciones/panel';
import { api } from '@/lib/api-client';
import { ETIQUETA_DESPACHO, fechaHora } from '@/lib/formato';
import { exigirRol } from '@/lib/sesion';
import type { DespachoPanel, EstadoDespacho } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Despachos' };
export const dynamic = 'force-dynamic';

const TONO: Record<EstadoDespacho, TonoInsignia> = {
  REGISTRADO: 'neutro',
  EN_PREPARACION: 'marca',
  DESPACHADO: 'alerta',
  ENTREGADO: 'exito',
};

/**
 * PanelDespachosPage: cada responsable avanza sus despachos en el orden registrado → en preparación →
 * despachado → entregado (HU-22). El administrador ve todos, pero solo avanza los de la tienda.
 */
export default async function PanelDespachosPage() {
  const usuario = await exigirRol(['ADMINISTRADOR', 'VENDEDOR'], '/panel/despachos');
  const despachos = await api.get<DespachoPanel[]>('/despachos');
  const pendientes = despachos.filter((d) => d.puedeAvanzar).length;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        antetitulo="Logística"
        titulo="Despachos"
        descripcion={
          usuario.rol === 'ADMINISTRADOR'
            ? 'Todos los despachos. Puedes actualizar los de la tienda; los de cada vendedor los actualiza él.'
            : 'Despachos de tus productos. Actualiza su estado para que el cliente sepa cómo avanza.'
        }
        acciones={pendientes ? <Insignia tono="marca">{pendientes} por atender</Insignia> : null}
      />
      {despachos.length === 0 ? (
        <EstadoVacio icono={<IconoCamion className="size-7" />} titulo="No hay despachos" descripcion="Los despachos se crean cuando un pedido queda confirmado." />
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {despachos.map((despacho) => (
            <li key={despacho.id} className="flex flex-col gap-3 rounded-2xl border border-borde bg-white p-5 text-sm shadow-tarjeta">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-titulo font-bold text-marca-700">{despacho.numeroPedido}</p>
                  <p className="text-xs text-tinta-tenue">A cargo de {despacho.vendedor}</p>
                </div>
                <Insignia tono={TONO[despacho.estado]}>{ETIQUETA_DESPACHO[despacho.estado]}</Insignia>
              </div>
              <p className="text-tinta-suave">
                <span className="font-semibold text-tinta">{despacho.direccion.destinatario}</span> · {despacho.direccion.telefono}
                <br />
                {despacho.direccion.direccion}, {despacho.direccion.distrito}
              </p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-borde pt-3">
                <span className="text-xs text-tinta-tenue">Actualizado: {fechaHora(despacho.actualizadoEn)}</span>
                {despacho.puedeAvanzar && despacho.siguienteEstado ? (
                  <BotonAccion accion={avanzarDespachoAccion} campos={{ id: despacho.id }} texto={`Marcar como ${ETIQUETA_DESPACHO[despacho.siguienteEstado].toLowerCase()}`} />
                ) : despacho.estado === 'ENTREGADO' ? (
                  <span className="text-xs font-semibold text-exito-700">Entregado</span>
                ) : (
                  <span className="text-xs text-tinta-tenue">Lo actualiza {despacho.vendedor}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
