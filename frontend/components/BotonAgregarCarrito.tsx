'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCarrito } from '@/context/CartProvider';
import type { ProductoResumen } from '@/lib/tipos';
import { Button } from './Button';
import { IconoCarrito, IconoMas, IconoMenos } from './iconos';

/** Agrega un producto al carrito; con `conCantidad` permite elegir cuántas unidades (detalle). */
export function BotonAgregarCarrito({
  producto,
  conCantidad = false,
  compacto = false,
  tamano = 'md',
}: {
  producto: ProductoResumen;
  conCantidad?: boolean;
  compacto?: boolean;
  tamano?: 'sm' | 'md' | 'lg';
}) {
  const { agregar, items, cargado } = useCarrito();
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState<{ texto: string; ok: boolean } | null>(null);
  const enCarrito = items.find((i) => i.productoId === producto.id)?.cantidad ?? 0;
  const maximo = Math.max(0, Math.min(producto.stock, 99) - enCarrito);

  useEffect(() => {
    if (!mensaje) return;
    const temporizador = setTimeout(() => setMensaje(null), 3500);
    return () => clearTimeout(temporizador);
  }, [mensaje]);

  if (!producto.disponible || producto.stock <= 0) {
    return (
      <Button variante="secundario" tamano={tamano} disabled className="w-full">
        Agotado
      </Button>
    );
  }

  const alAgregar = () => {
    const resultado = agregar(producto, conCantidad ? cantidad : 1);
    setMensaje({ texto: resultado.mensaje, ok: resultado.agregado });
    setCantidad(1);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {conCantidad ? (
          <div className="flex items-center rounded-xl border border-borde bg-white" role="group" aria-label="Cantidad">
            <button
              type="button"
              className="grid size-11 place-items-center text-tinta-suave hover:text-marca-700 disabled:opacity-40"
              onClick={() => setCantidad((c) => Math.max(1, c - 1))}
              disabled={cantidad <= 1}
              aria-label="Quitar una unidad"
            >
              <IconoMenos className="size-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {cantidad}
            </span>
            <button
              type="button"
              className="grid size-11 place-items-center text-tinta-suave hover:text-marca-700 disabled:opacity-40"
              onClick={() => setCantidad((c) => Math.min(Math.max(1, maximo), c + 1))}
              disabled={cantidad >= maximo}
              aria-label="Agregar una unidad"
            >
              <IconoMas className="size-4" />
            </button>
          </div>
        ) : null}
        <Button tamano={tamano} onClick={alAgregar} disabled={!cargado || maximo <= 0} className="flex-1">
          <IconoCarrito className="size-4.5" />
          {maximo <= 0 && cargado ? 'Máximo en el carrito' : compacto ? 'Agregar' : 'Agregar al carrito'}
        </Button>
      </div>
      <p className="text-xs empty:hidden" aria-live="polite">
        {mensaje ? (
          <span className={mensaje.ok ? 'text-exito-700' : 'text-peligro-600'}>
            {mensaje.texto}
            {mensaje.ok ? (
              <>
                {' · '}
                <Link href="/carrito" className="font-semibold underline underline-offset-2">
                  Ver carrito
                </Link>
              </>
            ) : null}
          </span>
        ) : enCarrito > 0 ? (
          <span className="text-tinta-tenue">Tienes {enCarrito} en el carrito</span>
        ) : null}
      </p>
    </div>
  );
}
