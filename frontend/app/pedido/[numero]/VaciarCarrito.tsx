'use client';

import { useEffect, useRef } from 'react';
import { useCarrito } from '@/context/CartProvider';

/** Con el pedido registrado, el carrito queda vacío (HU-13 CA2). */
export function VaciarCarrito() {
  const { cargado, vaciar } = useCarrito();
  const hecho = useRef(false);

  useEffect(() => {
    if (cargado && !hecho.current) {
      hecho.current = true;
      vaciar();
    }
  }, [cargado, vaciar]);

  return null;
}
