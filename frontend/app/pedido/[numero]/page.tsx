import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BotonEnlace } from '@/components/Button';
import { DetallePedido } from '@/components/DetallePedido';
import { IconoCheck, IconoRecibo } from '@/components/iconos';
import { Aviso, Insignia } from '@/components/ui';
import { api, ErrorApi } from '@/lib/api-client';
import { ETIQUETA_ESTADO_PEDIDO, fechaHora } from '@/lib/formato';
import type { Pedido } from '@/lib/tipos';
import { VaciarCarrito } from './VaciarCarrito';

type Parametros = Promise<{ numero: string }>;
type Busqueda = Promise<{ pago?: string }>;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Parametros }): Promise<Metadata> {
  const { numero } = await params;
  return { title: `Pedido ${decodeURIComponent(numero).toUpperCase()}`, robots: { index: false } };
}

async function obtenerPedido(numero: string): Promise<Pedido | null> {
  try {
    return await api.get<Pedido>(`/pedidos/${encodeURIComponent(numero)}`);
  } catch (error) {
    if (error instanceof ErrorApi && (error.estado === 404 || error.estado === 400)) return null;
    throw error;
  }
}

/**
 * ConfirmacionPage. Cada vez que se abre un pedido pendiente pagado con tarjeta o contra entrega,
 * pide la confirmación (POST /pedidos/{id}/confirmar), que es idempotente. Así se cubre al cliente
 * que paga en Stripe y cierra el navegador: el pedido se confirma al volver a abrir esta página.
 */
export default async function ConfirmacionPage({ params, searchParams }: { params: Parametros; searchParams: Busqueda }) {
  const { numero } = await params;
  const { pago } = await searchParams;
  let pedido = await obtenerPedido(numero);
  if (!pedido) notFound();

  let pagoPendiente: { mensaje: string; urlPago: string | null } | null = null;
  const confirmable = pedido.medioPago === 'TARJETA' || pedido.medioPago === 'CONTRA_ENTREGA';
  if (pedido.estado === 'PENDIENTE_PAGO' && confirmable) {
    try {
      pedido = await api.post<Pedido>(`/pedidos/${pedido.id}/confirmar`, undefined, { conSesion: false });
    } catch (error) {
      if (!(error instanceof ErrorApi)) throw error;
      if (error.estado === 402) {
        // Pago con tarjeta no aprobado: el pedido no se confirma y el carrito se conserva.
        pagoPendiente = { mensaje: error.message, urlPago: typeof error.datos.urlPago === 'string' ? error.datos.urlPago : null };
      } else if (error.estado === 409) {
        pagoPendiente = { mensaje: error.message, urlPago: null };
      } else {
        throw error;
      }
    }
  }

  const confirmado = pedido.estado === 'CONFIRMADO';
  const porVerificar = pedido.estado === 'PENDIENTE_PAGO' && pedido.pago?.estado === 'POR_VERIFICAR';
  const cancelado = pedido.estado === 'CANCELADO';
  const registrado = confirmado || porVerificar;

  return (
    <div className="mx-auto max-w-tienda px-4 py-8 sm:px-6 lg:px-8">
      {registrado ? <VaciarCarrito /> : null}

      <div className="rounded-3xl border border-borde bg-white p-6 shadow-tarjeta sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className={`grid size-12 shrink-0 place-items-center rounded-2xl ${
                confirmado ? 'bg-exito-50 text-exito-700' : cancelado ? 'bg-peligro-50 text-peligro-700' : 'bg-alerta-50 text-alerta-700'
              }`}
            >
              <IconoCheck className="size-6" />
            </span>
            <div>
              <h1 className="font-titulo text-2xl font-bold tracking-tight">
                {confirmado
                  ? '¡Gracias! Tu pedido está confirmado'
                  : porVerificar
                    ? 'Recibimos tu pedido'
                    : cancelado
                      ? 'Este pedido fue cancelado'
                      : 'Tu pedido aún no está pagado'}
              </h1>
              <p className="mt-1 text-sm text-tinta-tenue">Registrado el {fechaHora(pedido.fecha)}</p>
            </div>
          </div>
          <div className="rounded-2xl bg-papel px-5 py-3 text-center sm:text-right">
            <p className="text-xs font-semibold tracking-wider text-tinta-tenue uppercase">Número de orden</p>
            <p className="font-titulo text-2xl font-bold tracking-wide text-marca-700">{pedido.numero}</p>
            <Insignia tono={confirmado ? 'exito' : cancelado ? 'peligro' : 'alerta'}>{ETIQUETA_ESTADO_PEDIDO[pedido.estado]}</Insignia>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {confirmado && pedido.medioPago === 'CONTRA_ENTREGA' ? (
            <Aviso tono="info">El pago se cobra al entregar tu pedido. Guarda tu número de orden para seguir el despacho.</Aviso>
          ) : null}
          {confirmado && pedido.medioPago !== 'CONTRA_ENTREGA' ? (
            <Aviso tono="exito">Pago recibido. Te enviaremos tu pedido a la dirección indicada.</Aviso>
          ) : null}
          {porVerificar ? (
            <Aviso tono="alerta" titulo="Pago por verificar">
              Registramos tu código de operación {pedido.pago?.billetera === 'PLIN' ? 'de Plin' : 'de Yape'}. Confirmaremos tu pedido cuando verifiquemos el pago;
              guarda tu número de orden y vuelve a esta página para ver su estado.
            </Aviso>
          ) : null}
          {cancelado ? (
            <Aviso tono="peligro">
              No pudimos verificar el pago de este pedido y se canceló. Si crees que es un error, vuelve a comprar o contáctanos.
            </Aviso>
          ) : null}
          {pagoPendiente ? (
            <Aviso tono="alerta" titulo={pago === 'cancelado' ? 'Cancelaste el pago' : 'El pago no se completó'}>
              <p>{pagoPendiente.mensaje}. Tu pedido no está confirmado y tu carrito se conserva.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {pagoPendiente.urlPago ? (
                  <a href={pagoPendiente.urlPago} className="inline-flex h-9 items-center rounded-lg bg-marca-600 px-3 text-sm font-semibold text-white hover:bg-marca-700">
                    Reintentar el pago
                  </a>
                ) : null}
                <BotonEnlace href="/checkout" variante="secundario" tamano="sm">
                  Volver al checkout
                </BotonEnlace>
              </div>
            </Aviso>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {confirmado ? (
            <BotonEnlace href={`/pedido/${pedido.numero}/comprobante`} variante="primario">
              <IconoRecibo className="size-4.5" />
              Ver comprobante
            </BotonEnlace>
          ) : null}
          {confirmado ? (
            <BotonEnlace href="/seguimiento" variante="secundario">
              Seguir mi pedido
            </BotonEnlace>
          ) : null}
          <BotonEnlace href="/productos" variante="fantasma">
            Seguir comprando
          </BotonEnlace>
        </div>
      </div>

      <div className="mt-6">
        <DetallePedido pedido={pedido} />
      </div>
    </div>
  );
}
