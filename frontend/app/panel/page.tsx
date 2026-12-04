import { redirect } from 'next/navigation';
import { exigirRol } from '@/lib/sesion';

export const dynamic = 'force-dynamic';

/** Cada rol entra a su sección principal (HU-19 CA1). */
export default async function InicioPanel() {
  const usuario = await exigirRol(['ADMINISTRADOR', 'VENDEDOR'], '/panel');
  redirect(usuario.rol === 'ADMINISTRADOR' ? '/panel/pedidos' : '/panel/productos');
}
