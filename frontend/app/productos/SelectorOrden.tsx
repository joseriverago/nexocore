'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

/** Orden por precio sobre la búsqueda y el filtro activos (HU-28). Con texto buscado, el orden por defecto es la relevancia. */
export function SelectorOrden({ orden, texto, categoria }: { orden: string; texto: string; categoria: string }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();

  const cambiar = (valor: string) => {
    const parametros = new URLSearchParams();
    if (texto) parametros.set('texto', texto);
    if (categoria) parametros.set('categoria', categoria);
    if (valor) parametros.set('orden', valor);
    const consulta = parametros.toString();
    iniciar(() => router.push(`/productos${consulta ? `?${consulta}` : ''}`));
  };

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="orden-catalogo" className="text-sm whitespace-nowrap text-tinta-tenue">
        Ordenar por
      </label>
      <select
        id="orden-catalogo"
        value={orden}
        onChange={(e) => cambiar(e.target.value)}
        disabled={pendiente}
        className="h-11 rounded-xl border border-borde bg-white px-3 text-sm font-medium text-tinta focus:border-marca-500 focus:ring-3 focus:ring-marca-100 focus:outline-none disabled:opacity-60"
      >
        <option value="">{texto ? 'Más relevantes' : 'Destacados'}</option>
        <option value="precio_asc">Precio: menor a mayor</option>
        <option value="precio_desc">Precio: mayor a menor</option>
        <option value="recientes">Más recientes</option>
      </select>
    </div>
  );
}
