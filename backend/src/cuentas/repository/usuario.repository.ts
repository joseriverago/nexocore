import { Injectable } from '@nestjs/common';
import { Transaccion } from '../../comun/transaccion';
import { EstadoVendedor } from '../entity/enums';
import { Usuario } from '../entity/usuario.entity';
import { Vendedor } from '../entity/vendedor.entity';

export const IUSUARIO_REPOSITORY = Symbol('IUsuarioRepository');

export interface IUsuarioRepository {
  porCorreo(correo: string): Promise<Usuario | null>;
  porId(id: string): Promise<Usuario | null>;
  vendedoresPendientes(): Promise<Vendedor[]>;
  guardar<T extends Usuario>(usuario: T): Promise<T>;
}

@Injectable()
export class UsuarioRepository implements IUsuarioRepository {
  constructor(private readonly transaccion: Transaccion) {}

  private repositorio() {
    return this.transaccion.manager().getRepository(Usuario);
  }

  porCorreo(correo: string): Promise<Usuario | null> {
    return this.repositorio().findOne({ where: { correo: correo.trim().toLowerCase() } });
  }

  porId(id: string): Promise<Usuario | null> {
    return this.repositorio().findOne({ where: { id } });
  }

  vendedoresPendientes(): Promise<Vendedor[]> {
    return this.transaccion
      .manager()
      .getRepository(Vendedor)
      .find({ where: { estado: EstadoVendedor.PENDIENTE }, order: { creadoEn: 'ASC' } });
  }

  guardar<T extends Usuario>(usuario: T): Promise<T> {
    return this.transaccion.manager().save(usuario);
  }
}
