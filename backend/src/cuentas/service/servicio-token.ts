import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Rol } from '../entity/enums';
import { Usuario } from '../entity/usuario.entity';
import { UsuarioAutenticado } from './cuentas.interface';

interface ContenidoToken {
  sub: string;
  correo: string;
  rol: Rol;
  nombre: string;
}

/** Firma y verifica los JWT de sesión, que vencen a las 2 horas. */
@Injectable()
export class ServicioToken {
  static readonly VIGENCIA = '2h';

  constructor(private readonly jwt: JwtService) {}

  firmar(usuario: Usuario): Promise<string> {
    const contenido: ContenidoToken = {
      sub: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol(),
      nombre: usuario.nombreVisible(),
    };
    return this.jwt.signAsync(contenido, { expiresIn: ServicioToken.VIGENCIA });
  }

  async verificar(token: string): Promise<UsuarioAutenticado> {
    const contenido = await this.jwt.verifyAsync<ContenidoToken>(token);
    return { id: contenido.sub, correo: contenido.correo, rol: contenido.rol, nombre: contenido.nombre };
  }
}
