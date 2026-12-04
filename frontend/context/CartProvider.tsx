'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ProductoResumen } from '@/lib/tipos';

export interface ItemCarrito {
  productoId: string;
  slug: string;
  nombre: string;
  precio: number;
  imagenUrl: string;
  cantidad: number;
  /** Stock conocido la última vez que se consultó el producto. */
  stock: number;
  vendedor: { id: string | null; nombre: string };
}

export interface ResultadoAgregar {
  agregado: boolean;
  mensaje: string;
}

interface ContextoCarrito {
  items: ItemCarrito[];
  /** false hasta restaurar el carrito guardado (después de montar la página). */
  cargado: boolean;
  cantidadTotal: number;
  cupon: string | null;
  agregar: (producto: ProductoResumen, cantidad?: number) => ResultadoAgregar;
  cambiarCantidad: (productoId: string, cantidad: number) => void;
  quitar: (productoId: string) => void;
  vaciar: () => void;
  guardarCupon: (codigo: string | null) => void;
  /** Actualiza precio, stock y nombre con los datos vigentes del catálogo. */
  actualizarDesdeCatalogo: (productos: ProductoResumen[]) => void;
}

const CLAVE_CARRITO = 'nexocore_carrito';
const CLAVE_CUPON = 'nexocore_cupon';
const MAXIMO_POR_LINEA = 99;

const Contexto = createContext<ContextoCarrito | null>(null);

function esItemValido(valor: unknown): valor is ItemCarrito {
  if (!valor || typeof valor !== 'object') return false;
  const item = valor as Record<string, unknown>;
  const vendedor = item.vendedor as Record<string, unknown> | undefined;
  return (
    typeof item.productoId === 'string' &&
    typeof item.slug === 'string' &&
    typeof item.nombre === 'string' &&
    typeof item.precio === 'number' &&
    item.precio > 0 &&
    typeof item.imagenUrl === 'string' &&
    Number.isInteger(item.cantidad) &&
    (item.cantidad as number) > 0 &&
    typeof item.stock === 'number' &&
    !!vendedor &&
    typeof vendedor.nombre === 'string' &&
    (vendedor.id === null || typeof vendedor.id === 'string')
  );
}

/** Lee el carrito guardado; si los datos están dañados, empieza vacío y sin errores (HU-08 CA2). */
function leerCarritoGuardado(): ItemCarrito[] {
  try {
    const texto = window.localStorage.getItem(CLAVE_CARRITO);
    if (!texto) return [];
    const datos: unknown = JSON.parse(texto);
    if (!Array.isArray(datos) || !datos.every(esItemValido)) {
      window.localStorage.removeItem(CLAVE_CARRITO);
      return [];
    }
    return datos;
  } catch {
    try {
      window.localStorage.removeItem(CLAVE_CARRITO);
    } catch {
      // almacenamiento bloqueado: se trabaja solo en memoria
    }
    return [];
  }
}

function aItem(producto: ProductoResumen, cantidad: number): ItemCarrito {
  return {
    productoId: producto.id,
    slug: producto.slug,
    nombre: producto.nombre,
    precio: producto.precio,
    imagenUrl: producto.imagenUrl,
    cantidad,
    stock: producto.stock,
    vendedor: producto.vendedor,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [cupon, setCupon] = useState<string | null>(null);
  const [cargado, setCargado] = useState(false);

  // El carrito se restaura después de montar, no durante el render del servidor:
  // así el HTML del servidor y el del navegador coinciden (sin error de hidratación).
  useEffect(() => {
    setItems(leerCarritoGuardado());
    try {
      setCupon(window.localStorage.getItem(CLAVE_CUPON));
    } catch {
      setCupon(null);
    }
    setCargado(true);

    // Mantiene sincronizadas las pestañas abiertas de la tienda.
    const alCambiarOtraPestana = (evento: StorageEvent) => {
      if (evento.key === CLAVE_CARRITO) setItems(leerCarritoGuardado());
      if (evento.key === CLAVE_CUPON) setCupon(evento.newValue);
    };
    window.addEventListener('storage', alCambiarOtraPestana);
    return () => window.removeEventListener('storage', alCambiarOtraPestana);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      window.localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
    } catch {
      // sin almacenamiento disponible
    }
  }, [items, cargado]);

  useEffect(() => {
    if (!cargado) return;
    try {
      if (cupon) window.localStorage.setItem(CLAVE_CUPON, cupon);
      else window.localStorage.removeItem(CLAVE_CUPON);
    } catch {
      // sin almacenamiento disponible
    }
  }, [cupon, cargado]);

  const agregar = useCallback(
    (producto: ProductoResumen, cantidad = 1): ResultadoAgregar => {
      const limite = Math.min(producto.stock, MAXIMO_POR_LINEA);
      if (!producto.disponible || limite <= 0) {
        return { agregado: false, mensaje: 'Este producto está agotado' };
      }
      const existente = items.find((i) => i.productoId === producto.id);
      const actual = existente?.cantidad ?? 0;
      if (actual >= limite) {
        return { agregado: false, mensaje: `Ya tienes en el carrito las ${limite} unidades disponibles` };
      }
      const nueva = Math.min(actual + cantidad, limite);
      setItems((previos) =>
        existente
          ? previos.map((i) => (i.productoId === producto.id ? { ...aItem(producto, nueva) } : i))
          : [...previos, aItem(producto, nueva)],
      );
      const recortado = actual + cantidad > limite;
      return {
        agregado: true,
        mensaje: recortado ? `Agregado hasta el máximo disponible (${limite} unidades)` : 'Producto agregado al carrito',
      };
    },
    [items],
  );

  const cambiarCantidad = useCallback((productoId: string, cantidad: number) => {
    setItems((previos) =>
      previos.map((i) => {
        if (i.productoId !== productoId) return i;
        const limite = Math.max(1, Math.min(i.stock, MAXIMO_POR_LINEA));
        const valor = Number.isFinite(cantidad) ? Math.round(cantidad) : 1;
        return { ...i, cantidad: Math.min(Math.max(valor, 1), limite) };
      }),
    );
  }, []);

  const quitar = useCallback((productoId: string) => {
    setItems((previos) => previos.filter((i) => i.productoId !== productoId));
  }, []);

  const vaciar = useCallback(() => {
    setItems([]);
    setCupon(null);
  }, []);

  const actualizarDesdeCatalogo = useCallback((productos: ProductoResumen[]) => {
    const porId = new Map(productos.map((p) => [p.id, p]));
    setItems((previos) =>
      previos.map((i) => {
        const vigente = porId.get(i.productoId);
        if (!vigente) return { ...i, stock: 0 };
        const stock = vigente.disponible ? vigente.stock : 0;
        return {
          ...i,
          nombre: vigente.nombre,
          slug: vigente.slug,
          precio: vigente.precio,
          imagenUrl: vigente.imagenUrl,
          vendedor: vigente.vendedor,
          stock,
          cantidad: stock > 0 ? Math.min(i.cantidad, stock, MAXIMO_POR_LINEA) : i.cantidad,
        };
      }),
    );
  }, []);

  const valor = useMemo<ContextoCarrito>(
    () => ({
      items,
      cargado,
      cantidadTotal: items.reduce((suma, i) => suma + i.cantidad, 0),
      cupon,
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      guardarCupon: setCupon,
      actualizarDesdeCatalogo,
    }),
    [items, cargado, cupon, agregar, cambiarCantidad, quitar, vaciar, actualizarDesdeCatalogo],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCarrito(): ContextoCarrito {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useCarrito debe usarse dentro de CartProvider');
  return contexto;
}

/** Agrupa las líneas por vendedor (HU-26 CA1): la tienda primero y luego cada vendedor. */
export function agruparPorVendedor(items: ItemCarrito[]) {
  const grupos = new Map<string, { vendedor: ItemCarrito['vendedor']; items: ItemCarrito[]; subtotal: number }>();
  for (const item of items) {
    const clave = item.vendedor.id ?? 'nexocore';
    const grupo = grupos.get(clave) ?? { vendedor: item.vendedor, items: [], subtotal: 0 };
    grupo.items.push(item);
    grupo.subtotal = Math.round((grupo.subtotal + item.precio * item.cantidad) * 100) / 100;
    grupos.set(clave, grupo);
  }
  return [...grupos.values()].sort((a, b) => (a.vendedor.id === null ? -1 : b.vendedor.id === null ? 1 : 0));
}
