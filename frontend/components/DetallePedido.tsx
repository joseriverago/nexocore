import { etiquetaMedioPago, etiquetaPago, soles } from '@/lib/formato';
import type { Pedido } from '@/lib/tipos';
import { IconoCamion, IconoTienda, IconoUsuario } from './iconos';
import { ResumenTotales } from './ResumenTotales';

/** Productos agrupados por vendedor, datos de entrega, medio de pago e importes de un pedido (HU-13 CA1). */
export function DetallePedido({ pedido }: { pedido: Pedido }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <section className="rounded-2xl border border-borde bg-white shadow-tarjeta" aria-labelledby="titulo-productos">
          <h2 id="titulo-productos" className="border-b border-borde px-5 py-3 font-titulo text-base font-semibold">
            Productos
          </h2>
          <div className="divide-y divide-borde">
            {pedido.subPedidos.map((sub) => (
              <div key={sub.id} className="px-5 py-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <p className="flex items-center gap-2 font-semibold">
                    <IconoTienda className="size-4 text-marca-600" />
                    {sub.vendedor}
                  </p>
                  <p className="text-tinta-tenue">
                    Subtotal <span className="font-semibold text-tinta tabular-nums">{soles(sub.subtotal)}</span>
                  </p>
                </div>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {sub.items.map((item) => (
                    <li key={item.productoId} className="flex justify-between gap-3">
                      <span className="min-w-0 text-tinta-suave">
                        {item.cantidad} × {item.nombre}
                        <span className="text-tinta-tenue"> · {soles(item.precioUnitario)} c/u</span>
                      </span>
                      <span className="shrink-0 tabular-nums">{soles(item.importe)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-borde bg-white p-5 text-sm shadow-tarjeta">
            <h2 className="flex items-center gap-2 font-titulo text-base font-semibold">
              <IconoUsuario className="size-4.5 text-marca-600" /> Contacto
            </h2>
            <p className="mt-2 font-medium">{pedido.datosCliente.nombres}</p>
            <p className="text-tinta-suave">
              {pedido.datosCliente.documento.length === 11 ? 'RUC' : 'DNI'} {pedido.datosCliente.documento}
            </p>
            <p className="text-tinta-suave">{pedido.datosCliente.correo}</p>
            <p className="text-tinta-suave">{pedido.datosCliente.telefono}</p>
          </section>
          <section className="rounded-2xl border border-borde bg-white p-5 text-sm shadow-tarjeta">
            <h2 className="flex items-center gap-2 font-titulo text-base font-semibold">
              <IconoCamion className="size-4.5 text-marca-600" /> Entrega
            </h2>
            <p className="mt-2 font-medium">{pedido.direccionEntrega.direccion}</p>
            <p className="text-tinta-suave">{pedido.direccionEntrega.distrito}</p>
            {pedido.direccionEntrega.referencia ? <p className="text-tinta-suave">Ref.: {pedido.direccionEntrega.referencia}</p> : null}
          </section>
        </div>
      </div>

      <ResumenTotales totales={pedido} cupon={pedido.codigoCupon} titulo="Importes">
        <dl className="space-y-1.5 border-t border-borde pt-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-tinta-tenue">Medio de pago</dt>
            <dd className="text-right font-medium">{etiquetaMedioPago(pedido.medioPago, pedido.pago?.billetera)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-tinta-tenue">Estado del pago</dt>
            <dd className="text-right font-medium">{etiquetaPago(pedido.medioPago, pedido.pago?.estado)}</dd>
          </div>
        </dl>
      </ResumenTotales>
    </div>
  );
}
