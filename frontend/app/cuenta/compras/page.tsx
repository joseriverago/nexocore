import type { Metadata } from 'next';
import Link from 'next/link';
import { BotonEnlace } from '@/components/Button';
import { IconoCaja } from '@/components/iconos';
import { EncabezadoPagina, EstadoVacio, Insignia } from '@/components/ui';
import { api } from '@/lib/api-client';
import { ETIQUETA_ESTADO_PEDIDO, etiquetaMedioPago, etiquetaPago, fecha, soles } from '@/lib/formato';
import { exigirRol } from '@/lib/sesion';
import type { EstadoPedido, Pedido } from '@/lib/tipos';

export const metadata: Metadata = {
  title: 'Mis compras',
  description: 'Historial de tus pedidos en NexoCore con su estado.',
  robots: { index: false },
};

export const dynamic = 'force-dynamic';

const TONO: Record<EstadoPedido, 'exito' | 'alerta' | 'peligro'> = {
  CONFIRMADO: 'exito',
  PENDIENTE_PAGO: 'alerta',
  CANCELADO: 'peligro',
};

/** MisComprasPage: pedidos del cliente con número, fecha, total y estado (HU-18). */
export default async function MisComprasPage() {
  const usuario = await exigirRol(['CLIENTE'], '/cuenta/compras');
  const pedidos = await api.get<Pedido[]>('/pedidos/mis-compras');

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <EncabezadoPagina antetitulo="Mi cuenta" titulo="Mis compras" descripcion={`Hola, ${usuario.nombre}. Aquí están tus pedidos.`} />
      <div className="mt-8">
        {pedidos.length === 0 ? (
          <EstadoVacio
            icono={<IconoCaja className="size-7" />}
            titulo="Aún no tienes compras"
            descripcion="Cuando compres con tu cuenta, tus pedidos aparecerán aquí."
            accion={<BotonEnlace href="/productos">Ir al catálogo</BotonEnlace>}
          />
        ) : (
          <ul className="space-y-3">
            {pedidos.map((pedido) => {
              const cantidad = pedido.subPedidos.reduce((suma, s) => suma + s.items.reduce((t, i) => t + i.cantidad, 0), 0);
              return (
                <li key={pedido.id}>
                  <Link
                    href={`/pedido/${pedido.numero}`}
                    className="flex flex-col gap-3 rounded-2xl border border-borde bg-white p-5 shadow-tarjeta transition hover:border-marca-300 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-titulo text-base font-bold text-marca-700">{pedido.numero}</p>
                      <p className="mt-0.5 text-sm text-tinta-tenue">
                        {fecha(pedido.fecha)} · {cantidad} {cantidad === 1 ? 'producto' : 'productos'} · {etiquetaMedioPago(pedido.medioPago, pedido.pago?.billetera)}
                      </p>
                      <p className="mt-1 line-clamp-1 text-sm text-tinta-suave">
                        {pedido.subPedidos.flatMap((s) => s.items.map((i) => i.nombre)).join(', ')}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1.5">
                      <p className="font-titulo text-lg font-bold tabular-nums">{soles(pedido.total)}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Insignia tono={TONO[pedido.estado]}>{ETIQUETA_ESTADO_PEDIDO[pedido.estado]}</Insignia>
                        {pedido.estado === 'PENDIENTE_PAGO' && pedido.pago ? (
                          <Insignia tono="neutro">Pago: {etiquetaPago(pedido.medioPago, pedido.pago.estado)}</Insignia>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
