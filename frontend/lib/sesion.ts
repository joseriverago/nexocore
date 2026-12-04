import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Rol, UsuarioSesion } from './tipos';

export const NOMBRE_COOKIE = 'nexocore_sesion';
const DURACION_SEGUNDOS = 2 * 60 * 60; // igual que el vencimiento del JWT

/** Cookie HttpOnly, Secure y SameSite=Strict: el navegador no puede leer el JWT. */
export function opcionesCookie() {
  return {
    httpOnly: true,
    // En producción siempre es Secure; en desarrollo local (http://localhost) no se puede.
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: DURACION_SEGUNDOS,
  };
}

interface CargaToken {
  sub: string;
  correo: string;
  rol: Rol;
  nombre: string;
  exp: number;
}

/**
 * Lee los datos del usuario desde el JWT de la cookie para decidir qué mostrar
 * (barra de navegación, panel). No reemplaza la verificación: la API valida la firma,
 * el vencimiento y el rol en cada solicitud.
 */
function leerToken(token: string): CargaToken | null {
  try {
    const [, carga] = token.split('.');
    const datos = JSON.parse(Buffer.from(carga, 'base64url').toString('utf8')) as CargaToken;
    if (!datos.sub || !datos.rol || typeof datos.exp !== 'number') return null;
    return datos;
  } catch {
    return null;
  }
}

export async function obtenerToken(): Promise<string | undefined> {
  return (await cookies()).get(NOMBRE_COOKIE)?.value;
}

export async function obtenerSesion(): Promise<UsuarioSesion | null> {
  const token = await obtenerToken();
  if (!token) return null;
  const datos = leerToken(token);
  if (!datos || datos.exp * 1000 <= Date.now()) return null;
  return { id: datos.sub, correo: datos.correo, rol: datos.rol, nombre: datos.nombre };
}

/** Solo en Server Actions y Route Handlers, donde Next.js permite escribir cookies. */
export async function guardarSesion(token: string): Promise<void> {
  (await cookies()).set(NOMBRE_COOKIE, token, opcionesCookie());
}

/** Exige una sesión con alguno de los roles; si no, dirige al inicio de sesión (HU-18 CA3, HU-19 CA3). */
export async function exigirRol(roles: Rol[], volverA: string): Promise<UsuarioSesion> {
  const sesion = await obtenerSesion();
  if (!sesion || !roles.includes(sesion.rol)) {
    const motivo = sesion ? '&rol=1' : '';
    redirect(`/ingresar?siguiente=${encodeURIComponent(volverA)}${motivo}`);
  }
  return sesion;
}

/** Destino después de iniciar sesión: la página pedida o, si no hay, la que corresponde al rol. */
export function destinoSegunRol(rol: Rol, siguiente?: string | null): string {
  const seguro = siguiente && siguiente.startsWith('/') && !siguiente.startsWith('//') ? siguiente : null;
  if (seguro) {
    const esPanel = seguro.startsWith('/panel');
    if (esPanel && rol !== 'CLIENTE') return seguro;
    if (!esPanel && seguro !== '/ingresar') return seguro;
  }
  return rol === 'CLIENTE' ? '/' : '/panel';
}
