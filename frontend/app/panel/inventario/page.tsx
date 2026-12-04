import type { Metadata } from 'next';
import { IconoGrafico } from '@/components/iconos';
import { EncabezadoPagina, EstadoVacio, Insignia } from '@/components/ui';
import { api, consulta } from '@/lib/api-client';
import { exigirRol } from '@/lib/sesion';
import type { Inventario, ProductoResumen } from '@/lib/tipos';
import { FormularioStock } from './FormularioStock';

export const metadata: Metadata = { title: 'Inventario' };
export const dynamic = 'force-dynamic';

/** PanelInventarioPage: stock de cada producto; con 3 unidades o menos se resalta como stock bajo (HU-21 CA2). */
export default async function PanelInventarioPage() {
  await exigirRol(['ADMINISTRADOR'], '/panel/inventario');
  const inventario = await api.get<Inventario[]>('/inventario');
  const productos = inventario.length
    ? await api.get<ProductoResumen[]>(`/productos${consulta({ ids: inventario.map((i) => i.productoId).join(',') })}`)
    : [];
  const porId = new Map(productos.map((p) => [p.id, p]));
  const filas = inventario
    .map((i) => ({ ...i, producto: porId.get(i.productoId) }))
    .sort((a, b) => Number(b.stockBajo) - Number(a.stockBajo) || (a.producto?.nombre ?? '').localeCompare(b.producto?.nombre ?? ''));
  const bajos = filas.filter((f) => f.stockBajo).length;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        antetitulo="Logística"
        titulo="Inventario"
        descripcion={bajos ? `${bajos} ${bajos === 1 ? 'producto tiene' : 'productos tienen'} stock bajo (3 unidades o menos).` : 'Stock de todos los productos del catálogo.'}
      />
      {filas.length === 0 ? (
        <EstadoVacio icono={<IconoGrafico className="size-7" />} titulo="No hay productos en el inventario" />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-borde bg-white shadow-tarjeta" aria-label="Stock por producto">
          <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_6rem_6rem_13rem] gap-4 border-b border-borde bg-papel px-5 py-2.5 text-xs font-semibold text-tinta-tenue uppercase md:grid">
            <span>Producto</span>
            <span>Vendedor</span>
            <span className="text-right">Stock</span>
            <span className="text-right">Mínimo</span>
            <span>Actualizar</span>
          </div>
          <ul className="divide-y divide-borde">
            {filas.map((fila) => (
              <li
                key={fila.productoId}
                className={`grid gap-x-4 gap-y-2 px-5 py-3 text-sm md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_6rem_6rem_13rem] md:items-center ${
                  fila.stockBajo ? 'bg-alerta-50' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="line-clamp-2 font-semibold">{fila.producto?.nombre ?? 'Producto sin datos'}</p>
                  <p className="text-xs text-tinta-tenue">
                    {fila.producto?.categoria.nombre}
                    {fila.producto && !fila.producto.activo ? ' · Inactivo' : ''}
                  </p>
                </div>
                <span className="text-tinta-suave">{fila.producto?.vendedor.nombre ?? '—'}</span>
                <span className="flex items-center gap-2 md:justify-end">
                  <span className="text-xs text-tinta-tenue md:hidden">Stock:</span>
                  <span className={`font-titulo text-base font-bold tabular-nums ${fila.stockBajo ? 'text-alerta-700' : ''}`}>{fila.stock}</span>
                  {fila.stockBajo ? <Insignia tono="alerta">Bajo</Insignia> : null}
                </span>
                <span className="text-tinta-tenue tabular-nums md:text-right">
                  <span className="md:hidden">Mínimo: </span>
                  {fila.stockMinimo}
                </span>
                <FormularioStock productoId={fila.productoId} stock={fila.stock} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
