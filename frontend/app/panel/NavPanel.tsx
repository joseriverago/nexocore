'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconoCaja, IconoCamion, IconoChip, IconoGrafico, IconoTienda } from '@/components/iconos';
import type { Rol } from '@/lib/tipos';

const SECCIONES = [
  { href: '/panel/pedidos', admin: 'Pedidos', vendedor: 'Mis ventas', icono: IconoCaja, roles: ['ADMINISTRADOR', 'VENDEDOR'] },
  { href: '/panel/productos', admin: 'Productos', vendedor: 'Mis productos', icono: IconoChip, roles: ['ADMINISTRADOR', 'VENDEDOR'] },
  { href: '/panel/despachos', admin: 'Despachos', vendedor: 'Despachos', icono: IconoCamion, roles: ['ADMINISTRADOR', 'VENDEDOR'] },
  { href: '/panel/inventario', admin: 'Inventario', vendedor: 'Inventario', icono: IconoGrafico, roles: ['ADMINISTRADOR'] },
  { href: '/panel/vendedores', admin: 'Vendedores', vendedor: 'Vendedores', icono: IconoTienda, roles: ['ADMINISTRADOR'] },
] as const;

export function NavPanel({ rol }: { rol: Rol }) {
  const ruta = usePathname();
  return (
    <nav aria-label="Panel" className="-mx-1 mt-4 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
      {SECCIONES.filter((s) => (s.roles as readonly Rol[]).includes(rol)).map((seccion) => {
        const activa = ruta.startsWith(seccion.href);
        const Icono = seccion.icono;
        return (
          <Link
            key={seccion.href}
            href={seccion.href}
            aria-current={activa ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activa ? 'bg-marca-600 text-white' : 'text-tinta-suave hover:bg-marca-50 hover:text-marca-700'
            }`}
          >
            <Icono className="size-4.5" />
            {rol === 'ADMINISTRADOR' ? seccion.admin : seccion.vendedor}
          </Link>
        );
      })}
    </nav>
  );
}
