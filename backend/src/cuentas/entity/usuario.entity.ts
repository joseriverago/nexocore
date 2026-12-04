import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, TableInheritance } from 'typeorm';
import { Rol } from './enums';

/**
 * Usuario abstracto. Administrador, Cliente y Vendedor se guardan en la misma
 * tabla (herencia de tabla única); la columna rol_usuario indica la subclase.
 */
@Entity('usuario')
@TableInheritance({ column: { type: 'varchar', name: 'rol_usuario', length: 20 } })
export abstract class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  correo: string;

  @Column({ name: 'clave_cifrada', type: 'varchar', length: 100 })
  claveCifrada: string;

  /** Celular de contacto del cliente o del vendedor; el administrador no lo usa. */
  @Column({ type: 'varchar', length: 15, nullable: true })
  telefono: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  abstract rol(): Rol;

  /** Indica si la cuenta puede iniciar sesión. */
  abstract puedeIngresar(): boolean;

  /** Nombre que se muestra en la barra de navegación y en el panel. */
  abstract nombreVisible(): string;
}
