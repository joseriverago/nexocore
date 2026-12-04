import { Cliente } from '../entity/cliente.entity';
import { Rol, TipoVendedor } from '../entity/enums';
import { Vendedor } from '../entity/vendedor.entity';

export const ICUENTAS = Symbol('ICuentas');

/** Datos del usuario que viajan en el JWT y que los guards dejan en la solicitud. */
export interface UsuarioAutenticado {
  id: string;
  correo: string;
  rol: Rol;
  nombre: string;
}

export interface Sesion {
  token: string;
  usuario: UsuarioAutenticado;
}

export interface DatosCliente {
  nombres: string;
  documento: string;
  telefono: string;
  correo: string;
  clave: string;
}

export interface DatosVendedor {
  tipo: TipoVendedor;
  razonSocial: string;
  ruc: string;
  telefono: string;
  correo: string;
  clave: string;
}

/** Interfaz provista por el subsistema Cuentas. */
export interface ICuentas {
  iniciarSesion(correo: string, clave: string): Promise<Sesion>;
  validarToken(token: string): Promise<UsuarioAutenticado>;
  registrarCliente(datos: DatosCliente): Promise<Cliente>;
  obtenerCliente(id: string): Promise<Cliente>;
  solicitarCuentaVendedor(datos: DatosVendedor): Promise<Vendedor>;
  listarSolicitudes(): Promise<Vendedor[]>;
  aprobarVendedor(id: string): Promise<Vendedor>;
  rechazarVendedor(id: string): Promise<Vendedor>;
  obtenerVendedor(id: string): Promise<Vendedor | null>;
}

/**
 * Vendedor al que se atribuye una operación: el id del vendedor o null para la
 * tienda NexoCore (sus productos y despachos los gestiona el administrador).
 */
export function vendedorDe(usuario: UsuarioAutenticado): string | null {
  return usuario.rol === Rol.VENDEDOR ? usuario.id : null;
}

export const NOMBRE_TIENDA = 'NexoCore';
