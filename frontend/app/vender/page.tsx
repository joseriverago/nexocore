import type { Metadata } from 'next';
import { IconoCheck, IconoTienda } from '@/components/iconos';
import { FormularioVendedor } from './FormularioVendedor';

export const metadata: Metadata = {
  title: 'Vende con nosotros',
  description: 'Solicita tu cuenta de vendedor en NexoCore: pymes, emprendedores y marcas de tecnología.',
};

/** SolicitudVendedorPage: la solicitud queda pendiente hasta la aprobación (HU-23). */
export default function SolicitudVendedorPage() {
  return (
    <div className="mx-auto grid max-w-tienda gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
      <div>
        <p className="text-xs font-semibold tracking-wider text-marca-600 uppercase">Vendedores</p>
        <h1 className="mt-1 font-titulo text-3xl font-bold tracking-tight">Vende tu tecnología en NexoCore</h1>
        <p className="mt-3 text-tinta-suave">
          Publica tus productos junto a los de la tienda. Tus clientes compran en un solo pedido y tú despachas solo lo tuyo.
        </p>
        <ul className="mt-6 space-y-3 text-sm text-tinta-suave">
          {[
            'Envía tu solicitud con los datos de tu negocio y tu RUC.',
            'El equipo de NexoCore revisa tus documentos.',
            'Cuando te aprobemos, ingresa al panel para publicar tus productos y atender tus ventas.',
          ].map((paso) => (
            <li key={paso} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-voltio-300 text-marca-950">
                <IconoCheck className="size-3.5" />
              </span>
              {paso}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-borde bg-white p-4 text-sm text-tinta-suave">
          <IconoTienda className="size-6 text-marca-600" />
          Aceptamos pymes, emprendedores y marcas externas.
        </div>
      </div>
      <FormularioVendedor />
    </div>
  );
}
