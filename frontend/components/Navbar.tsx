import { obtenerSesion } from '@/lib/sesion';
import { NavbarCliente } from './NavbarCliente';

/** Barra de navegación: lee la sesión en el servidor y delega el menú móvil y el contador del carrito al navegador. */
export async function Navbar() {
  const usuario = await obtenerSesion();
  return <NavbarCliente usuario={usuario} />;
}
