import type { Metadata } from 'next';
import { BotonAccion } from '@/components/BotonAccion';
import { IconoTienda } from '@/components/iconos';
import { EncabezadoPagina, EstadoVacio, Insignia } from '@/components/ui';
import { resolverSolicitudAccion } from '@/lib/acciones/panel';
import { api } from '@/lib/api-client';
import { ETIQUETA_TIPO_VENDEDOR, fechaHora } from '@/lib/formato';
import { exigirRol } from '@/lib/sesion';
import type { SolicitudVendedor } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Vendedores' };
export const dynamic = 'force-dynamic';

/** PanelVendedoresPage: el administrador aprueba o rechaza las solicitudes de vendedor (HU-24). */
export default async function PanelVendedoresPage() {
  await exigirRol(['ADMINISTRADOR'], '/panel/vendedores');
  const solicitudes = await api.get<SolicitudVendedor[]>('/vendedores/pendientes');

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        antetitulo="Cuentas"
        titulo="Solicitudes de vendedor"
        descripcion="Revisa los datos y documentos de cada negocio antes de aprobarlo. Un vendedor aprobado puede ingresar y publicar productos."
      />
      {solicitudes.length === 0 ? (
        <EstadoVacio icono={<IconoTienda className="size-7" />} titulo="No hay solicitudes pendientes" descripcion="Las nuevas solicitudes de /vender aparecerán aquí." />
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {solicitudes.map((solicitud) => (
            <li key={solicitud.id} className="flex flex-col gap-3 rounded-2xl border border-borde bg-white p-5 text-sm shadow-tarjeta">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-titulo text-base font-bold">{solicitud.razonSocial}</p>
                  <p className="text-xs text-tinta-tenue">Recibida el {fechaHora(solicitud.creadoEn)}</p>
                </div>
                <Insignia tono="marca">{ETIQUETA_TIPO_VENDEDOR[solicitud.tipo]}</Insignia>
              </div>
              <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1">
                <dt className="text-tinta-tenue">RUC</dt>
                <dd className="font-medium tabular-nums">{solicitud.ruc}</dd>
                <dt className="text-tinta-tenue">Correo</dt>
                <dd className="truncate font-medium">{solicitud.correo}</dd>
                <dt className="text-tinta-tenue">Celular</dt>
                <dd className="font-medium">{solicitud.telefono}</dd>
              </dl>
              <div className="rounded-xl bg-papel p-3">
                <p className="text-xs font-semibold text-tinta-tenue uppercase">Documentos a revisar</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-tinta-suave">
                  {solicitud.documentosRequeridos.map((documento) => (
                    <li key={documento}>{documento}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 border-t border-borde pt-3">
                <BotonAccion accion={resolverSolicitudAccion} campos={{ id: solicitud.id, decision: 'aprobar' }} texto="Aprobar" />
                <BotonAccion
                  accion={resolverSolicitudAccion}
                  campos={{ id: solicitud.id, decision: 'rechazar' }}
                  texto="Rechazar"
                  variante="peligro"
                  confirmar={`¿Rechazar la solicitud de ${solicitud.razonSocial}? No podrá ingresar al panel.`}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
