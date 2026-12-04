import type { Metadata } from 'next';
import { BotonAccion } from '@/components/BotonAccion';
import { IconoCaja } from '@/components/iconos';
import { EncabezadoPagina, EstadoVacio, Insignia, type TonoInsignia } from '@/components/ui';
import { verificarPagoAccion } from '@/lib/acciones/panel';
import { api } from '@/lib/api-client';
import { ETIQUETA_ESTADO_PEDIDO, etiquetaMedioPago, etiquetaPago, fechaHora, soles } from '@/lib/formato';
import { exigirRol } from '@/lib/sesion';
import type { EstadoPedido, Pedido, Venta } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Pedidos' };
export const dynamic = 'force-dynamic';

const TONO: Record<EstadoPedido, TonoInsignia> = { CONFIRMADO: 'exito', PENDIENTE_PAGO: 'alerta', CANCELADO: 'peligro' };

/**
 * PanelPedidosPage. El administrador ve todos los pedidos y verifica los pagos con Yape o Plin (HU-21);
 * el vendedor ve solo las líneas de sus productos con los datos de entrega (HU-27).
 */
export default async function PanelPedidosPage() {
  const usuario = await exigirRol(['ADMINISTRADOR', 'VENDEDOR'], '/panel/pedidos');
  if (usuario.rol === 'VENDEDOR') {
    const ventas = await api.get<Venta[]>('/pedidos');
    return <MisVentas ventas={ventas} />;
  }
  const pedidos = await api.get<Pedido[]>('/pedidos');
  const porVerificar = pedidos.filter((p) => p.estado === 'PENDIENTE_PAGO' && p.pago?.estado === 'POR_VERIFICAR').length;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        antetitulo="Ventas"
        titulo="Pedidos"
        descripcion={porVerificar ? `${porVerificar} ${porVerificar === 1 ? 'pago' : 'pagos'} con Yape o Plin por verificar.` : 'Todos los pedidos registrados en la tienda.'}
      />
      {pedidos.length === 0 ? (
        <EstadoVacio icono={<IconoCaja className="size-7" />} titulo="Aún no hay pedidos" descripcion="Cuando los clientes compren, sus pedidos aparecerán aquí." />
      ) : (
        <ul className="space-y-3">
          {pedidos.map((pedido) => {
            const verificable = pedido.estado === 'PENDIENTE_PAGO' && pedido.medioPago === 'BILLETERA' && pedido.pago?.estado === 'POR_VERIFICAR';
            return (
              <li key={pedido.id}>
                <details className="group rounded-2xl border border-borde bg-white shadow-tarjeta open:border-marca-300" open={verificable}>
                  <summary className="grid cursor-pointer list-none grid-cols-2 gap-x-4 gap-y-1 px-5 py-4 text-sm sm:grid-cols-[9rem_minmax(0,1fr)_7rem_auto] sm:items-center [&::-webkit-details-marker]:hidden">
                    <span className="font-titulo font-bold text-marca-700">{pedido.numero}</span>
                    <span className="text-right text-xs text-tinta-tenue sm:order-none sm:text-left sm:text-sm">
                      <span className="block font-medium text-tinta sm:inline">{pedido.datosCliente.nombres}</span>
                      <span className="whitespace-nowrap sm:ml-2">{fechaHora(pedido.fecha)}</span>
                    </span>
                    <span className="font-semibold tabular-nums sm:text-right">{soles(pedido.total)}</span>
                    <span className="flex flex-wrap justify-end gap-1.5">
                      <Insignia tono={TONO[pedido.estado]}>{ETIQUETA_ESTADO_PEDIDO[pedido.estado]}</Insignia>
                      {verificable ? <Insignia tono="marca">Verificar pago</Insignia> : null}
                    </span>
                  </summary>
                  <div className="grid gap-4 border-t border-borde px-5 py-4 text-sm lg:grid-cols-[1fr_18rem]">
                    <div className="space-y-3">
                      {pedido.subPedidos.map((sub) => (
                        <div key={sub.id} className="rounded-xl bg-papel p-3">
                          <p className="flex justify-between gap-2 font-semibold">
                            <span>{sub.vendedor}</span>
                            <span className="tabular-nums">{soles(sub.subtotal)}</span>
                          </p>
                          <ul className="mt-1.5 space-y-1 text-tinta-suave">
                            {sub.items.map((item) => (
                              <li key={item.productoId} className="flex justify-between gap-3">
                                <span>
                                  {item.cantidad} × {item.nombre}
                                </span>
                                <span className="shrink-0 tabular-nums">{soles(item.importe)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      <p className="text-tinta-suave">
                        <span className="font-semibold text-tinta">Entrega:</span> {pedido.direccionEntrega.direccion}, {pedido.direccionEntrega.distrito}
                        {pedido.direccionEntrega.referencia ? ` (${pedido.direccionEntrega.referencia})` : ''}
                      </p>
                      <p className="text-tinta-suave">
                        <span className="font-semibold text-tinta">Contacto:</span> {pedido.datosCliente.documento} · {pedido.datosCliente.correo} · {pedido.datosCliente.telefono}
                      </p>
                    </div>
                    <div className="space-y-2 rounded-xl border border-borde p-3">
                      <p className="flex justify-between gap-2">
                        <span className="text-tinta-tenue">Medio</span>
                        <span className="font-medium">{etiquetaMedioPago(pedido.medioPago, pedido.pago?.billetera)}</span>
                      </p>
                      <p className="flex justify-between gap-2">
                        <span className="text-tinta-tenue">Pago</span>
                        <span className="font-medium">{etiquetaPago(pedido.medioPago, pedido.pago?.estado)}</span>
                      </p>
                      {pedido.pago?.codigoOperacion ? (
                        <p className="flex justify-between gap-2">
                          <span className="text-tinta-tenue">Código de operación</span>
                          <span className="font-mono font-semibold">{pedido.pago.codigoOperacion}</span>
                        </p>
                      ) : null}
                      {pedido.codigoCupon ? (
                        <p className="flex justify-between gap-2">
                          <span className="text-tinta-tenue">Cupón</span>
                          <span className="font-medium">
                            {pedido.codigoCupon} (− {soles(pedido.descuento)})
                          </span>
                        </p>
                      ) : null}
                      {verificable ? (
                        <div className="space-y-2 border-t border-borde pt-3">
                          <p className="text-xs text-tinta-tenue">Compara el código con los pagos recibidos en la cuenta de {pedido.pago?.billetera === 'PLIN' ? 'Plin' : 'Yape'}.</p>
                          <div className="flex flex-wrap gap-2">
                            <BotonAccion accion={verificarPagoAccion} campos={{ id: pedido.id, aprobado: 'true' }} texto="Pago verificado" />
                            <BotonAccion
                              accion={verificarPagoAccion}
                              campos={{ id: pedido.id, aprobado: 'false' }}
                              texto="Rechazar"
                              variante="peligro"
                              confirmar={`¿Rechazar el pago del pedido ${pedido.numero}? El pedido se cancelará.`}
                            />
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function MisVentas({ ventas }: { ventas: Venta[] }) {
  return (
    <div className="space-y-6">
      <EncabezadoPagina antetitulo="Ventas" titulo="Mis ventas" descripcion="Solo ves las líneas de tus productos y los datos para entregarlas." />
      {ventas.length === 0 ? (
        <EstadoVacio icono={<IconoCaja className="size-7" />} titulo="Todavía no tienes ventas" descripcion="Cuando un cliente compre tus productos, verás aquí lo que debes preparar." />
      ) : (
        <ul className="space-y-3">
          {ventas.map((venta) => (
            <li key={venta.subPedidoId} className="rounded-2xl border border-borde bg-white p-5 text-sm shadow-tarjeta">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-titulo font-bold text-marca-700">{venta.numero}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-tinta-tenue">{fechaHora(venta.fecha)}</span>
                  <Insignia tono={TONO[venta.estado]}>{ETIQUETA_ESTADO_PEDIDO[venta.estado]}</Insignia>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-tinta-suave">
                {venta.items.map((item) => (
                  <li key={item.productoId} className="flex justify-between gap-3">
                    <span>
                      {item.cantidad} × {item.nombre}
                    </span>
                    <span className="shrink-0 tabular-nums">{soles(item.importe)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex justify-between border-t border-borde pt-2 font-semibold">
                <span>Tu subtotal</span>
                <span className="tabular-nums">{soles(venta.subtotal)}</span>
              </p>
              <p className="mt-3 text-tinta-suave">
                <span className="font-semibold text-tinta">Entregar a:</span> {venta.cliente.nombres} · {venta.cliente.telefono}
                <br />
                {venta.direccionEntrega.direccion}, {venta.direccionEntrega.distrito}
                {venta.direccionEntrega.referencia ? ` (${venta.direccionEntrega.referencia})` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
