import type { Metadata } from 'next';
import Link from 'next/link';
import { FormularioRegistro } from './FormularioRegistro';

export const metadata: Metadata = {
  title: 'Crear cuenta',
  description: 'Crea tu cuenta de cliente en NexoCore para guardar tus datos y ver tu historial de compras.',
};

type Busqueda = Promise<{ siguiente?: string }>;

/** RegistroClientePage: la cuenta se crea y la sesión queda iniciada (HU-17). */
export default async function RegistroClientePage({ searchParams }: { searchParams: Busqueda }) {
  const { siguiente } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="rounded-3xl border border-borde bg-white p-6 shadow-tarjeta sm:p-8">
        <h1 className="font-titulo text-2xl font-bold tracking-tight">Crea tu cuenta</h1>
        <p className="mt-1 text-sm text-tinta-tenue">Guarda tus datos para comprar más rápido y revisa tus pedidos cuando quieras.</p>
        <FormularioRegistro siguiente={typeof siguiente === 'string' ? siguiente : ''} />
        <p className="mt-6 border-t border-borde pt-5 text-sm text-tinta-suave">
          ¿Ya tienes cuenta?{' '}
          <Link href="/ingresar" className="font-semibold text-marca-700 hover:underline">
            Ingresa
          </Link>
        </p>
      </div>
    </div>
  );
}
