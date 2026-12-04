'use client';

import { useActionState } from 'react';
import { Button } from '@/components/Button';
import { actualizarStockAccion } from '@/lib/acciones/panel';

export function FormularioStock({ productoId, stock }: { productoId: string; stock: number }) {
  const [estado, enviar, guardando] = useActionState(actualizarStockAccion, { ok: false });
  return (
    <form action={enviar} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="productoId" value={productoId} />
      <label className="sr-only" htmlFor={`stock-${productoId}`}>
        Nuevo stock
      </label>
      <input
        id={`stock-${productoId}`}
        name="stock"
        type="number"
        min={0}
        step={1}
        defaultValue={stock}
        className="h-9 w-20 rounded-lg border border-borde px-2 text-sm tabular-nums focus:border-marca-500 focus:ring-3 focus:ring-marca-100 focus:outline-none"
      />
      <Button type="submit" variante="secundario" tamano="sm" cargando={guardando}>
        Guardar
      </Button>
      {estado.mensaje ? (
        <span className={`w-full text-xs ${estado.ok ? 'text-exito-700' : 'text-peligro-600'}`} role={estado.ok ? 'status' : 'alert'}>
          {estado.mensaje}
        </span>
      ) : null}
    </form>
  );
}
