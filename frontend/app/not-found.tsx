import type { Metadata } from 'next';
import { BotonEnlace } from '@/components/Button';

export const metadata: Metadata = { title: 'Página no encontrada' };

export default function NoEncontrada() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <p className="font-titulo text-5xl font-bold text-marca-600">404</p>
      <h1 className="mt-3 font-titulo text-xl font-bold text-tinta">No encontramos esta página</h1>
      <p className="mt-2 text-sm text-tinta-tenue">Puede que la dirección esté mal escrita o que la página ya no exista.</p>
      <div className="mt-6 flex gap-2">
        <BotonEnlace href="/">Ir al inicio</BotonEnlace>
        <BotonEnlace href="/productos" variante="secundario">
          Ver catálogo
        </BotonEnlace>
      </div>
    </div>
  );
}
