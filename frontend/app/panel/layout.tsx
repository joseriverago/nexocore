import type { Metadata } from 'next';
import { BotonCerrarSesion } from '@/components/BotonCerrarSesion';
import { obtenerSesion } from '@/lib/sesion';
import { NavPanel } from './NavPanel';

export const metadata: Metadata = {
  title: { default: 'Panel', template: '%s · Panel | NexoCore' },
  robots: { index: false },
};

// El panel nunca se sirve desde caché: cada usuario ve solo sus datos.
export const dynamic = 'force-dynamic';

/**
 * Panel del administrador y de los vendedores: sin sesión o con otro rol, dirige al inicio de sesión (HU-19 CA3).
 * Cada página exige su rol con su propia ruta, así el usuario vuelve a la página que pidió después de ingresar;
 * el layout solo dibuja el menú cuando la sesión ya es válida.
 */
export default async function LayoutPanel({ children }: { children: React.ReactNode }) {
  const sesion = await obtenerSesion();
  if (!sesion || (sesion.rol !== 'ADMINISTRADOR' && sesion.rol !== 'VENDEDOR')) {
    return <>{children}</>;
  }
  const usuario = sesion;

  return (
    // grid-cols-1 (minmax(0, 1fr)) impide que el menú horizontal ensanche la página en celulares.
    <div className="mx-auto grid max-w-tienda grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:px-8">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-borde bg-white p-4 shadow-tarjeta">
          <p className="text-xs font-semibold tracking-wider text-marca-600 uppercase">
            {usuario.rol === 'ADMINISTRADOR' ? 'Administración' : 'Vendedor'}
          </p>
          <p className="mt-0.5 truncate font-titulo text-base font-semibold" title={usuario.nombre}>
            {usuario.nombre}
          </p>
          <NavPanel rol={usuario.rol} />
          <div className="mt-3 border-t border-borde pt-3">
            <BotonCerrarSesion className="w-full" />
          </div>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
