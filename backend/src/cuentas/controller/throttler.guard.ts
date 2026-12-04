import { timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ThrottlerGuard as ThrottlerGuardBase, ThrottlerException } from '@nestjs/throttler';

export const ENCABEZADO_IP_CLIENTE = 'x-nexocore-ip-cliente';
export const ENCABEZADO_SECRETO = 'x-nexocore-proxy-secreto';

function iguales(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/**
 * Limita el inicio de sesión a 5 intentos por minuto por IP del cliente.
 * El inicio de sesión llega desde el servidor de Next.js (SesionRoute), así que
 * la IP de la conexión es la de Vercel. SesionRoute envía la IP del navegador en
 * un encabezado propio junto con un secreto compartido (PROXY_SECRETO); solo si
 * el secreto coincide se usa esa IP. X-Forwarded-For no se usa porque cualquiera
 * que llame a la API directamente podría falsificarlo.
 */
@Injectable()
export class ThrottlerGuard extends ThrottlerGuardBase {
  protected async getTracker(solicitud: Record<string, any>): Promise<string> {
    const secreto = process.env.PROXY_SECRETO;
    const enviado = solicitud.headers?.[ENCABEZADO_SECRETO];
    const ip = solicitud.headers?.[ENCABEZADO_IP_CLIENTE];
    if (secreto && typeof enviado === 'string' && typeof ip === 'string' && ip.length <= 64 && iguales(enviado, secreto)) {
      return `cliente:${ip}`;
    }
    return `conexion:${solicitud.ip ?? 'desconocida'}`;
  }

  protected async throwThrottlingException(): Promise<void> {
    throw new ThrottlerException('Demasiados intentos de inicio de sesión. Espera un minuto y vuelve a intentarlo.');
  }
}
