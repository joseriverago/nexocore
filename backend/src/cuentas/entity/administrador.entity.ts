import { ChildEntity } from 'typeorm';
import { Rol } from './enums';
import { Usuario } from './usuario.entity';

@ChildEntity(Rol.ADMINISTRADOR)
export class Administrador extends Usuario {
  rol(): Rol {
    return Rol.ADMINISTRADOR;
  }

  puedeIngresar(): boolean {
    return true;
  }

  nombreVisible(): string {
    return 'Administración NexoCore';
  }
}
