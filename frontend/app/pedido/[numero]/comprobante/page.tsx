import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BotonEnlace } from '@/components/Button';
import { Aviso } from '@/components/ui';
import { api, ErrorApi } from '@/lib/api-client';
import { etiquetaMedioPago, fechaHora, soles } from '@/lib/formato';
import type { Comprobante, Pedido } from '@/lib/tipos';
import { BotonImprimir } from './BotonImprimir';

type Parametros = Promise<{ numero: string }>;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Parametros }): Promise<Metadata> {
  const { numero } = await params;
  return { title: `Comprobante del pedido ${decodeURIComponent(numero).toUpperCase()}`, robots: { index: false } };
}

/** ComprobantePage: boleta (DNI) o factura (RUC) simulada, imprimible (HU-14). */
export default async function ComprobantePage({ params }: { params: Parametros }) {
  const { numero } = await params;
  let pedido: Pedido;
  try {
    pedido = await api.get<Pedido>(`/pedidos/${encodeURIComponent(numero)}`);
  } catch (error) {
    if (error instanceof ErrorApi && (error.estado === 404 || error.estado === 400)) notFound();
    throw error;
  }

  if (pedido.estado !== 'CONFIRMADO') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <Aviso tono="info" titulo="El comprobante aún no está disponible">
          Se emite cuando el pedido {pedido.numero} queda confirmado.
        </Aviso>
        <BotonEnlace href={`/pedido/${pedido.numero}`} variante="secundario" className="mt-4">
          Ver el pedido
        </BotonEnlace>
      </div>
    );
  }

  let comprobante: Comprobante;
  try {
    comprobante = await api.get<Comprobante>(`/caja/comprobantes/${pedido.id}`);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) notFound();
    throw error;
  }
  const items = pedido.subPedidos.flatMap((s) => s.items.map((i) => ({ ...i, vendedor: s.vendedor })));
  const esFactura = comprobante.tipo === 'FACTURA';

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 print:max-w-none print:p-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <BotonEnlace href={`/pedido/${pedido.numero}`} variante="fantasma">
          ← Volver al pedido
        </BotonEnlace>
        <BotonImprimir />
      </div>

      <article className="rounded-2xl border border-borde bg-white p-6 shadow-tarjeta sm:p-10 print:rounded-none print:border-0 print:shadow-none">
        <header className="flex flex-col gap-6 border-b border-borde pb-6 sm:flex-row sm:justify-between">
          <div>
            <p className="font-titulo text-xl font-bold">
              Nexo<span className="text-marca-600">Core</span> S.A.C.
            </p>
            <p className="mt-1 text-sm text-tinta-suave">RUC 20999999991 (ficticio)</p>
            <p className="text-sm text-tinta-suave">Lima, Perú · tienda de demostración</p>
          </div>
          <div className="rounded-xl border-2 border-marca-600 px-5 py-3 text-center">
            <p className="text-xs font-semibold text-tinta-suave">RUC 20999999991</p>
            <p className="font-titulo text-base font-bold text-marca-700 uppercase">{comprobante.titulo}</p>
            <p className="font-titulo text-lg font-bold tabular-nums">{comprobante.numeroCompleto}</p>
          </div>
        </header>

        <dl className="grid gap-x-6 gap-y-2 py-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-tinta-tenue uppercase">{esFactura ? 'Razón social' : 'Cliente'}</dt>
            <dd className="font-medium">{comprobante.cliente.nombre}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-tinta-tenue uppercase">Documento</dt>
            <dd className="font-medium">{comprobante.cliente.documento}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-tinta-tenue uppercase">Fecha de emisión</dt>
            <dd className="font-medium">{fechaHora(comprobante.fechaEmision)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-tinta-tenue uppercase">Pedido · Pago</dt>
            <dd className="font-medium">
              {pedido.numero} · {etiquetaMedioPago(pedido.medioPago, pedido.pago?.billetera)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold text-tinta-tenue uppercase">Dirección de entrega</dt>
            <dd className="font-medium">
              {pedido.direccionEntrega.direccion}, {pedido.direccionEntrega.distrito}
            </dd>
          </div>
        </dl>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead>
              <tr className="border-y border-borde bg-papel text-left text-xs text-tinta-tenue uppercase">
                <th className="px-3 py-2 font-semibold">Cant.</th>
                <th className="px-3 py-2 font-semibold">Descripción</th>
                <th className="px-3 py-2 text-right font-semibold">P. unit.</th>
                <th className="px-3 py-2 text-right font-semibold">Importe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {items.map((item) => (
                <tr key={`${item.productoId}-${item.vendedor}`}>
                  <td className="px-3 py-2 tabular-nums">{item.cantidad}</td>
                  <td className="px-3 py-2">
                    {item.nombre}
                    <span className="block text-xs text-tinta-tenue">Vendido por {item.vendedor}</span>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{soles(item.precioUnitario)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{soles(item.importe)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex justify-end">
          <dl className="w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-tinta-suave">Subtotal</dt>
              <dd className="tabular-nums">{soles(pedido.subtotal)}</dd>
            </div>
            {pedido.descuento > 0 ? (
              <div className="flex justify-between">
                <dt className="text-tinta-suave">Descuento {pedido.codigoCupon ? `(${pedido.codigoCupon})` : ''}</dt>
                <dd className="tabular-nums">− {soles(pedido.descuento)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-tinta-suave">Operación gravada</dt>
              <dd className="tabular-nums">{soles(comprobante.operacionGravada)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-tinta-suave">IGV (18 %)</dt>
              <dd className="tabular-nums">{soles(comprobante.igv)}</dd>
            </div>
            <div className="flex justify-between border-t border-borde pt-2 text-base font-bold">
              <dt>Importe total</dt>
              <dd className="tabular-nums">{soles(comprobante.total)}</dd>
            </div>
          </dl>
        </div>

        <p className="mt-8 rounded-xl border border-dashed border-alerta-500/50 bg-alerta-50 px-4 py-3 text-center text-xs font-semibold text-alerta-700">
          Comprobante simulado con fines académicos. No tiene valor tributario.
        </p>
      </article>
    </div>
  );
}
