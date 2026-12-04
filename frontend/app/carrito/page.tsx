import type { Metadata } from 'next';
import { VistaCarrito } from './VistaCarrito';

export const metadata: Metadata = {
  title: 'Carrito',
  description: 'Revisa los productos de tu carrito, ajusta las cantidades y aplica un cupón antes de comprar.',
};

/** CarritoPage: líneas agrupadas por vendedor, cantidades, cupón y totales (HU-06, HU-07, HU-08, HU-26). */
export default function CarritoPage() {
  return (
    <div className="mx-auto max-w-tienda px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-titulo text-2xl font-bold tracking-tight sm:text-3xl">Tu carrito</h1>
      <VistaCarrito />
    </div>
  );
}
