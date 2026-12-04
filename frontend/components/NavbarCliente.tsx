'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCarrito } from '@/context/CartProvider';
import type { UsuarioSesion } from '@/lib/tipos';
import { BotonCerrarSesion } from './BotonCerrarSesion';
import { IconoBuscar, IconoCarrito, IconoCerrar, IconoMenu, IconoUsuario } from './iconos';
import { Logo } from './Logo';

const ENLACES = [
  { href: '/productos', texto: 'Catálogo' },
  { href: '/seguimiento', texto: 'Seguir mi pedido' },
  { href: '/vender', texto: 'Vende con nosotros' },
];

function ContadorCarrito() {
  const { cantidadTotal, cargado } = useCarrito();
  return (
    <Link
      href="/carrito"
      className="relative grid size-11 place-items-center rounded-xl text-tinta-suave hover:bg-marca-50 hover:text-marca-700"
      aria-label={`Carrito, ${cargado ? cantidadTotal : 0} productos`}
    >
      <IconoCarrito className="size-6" />
      {cargado && cantidadTotal > 0 ? (
        <span className="absolute top-1 right-0.5 grid min-w-5 place-items-center rounded-full bg-voltio-300 px-1 text-[11px] leading-5 font-bold text-marca-950 tabular-nums">
          {cantidadTotal > 99 ? '99+' : cantidadTotal}
        </span>
      ) : null}
    </Link>
  );
}

function Buscador({ alBuscar }: { alBuscar?: () => void }) {
  const router = useRouter();
  const [texto, setTexto] = useState('');
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const valor = texto.trim();
        router.push(valor ? `/productos?texto=${encodeURIComponent(valor)}` : '/productos');
        alBuscar?.();
      }}
      className="relative w-full"
    >
      <label htmlFor="buscar-navbar" className="sr-only">
        Buscar productos
      </label>
      <input
        id="buscar-navbar"
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Busca procesadores, laptops, monitores…"
        maxLength={80}
        className="h-11 w-full rounded-xl border border-borde bg-papel pr-11 pl-4 text-sm placeholder:text-tinta-tenue focus:border-marca-500 focus:bg-white focus:ring-3 focus:ring-marca-100 focus:outline-none"
      />
      <button type="submit" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-tinta-tenue hover:text-marca-700" aria-label="Buscar">
        <IconoBuscar />
      </button>
    </form>
  );
}

export function NavbarCliente({ usuario }: { usuario: UsuarioSesion | null }) {
  const [abierto, setAbierto] = useState(false);
  const ruta = usePathname();

  useEffect(() => setAbierto(false), [ruta]);

  const enlaceCuenta = usuario
    ? usuario.rol === 'CLIENTE'
      ? { href: '/cuenta/compras', texto: 'Mis compras' }
      : { href: '/panel', texto: 'Panel' }
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-borde bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-tienda items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Principal" className="ml-4 hidden items-center gap-1 lg:flex">
          {ENLACES.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                ruta.startsWith(e.href) ? 'bg-marca-50 text-marca-700' : 'text-tinta-suave hover:text-marca-700'
              }`}
            >
              {e.texto}
            </Link>
          ))}
        </nav>
        {/* Entre lg y xl el menú ocupa el espacio del buscador: ahí basta un ícono que lleva al buscador del catálogo. */}
        <div className="ml-auto hidden max-w-sm flex-1 md:block lg:hidden xl:block">
          <Buscador />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-2 lg:ml-auto xl:ml-2">
          <Link
            href="/productos"
            className="hidden size-11 place-items-center rounded-xl text-tinta-suave hover:bg-marca-50 hover:text-marca-700 lg:grid xl:hidden"
            aria-label="Buscar productos"
          >
            <IconoBuscar />
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            {usuario && enlaceCuenta ? (
              <>
                <Link
                  href={enlaceCuenta.href}
                  title={usuario.nombre}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-tinta-suave hover:bg-papel hover:text-marca-700"
                >
                  <IconoUsuario className="size-4.5 shrink-0" />
                  {/* El nombre solo cabe desde xl; en pantallas medianas basta el enlace a la cuenta. */}
                  <span className="hidden max-w-32 truncate xl:inline">{usuario.nombre}</span>
                  <span className="xl:text-tinta-tenue">
                    <span className="hidden xl:inline">· </span>
                    {enlaceCuenta.texto}
                  </span>
                </Link>
                <BotonCerrarSesion className="whitespace-nowrap" />
              </>
            ) : (
              <Link
                href="/ingresar"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-marca-700 hover:bg-marca-50"
              >
                <IconoUsuario className="size-4.5" />
                Ingresar
              </Link>
            )}
          </div>
          <ContadorCarrito />
          <button
            type="button"
            className="grid size-11 place-items-center rounded-xl text-tinta-suave hover:bg-papel lg:hidden"
            onClick={() => setAbierto((a) => !a)}
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          >
            {abierto ? <IconoCerrar className="size-6" /> : <IconoMenu className="size-6" />}
          </button>
        </div>
      </div>

      {abierto ? (
        <div id="menu-movil" className="border-t border-borde bg-white px-4 pt-3 pb-5 lg:hidden">
          <div className="md:hidden">
            <Buscador alBuscar={() => setAbierto(false)} />
          </div>
          <nav aria-label="Menú móvil" className="mt-3 flex flex-col">
            {ENLACES.map((e) => (
              <Link key={e.href} href={e.href} className="rounded-lg px-3 py-3 text-sm font-medium text-tinta-suave hover:bg-papel">
                {e.texto}
              </Link>
            ))}
            <div className="my-2 border-t border-borde" />
            {usuario && enlaceCuenta ? (
              <>
                <p className="px-3 pt-1 pb-2 text-xs text-tinta-tenue">
                  Sesión de <span className="font-semibold text-tinta-suave">{usuario.nombre}</span>
                </p>
                <Link href={enlaceCuenta.href} className="rounded-lg px-3 py-3 text-sm font-medium text-tinta-suave hover:bg-papel">
                  {enlaceCuenta.texto}
                </Link>
                <BotonCerrarSesion className="justify-start px-3 py-3" />
              </>
            ) : (
              <>
                <Link href="/ingresar" className="rounded-lg px-3 py-3 text-sm font-semibold text-marca-700 hover:bg-marca-50">
                  Ingresar
                </Link>
                <Link href="/registro" className="rounded-lg px-3 py-3 text-sm font-medium text-tinta-suave hover:bg-papel">
                  Crear cuenta
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
