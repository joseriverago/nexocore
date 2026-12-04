import { BotonEnlace } from '@/components/Button';

export default function PedidoNoEncontrado() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <h1 className="font-titulo text-2xl font-bold text-tinta">Pedido no encontrado</h1>
      <p className="mt-2 text-sm text-tinta-tenue">Revisa el número de orden. Lo encuentras en la confirmación de tu compra.</p>
      <div className="mt-6 flex gap-2">
        <BotonEnlace href="/seguimiento">Seguir un pedido</BotonEnlace>
        <BotonEnlace href="/productos" variante="secundario">
          Ir al catálogo
        </BotonEnlace>
      </div>
    </div>
  );
}
