import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Rol } from '../entity/enums';
import { ICUENTAS, ICuentas, UsuarioAutenticado } from '../service/cuentas.interface';
import { ROLES, SESION_OPCIONAL } from './decoradores';

/**
 * Valida el JWT con ICuentas.validarToken() y comprueba el rol.
 * Responde 401 si el token falta, es inválido o venció, y 403 si el rol no está permitido.
 * La propiedad del recurso no se revisa aquí: la comprueba cada servicio.
 */
@Injectable()
export class SesionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(ICUENTAS) private readonly cuentas: ICuentas,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const solicitud = contexto.switchToHttp().getRequest<Request & { usuario?: UsuarioAutenticado }>();
    const objetivos = [contexto.getHandler(), contexto.getClass()];
    const opcional = this.reflector.getAllAndOverride<boolean>(SESION_OPCIONAL, objetivos) ?? false;
    const roles = this.reflector.getAllAndOverride<Rol[]>(ROLES, objetivos) ?? [];

    const token = this.extraerToken(solicitud);
    if (!token) {
      if (opcional) return true;
      throw new UnauthorizedException('Inicia sesión para continuar');
    }

    try {
      solicitud.usuario = await this.cuentas.validarToken(token);
    } catch {
      if (opcional) return true;
      throw new UnauthorizedException('Tu sesión venció o no es válida. Vuelve a iniciar sesión.');
    }

    if (roles.length > 0 && !roles.includes(solicitud.usuario.rol)) {
      throw new ForbiddenException('Tu cuenta no tiene permiso para esta operación');
    }
    return true;
  }

  private extraerToken(solicitud: Request): string | null {
    const [tipo, token] = (solicitud.headers.authorization ?? '').split(' ');
    return tipo === 'Bearer' && token ? token : null;
  }
}
