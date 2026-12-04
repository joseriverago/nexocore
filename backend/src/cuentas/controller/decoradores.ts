import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Rol } from '../entity/enums';
import { UsuarioAutenticado } from '../service/cuentas.interface';

export const ROLES = 'roles';
export const SESION_OPCIONAL = 'sesionOpcional';

/** Roles que pueden usar la operación. SesionGuard responde 403 a los demás. */
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES, roles);

/** La operación admite visitantes; si hay sesión, se identifica al usuario. */
export const SesionOpcional = () => SetMetadata(SESION_OPCIONAL, true);

/** Usuario que SesionGuard dejó en la solicitud. */
export const UsuarioActual = createParamDecorator(
  (_dato: unknown, contexto: ExecutionContext): UsuarioAutenticado | undefined =>
    contexto.switchToHttp().getRequest().usuario,
);
