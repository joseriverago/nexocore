import type { Metadata } from 'next';
import Link from 'next/link';
import { Aviso } from '@/components/ui';
import { FormularioIngreso } from './FormularioIngreso';

export const metadata: Metadata = {
  title: 'Ingresar',
  description: 'Inicia sesión en NexoCore con tu correo y tu contraseña.',
};

type Busqueda = Promise<{ siguiente?: string; vencida?: string; rol?: string }>;

/** LoginPage: clientes, vendedores y administrador (HU-17, HU-19). */
export default async function LoginPage({ searchParams }: { searchParams: Busqueda }) {
  const { siguiente, vencida, rol } = await searchParams;
  const destino = typeof siguiente === 'string' ? siguiente : '';

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-borde bg-white p-6 shadow-tarjeta sm:p-8">
        <h1 className="font-titulo text-2xl font-bold tracking-tight">Ingresa a tu cuenta</h1>
        <p className="mt-1 text-sm text-tinta-tenue">Clientes, vendedores y administración usan el mismo acceso.</p>

        <div className="mt-5 space-y-3">
          {vencida ? <Aviso tono="alerta">Tu sesión venció. Vuelve a ingresar para continuar.</Aviso> : null}
          {rol ? <Aviso tono="alerta">Esa sección no corresponde a tu cuenta. Ingresa con una cuenta que tenga acceso.</Aviso> : null}
          {!vencida && !rol && destino ? <Aviso tono="info">Ingresa para continuar.</Aviso> : null}
        </div>

        <FormularioIngreso siguiente={destino} />

        <div className="mt-6 space-y-2 border-t border-borde pt-5 text-sm text-tinta-suave">
          <p>
            ¿No tienes cuenta?{' '}
            <Link href={destino ? `/registro?siguiente=${encodeURIComponent(destino)}` : '/registro'} className="font-semibold text-marca-700 hover:underline">
              Crea tu cuenta
            </Link>
          </p>
          <p>
            ¿Vendes tecnología?{' '}
            <Link href="/vender" className="font-semibold text-marca-700 hover:underline">
              Solicita una cuenta de vendedor
            </Link>
          </p>
          <p className="text-xs text-tinta-tenue">También puedes comprar como invitado, sin cuenta.</p>
        </div>
      </div>
    </div>
  );
}
