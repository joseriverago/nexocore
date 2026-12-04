import { BotonEnlace } from '@/components/Button';
import { IconoBuscar } from '@/components/iconos';

/** «Producto no encontrado» con enlace al catálogo (HU-05 CA2). */
export default function ProductoNoEncontrado() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-marca-50 text-marca-600">
        <IconoBuscar className="size-7" />
      </div>
      <h1 className="font-titulo text-2xl font-bold text-tinta">Producto no encontrado</h1>
      <p className="mt-2 text-sm text-tinta-tenue">La dirección no corresponde a ningún producto de NexoCore. Puede que se haya retirado del catálogo.</p>
      <BotonEnlace href="/productos" className="mt-6">
        Ir al catálogo
      </BotonEnlace>
    </div>
  );
}
