import { ChildEntity, Column } from 'typeorm';
import { Rol } from './enums';
import { Usuario } from './usuario.entity';

@ChildEntity(Rol.CLIENTE)
export class Cliente extends Usuario {
  @Column({ type: 'varchar', length: 120, nullable: true })
  nombres: string;

  /** DNI (8 dígitos) o RUC (11 dígitos). */
  @Column({ type: 'varchar', length: 11, nullable: true })
  documento: string;

  rol(): Rol {
    return Rol.CLIENTE;
  }

  puedeIngresar(): boolean {
    return true;
  }

  nombreVisible(): string {
    return this.nombres;
  }
}
