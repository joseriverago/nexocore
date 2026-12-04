'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCarrito, type ItemCarrito } from '@/context/CartProvider';
import { soles } from '@/lib/formato';
import { IconoBasura, IconoMas, IconoMenos } from './iconos';
import { ImagenProducto } from './ImagenProducto';

/** Línea del carrito: cantidad entre 1 y el stock disponible, subtotal de la línea y opción de retirar (HU-07). */
export function CartItem({ item, conflicto }: { item: ItemCarrito; conflicto?: string }) {
  const { cambiarCantidad, quitar } = useCarrito();
  const [texto, setTexto] = useState(String(item.cantidad));
  const limite = Math.max(1, Math.min(item.stock, 99));
  const agotado = item.stock <= 0;
  const excede = !agotado && item.cantidad > item.stock;

  useEffect(() => setTexto(String(item.cantidad)), [item.cantidad]);

  const confirmarTexto = () => {
    const valor = Number.parseInt(texto, 10);
    if (Number.isNaN(valor)) {
      setTexto(String(item.cantidad));
      return;
    }
    cambiarCantidad(item.productoId, valor);
    setTexto(String(Math.min(Math.max(valor, 1), limite)));
  };

  return (
    <li className={`flex gap-4 py-4 ${agotado ? 'opacity-70' : ''}`}>
      <Link href={`/productos/${item.slug}`} className="size-20 shrink-0 rounded-xl border border-borde bg-papel p-2 sm:size-24">
        <ImagenProducto src={item.imagenUrl} alt={item.nombre} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/productos/${item.slug}`} className="line-clamp-2 text-sm font-semibold text-tinta hover:text-marca-700">
              {item.nombre}
            </Link>
            <p className="mt-0.5 text-xs text-tinta-tenue">{soles(item.precio)} c/u</p>
          </div>
          <p className="shrink-0 text-sm font-semibold text-tinta tabular-nums">{soles(Math.round(item.precio * item.cantidad * 100) / 100)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center rounded-xl border border-borde bg-white" role="group" aria-label={`Cantidad de ${item.nombre}`}>
            <button
              type="button"
              className="grid size-9 place-items-center text-tinta-suave hover:text-marca-700 disabled:opacity-40"
              onClick={() => cambiarCantidad(item.productoId, item.cantidad - 1)}
              disabled={item.cantidad <= 1 || agotado}
              aria-label="Quitar una unidad"
            >
              <IconoMenos className="size-4" />
            </button>
            <input
              type="text"
              inputMode="numeric"
              value={texto}
              onChange={(e) => setTexto(e.target.value.replace(/\D/g, '').slice(0, 2))}
              onBlur={confirmarTexto}
              onKeyDown={(e) => e.key === 'Enter' && confirmarTexto()}
              disabled={agotado}
              className="h-9 w-10 border-x border-borde text-center text-sm font-semibold tabular-nums focus:outline-none"
              aria-label="Cantidad"
            />
            <button
              type="button"
              className="grid size-9 place-items-center text-tinta-suave hover:text-marca-700 disabled:opacity-40"
              onClick={() => cambiarCantidad(item.productoId, item.cantidad + 1)}
              disabled={item.cantidad >= limite || agotado}
              aria-label="Agregar una unidad"
            >
              <IconoMas className="size-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => quitar(item.productoId)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-tinta-tenue hover:bg-peligro-50 hover:text-peligro-700"
          >
            <IconoBasura className="size-4" />
            Retirar
          </button>
        </div>
        {agotado ? (
          <p className="text-xs font-medium text-peligro-600">Este producto ya no tiene stock. Retíralo para continuar.</p>
        ) : excede ? (
          <p className="text-xs font-medium text-alerta-700">Solo quedan {item.stock} unidades.</p>
        ) : item.cantidad >= limite ? (
          <p className="text-xs text-tinta-tenue">Máximo disponible: {limite}</p>
        ) : null}
        {conflicto ? <p className="text-xs font-medium text-peligro-600">{conflicto}</p> : null}
      </div>
    </li>
  );
}
