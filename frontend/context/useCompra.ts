'use client';

import { useEffect, useRef, useState } from 'react';
import { calcularTotalesAccion, refrescarProductosAccion } from '@/lib/acciones/tienda';
import type { Totales } from '@/lib/tipos';
import { useCarrito, type ItemCarrito } from './CartProvider';

/**
 * Totales calculados por la API (POST /caja/totales) para las líneas del carrito.
 * Como la API hace el cálculo, los importes coinciden en el carrito, el checkout y la confirmación.
 */
export function useTotales(items: ItemCarrito[], cupon: string | null) {
  const [totales, setTotales] = useState<Totales | null>(null);
  const [cuponCalculado, setCuponCalculado] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clave = JSON.stringify([items.map((i) => [i.precio, i.cantidad]), cupon]);

  useEffect(() => {
    const lineas = items.map((i) => ({ precioUnitario: i.precio, cantidad: i.cantidad }));
    if (lineas.length === 0) {
      setTotales(null);
      return;
    }
    let vigente = true;
    setCargando(true);
    const temporizador = setTimeout(async () => {
      try {
        const resultado = await calcularTotalesAccion(lineas, cupon);
        if (!vigente) return;
        if (resultado.ok) {
          setTotales(resultado.datos);
          setCuponCalculado(cupon);
          setError(null);
        } else {
          setError(resultado.mensaje);
        }
      } catch {
        if (vigente) setError('No pudimos calcular el total. Revisa tu conexión.');
      } finally {
        if (vigente) setCargando(false);
      }
    }, 200);
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
    // `clave` resume precios, cantidades y cupón
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  /** El cupón guardado ya no es válido (por ejemplo, venció): se informa y se quita. */
  const cuponInvalido = Boolean(totales && cupon && cuponCalculado === cupon && !totales.cupon);
  return { totales, cargando, error, cuponInvalido, avisoCupon: cuponInvalido ? totales?.avisoCupon ?? null : null };
}

/**
 * Al abrir el carrito o el checkout, actualiza precios y stock con el catálogo vigente
 * y devuelve avisos de lo que cambió (por ejemplo, un producto que se agotó).
 */
export function useRefrescarCarrito() {
  const { items, cargado, actualizarDesdeCatalogo } = useCarrito();
  const [avisos, setAvisos] = useState<string[]>([]);
  const [listo, setListo] = useState(false);
  const hecho = useRef(false);

  useEffect(() => {
    if (!cargado || hecho.current) return;
    hecho.current = true;
    if (items.length === 0) {
      setListo(true);
      return;
    }
    const anteriores = new Map(items.map((i) => [i.productoId, i]));
    refrescarProductosAccion(items.map((i) => i.productoId))
      .then((resultado) => {
        if (!resultado.ok) return;
        const nuevos: string[] = [];
        for (const producto of resultado.datos) {
          const previo = anteriores.get(producto.id);
          if (!previo) continue;
          if (!producto.disponible || producto.stock <= 0) {
            nuevos.push(`«${producto.nombre}» se agotó. Retíralo del carrito para continuar.`);
          } else if (producto.stock < previo.cantidad) {
            nuevos.push(`Solo quedan ${producto.stock} unidades de «${producto.nombre}»; ajustamos la cantidad.`);
          }
          if (producto.precio !== previo.precio) {
            nuevos.push(`El precio de «${producto.nombre}» cambió.`);
          }
        }
        const encontrados = new Set(resultado.datos.map((p) => p.id));
        for (const item of items) {
          if (!encontrados.has(item.productoId)) nuevos.push(`«${item.nombre}» ya no está disponible. Retíralo del carrito.`);
        }
        actualizarDesdeCatalogo(resultado.datos);
        setAvisos(nuevos);
      })
      .catch(() => undefined)
      .finally(() => setListo(true));
  }, [cargado, items, actualizarDesdeCatalogo]);

  return { avisos, listo };
}

/** true si alguna línea no se puede comprar (sin stock). */
export function hayLineasSinStock(items: ItemCarrito[]): boolean {
  return items.some((i) => i.stock <= 0 || i.cantidad > i.stock);
}
