'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { IconoSalir } from './iconos';

/** Cierra la sesión con DELETE /api/sesion, que borra la cookie HttpOnly. */
export function BotonCerrarSesion({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [cerrando, setCerrando] = useState(false);

  const cerrar = async () => {
    setCerrando(true);
    try {
      await fetch('/api/sesion', { method: 'DELETE' });
    } finally {
      router.push('/');
      router.refresh();
      setCerrando(false);
    }
  };

  return (
    <button
      type="button"
      onClick={cerrar}
      disabled={cerrando}
      className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-tinta-suave hover:bg-papel hover:text-peligro-700 disabled:opacity-50 ${className}`}
    >
      <IconoSalir className="size-4.5" />
      {cerrando ? 'Cerrando…' : 'Cerrar sesión'}
    </button>
  );
}
