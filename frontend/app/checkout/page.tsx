import type { Metadata } from 'next';
import { api, ErrorApi } from '@/lib/api-client';
import { obtenerSesion } from '@/lib/sesion';
import type { PerfilCliente } from '@/lib/tipos';
import { FormularioCheckout } from './FormularioCheckout';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Registra tus datos de entrega, revisa tu pedido y elige cómo pagar.',
  robots: { index: false },
};

export const dynamic = 'force-dynamic';

/** CheckoutPage: datos de entrega, revisión y medio de pago (HU-09, HU-10, HU-11, HU-12). */
export default async function CheckoutPage() {
  const sesion = await obtenerSesion();
  let perfil: PerfilCliente | null = null;
  if (sesion?.rol === 'CLIENTE') {
    try {
      perfil = await api.get<PerfilCliente>('/clientes/perfil');
    } catch (error) {
      if (!(error instanceof ErrorApi)) throw error;
      // Si no se puede leer el perfil, el cliente completa los datos a mano.
    }
  }

  return (
    <div className="mx-auto max-w-tienda px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-titulo text-2xl font-bold tracking-tight sm:text-3xl">Finalizar compra</h1>
      <FormularioCheckout perfil={perfil} conSesion={Boolean(sesion)} />
    </div>
  );
}
