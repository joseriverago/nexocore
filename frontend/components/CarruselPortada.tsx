'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export interface DiapositivaPortada {
  slug: string;
  nombre: string;
  imagen: string;
}

const INTERVALO_MS = 3000;

export function CarruselPortada({ diapositivas }: { diapositivas: DiapositivaPortada[] }) {
  const [indice, setIndice] = useState(0);
  const [cursorEncima, setCursorEncima] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const inicioX = useRef<number | null>(null);
  const deslizado = useRef(false);
  const total = diapositivas.length;
  const actual = indice % total;

  useEffect(() => {
    if (total < 2 || cursorEncima || enfocado) return;
    const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reloj: number | undefined;
    const programar = () => {
      window.clearInterval(reloj);
      if (!document.hidden && !movimiento.matches) {
        reloj = window.setInterval(() => setIndice((i) => (i + 1) % total), INTERVALO_MS);
      }
    };
    programar();
    movimiento.addEventListener('change', programar);
    document.addEventListener('visibilitychange', programar);
    return () => {
      window.clearInterval(reloj);
      movimiento.removeEventListener('change', programar);
      document.removeEventListener('visibilitychange', programar);
    };
  }, [total, cursorEncima, enfocado]);

  function avanzar(paso: number) {
    setIndice((i) => (i + paso + total) % total);
  }

  return (
    <div className="relative min-h-40 overflow-hidden sm:min-h-52">
      {diapositivas.map((foto, i) => (
        <img
          key={foto.slug}
          src={foto.imagen}
          alt={foto.nombre}
          aria-hidden={i !== actual}
          fetchPriority={i === 0 ? 'high' : 'low'}
          className={`absolute inset-0 size-full object-cover object-center transition-opacity duration-700 motion-reduce:transition-none ${i === actual ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#050e26] via-transparent to-transparent md:bg-linear-to-r" />
      <Link
        href={`/productos/${diapositivas[actual].slug}`}
        aria-label={`Ver detalle de ${diapositivas[actual].nombre}`}
        aria-keyshortcuts={total > 1 ? 'ArrowLeft ArrowRight' : undefined}
        draggable={false}
        className="absolute inset-0 cursor-pointer touch-pan-y focus-visible:-outline-offset-4"
        onPointerEnter={(e) => { if (e.pointerType !== 'touch') setCursorEncima(true); }}
        onPointerLeave={() => setCursorEncima(false)}
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
        onClick={(e) => {
          if (deslizado.current && e.detail !== 0) e.preventDefault();
          deslizado.current = false;
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            avanzar(e.key === 'ArrowRight' ? 1 : -1);
          }
        }}
        onPointerDown={(e) => {
          inicioX.current = e.clientX;
          deslizado.current = false;
        }}
        onPointerCancel={() => { inicioX.current = null; }}
        onPointerUp={(e) => {
          if (inicioX.current === null) return;
          const distancia = e.clientX - inicioX.current;
          inicioX.current = null;
          if (Math.abs(distancia) > 40) {
            deslizado.current = true;
            avanzar(distancia < 0 ? 1 : -1);
          }
        }}
      />
    </div>
  );
}
