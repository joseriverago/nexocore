import { NextResponse, type NextRequest } from 'next/server';
import { NOMBRE_COOKIE, opcionesCookie } from '@/lib/sesion';

/**
 * La API respondió 401 porque el JWT venció (2 horas, sin token de refresco):
 * se borra la cookie y se dirige a /ingresar.
 */
export function GET(solicitud: NextRequest) {
  const destino = new URL('/ingresar?vencida=1', solicitud.url);
  const salida = NextResponse.redirect(destino, 303);
  salida.cookies.set(NOMBRE_COOKIE, '', { ...opcionesCookie(), maxAge: 0 });
  return salida;
}
