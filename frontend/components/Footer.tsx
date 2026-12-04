import Link from 'next/link';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="mt-16 bg-marca-950 text-marca-100 print:hidden">
      <div className="mx-auto grid max-w-tienda gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <Logo claro />
          <p className="max-w-xs text-sm text-marca-200">
            Componentes de PC, laptops y periféricos con envío en Lima. Compra a la tienda y a vendedores verificados en un solo pedido.
          </p>
        </div>
        <ColumnaEnlaces
          titulo="Tienda"
          enlaces={[
            { href: '/productos', texto: 'Catálogo' },
            { href: '/productos?orden=precio_asc', texto: 'Menor precio' },
            { href: '/carrito', texto: 'Carrito' },
          ]}
        />
        <ColumnaEnlaces
          titulo="Tu compra"
          enlaces={[
            { href: '/seguimiento', texto: 'Seguir mi pedido' },
            { href: '/cuenta/compras', texto: 'Mis compras' },
            { href: '/registro', texto: 'Crear cuenta' },
          ]}
        />
        <ColumnaEnlaces
          titulo="Vendedores"
          enlaces={[
            { href: '/vender', texto: 'Vende en NexoCore' },
            { href: '/ingresar', texto: 'Ingresar al panel' },
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-tienda flex-col gap-2 px-4 py-5 text-xs text-marca-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 NexoCore · Proyecto académico de Taller de Software IV (USIL).</p>
          <p>Pagos en modo de prueba: no se realizan cobros reales.</p>
        </div>
      </div>
    </footer>
  );
}

function ColumnaEnlaces({ titulo, enlaces }: { titulo: string; enlaces: Array<{ href: string; texto: string }> }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-white">{titulo}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {enlaces.map((e) => (
          <li key={e.href}>
            <Link href={e.href} className="text-marca-200 hover:text-voltio-300">
              {e.texto}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
