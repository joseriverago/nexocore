import 'server-only';
import { redirect } from 'next/navigation';
import { obtenerToken } from './sesion';

/**
 * ApiClient: única puerta hacia la API de NestJS. Solo corre en el servidor de Next.js
 * (Server Components, Server Actions y Route Handlers) y adjunta el JWT de la cookie.
 * Ninguna página llama a la API desde el navegador.
 */

export const API_URL = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

export interface CuerpoError {
  statusCode?: number;
  message?: string | string[];
  errores?: Record<string, string>;
  [clave: string]: unknown;
}

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    readonly datos: CuerpoError,
  ) {
    super(Array.isArray(datos.message) ? datos.message.join('. ') : (datos.message ?? `La API respondió ${estado}`));
    this.name = 'ErrorApi';
  }

  get errores(): Record<string, string> {
    return this.datos.errores ?? {};
  }
}

interface Opciones {
  cuerpo?: unknown;
  /** false para no adjuntar el JWT (por ejemplo, en el inicio de sesión). */
  conSesion?: boolean;
  cabeceras?: Record<string, string>;
}

async function solicitar<T>(metodo: string, ruta: string, opciones: Opciones = {}): Promise<T> {
  const { cuerpo, conSesion = true, cabeceras = {} } = opciones;
  const token = conSesion ? await obtenerToken() : undefined;

  let respuesta: Response;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers: {
        accept: 'application/json',
        ...(cuerpo !== undefined ? { 'content-type': 'application/json' } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...cabeceras,
      },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      // Datos siempre vigentes: precios, stock y pedidos nunca se sirven desde una caché compartida.
      cache: 'no-store',
    });
  } catch {
    throw new ErrorApi(503, {
      message: 'No pudimos conectar con la tienda. Espera unos segundos y vuelve a intentarlo.',
    });
  }

  // Un solo JWT de 2 horas, sin token de refresco: si venció, se vuelve a iniciar sesión.
  if (respuesta.status === 401 && token) {
    redirect('/api/sesion/vencida');
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  const texto = await respuesta.text();
  let datos: unknown = null;
  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    datos = { message: texto };
  }

  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, (datos as CuerpoError) ?? {});
  }
  return datos as T;
}

export const api = {
  get: <T>(ruta: string, opciones?: Opciones) => solicitar<T>('GET', ruta, opciones),
  post: <T>(ruta: string, cuerpo?: unknown, opciones?: Opciones) => solicitar<T>('POST', ruta, { ...opciones, cuerpo }),
  patch: <T>(ruta: string, cuerpo?: unknown, opciones?: Opciones) => solicitar<T>('PATCH', ruta, { ...opciones, cuerpo }),
  delete: <T>(ruta: string, opciones?: Opciones) => solicitar<T>('DELETE', ruta, opciones),
};

/** Arma la query string omitiendo los valores vacíos. */
export function consulta(parametros: Record<string, string | undefined | null>): string {
  const busqueda = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor) busqueda.set(clave, valor);
  }
  const texto = busqueda.toString();
  return texto ? `?${texto}` : '';
}
