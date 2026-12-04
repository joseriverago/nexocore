import type { Metadata } from 'next';
import { EncabezadoPagina } from '@/components/ui';
import { FormularioSeguimiento } from './FormularioSeguimiento';

export const metadata: Metadata = {
  title: 'Seguir mi pedido',
  description: 'Consulta el estado de cada despacho de tu pedido con tu número de orden y tu correo.',
};

/** SeguimientoPage: estado de cada despacho con el número de orden y el correo (HU-16). */
export default function SeguimientoPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <EncabezadoPagina
        antetitulo="Seguimiento"
        titulo="Sigue tu pedido"
        descripcion="Ingresa el número de orden de tu confirmación y el correo con el que compraste."
      />
      <FormularioSeguimiento />
    </div>
  );
}
