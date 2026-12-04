import { NextResponse, type NextRequest } from 'next/server';
import { API_URL } from '@/lib/api-client';
import { NOMBRE_COOKIE, opcionesCookie } from '@/lib/sesion';
import type { UsuarioSesion } from '@/lib/tipos';

/**
 * SesionRoute: recibe las credenciales del navegador y las reenvía a POST /sesiones.
 * Guarda el JWT en una cookie HttpOnly, Secure y SameSite=Strict; el navegador nunca lo lee.
 */
export async function POST(solicitud: NextRequest) {
  let correo = '';
  let clave = '';
  try {
    const cuerpo = (await solicitud.json()) as { correo?: unknown; clave?: unknown };
    correo = typeof cuerpo.correo === 'string' ? cuerpo.correo.trim() : '';
    clave = typeof cuerpo.clave === 'string' ? cuerpo.clave : '';
  } catch {
    return NextResponse.json({ mensaje: 'Solicitud no válida' }, { status: 400 });
  }
  if (!correo || !clave) {
    return NextResponse.json({ mensaje: 'Ingresa tu correo y tu contraseña' }, { status: 400 });
  }

  // La API ve la IP de Vercel; la IP real del cliente viaja en un encabezado propio,
  // firmado con un secreto compartido, para que el límite de 5 intentos sea por cliente.
  const cabeceras: Record<string, string> = { 'content-type': 'application/json', accept: 'application/json' };
  const ip = solicitud.headers.get('x-real-ip') ?? solicitud.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const secreto = process.env.PROXY_SECRETO;
  if (ip && secreto) {
    cabeceras['x-nexocore-ip-cliente'] = ip;
    cabeceras['x-nexocore-proxy-secreto'] = secreto;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}/sesiones`, {
      method: 'POST',
      headers: cabeceras,
      body: JSON.stringify({ correo, clave }),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json(
      { mensaje: 'No pudimos conectar con la tienda. Espera unos segundos y vuelve a intentarlo.' },
      { status: 503 },
    );
  }

  const datos = (await respuesta.json().catch(() => ({}))) as {
    token?: string;
    usuario?: UsuarioSesion;
    message?: string | string[];
    motivo?: string;
    errores?: Record<string, string>;
  };

  if (!respuesta.ok || !datos.token || !datos.usuario) {
    const mensaje = Array.isArray(datos.message) ? datos.message[0] : datos.message;
    return NextResponse.json(
      {
        mensaje: respuesta.status === 400 ? 'Revisa tu correo y tu contraseña' : (mensaje ?? 'No pudimos iniciar sesión'),
        motivo: datos.motivo,
        errores: datos.errores,
      },
      { status: respuesta.status === 200 ? 502 : respuesta.status },
    );
  }

  const salida = NextResponse.json({ usuario: datos.usuario });
  salida.cookies.set(NOMBRE_COOKIE, datos.token, opcionesCookie());
  return salida;
}

/** Cierra la sesión: avisa a la API y borra la cookie. */
export async function DELETE(solicitud: NextRequest) {
  const token = solicitud.cookies.get(NOMBRE_COOKIE)?.value;
  if (token) {
    await fetch(`${API_URL}/sesiones`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
      cache: 'no-store',
    }).catch(() => undefined);
  }
  const salida = new NextResponse(null, { status: 204 });
  salida.cookies.set(NOMBRE_COOKIE, '', { ...opcionesCookie(), maxAge: 0 });
  return salida;
}
