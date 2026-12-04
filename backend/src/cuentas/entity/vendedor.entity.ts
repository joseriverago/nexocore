import { ChildEntity, Column } from 'typeorm';
import { ConflictoError } from '../../comun/errores';
import { EstadoVendedor, Rol, TipoVendedor } from './enums';
import { Usuario } from './usuario.entity';

@ChildEntity(Rol.VENDEDOR)
export class Vendedor extends Usuario {
  @Column({ name: 'razon_social', type: 'varchar', length: 150, nullable: true })
  razonSocial: string;

  @Column({ type: 'varchar', length: 11, nullable: true })
  ruc: string;

  @Column({ name: 'tipo_vendedor', type: 'varchar', length: 20, nullable: true })
  tipo: TipoVendedor;

  @Column({ name: 'estado_vendedor', type: 'varchar', length: 20, nullable: true })
  estado: EstadoVendedor;

  rol(): Rol {
    return Rol.VENDEDOR;
  }

  /** Solo un vendedor aprobado puede ingresar al panel. */
  puedeIngresar(): boolean {
    return this.estado === EstadoVendedor.APROBADO;
  }

  nombreVisible(): string {
    return this.razonSocial;
  }

  aprobar(): void {
    if (this.estado !== EstadoVendedor.PENDIENTE) {
      throw new ConflictoError('La solicitud ya fue atendida');
    }
    this.estado = EstadoVendedor.APROBADO;
  }

  rechazar(): void {
    if (this.estado !== EstadoVendedor.PENDIENTE) {
      throw new ConflictoError('La solicitud ya fue atendida');
    }
    this.estado = EstadoVendedor.RECHAZADO;
  }

  /** Documentos que el administrador revisa según el tipo de vendedor. */
  documentosRequeridos(): string[] {
    const base = ['RUC activo y habido', 'Teléfono de contacto'];
    switch (this.tipo) {
      case TipoVendedor.MARCA_EXTERNA:
        return [...base, 'Carta de representación de la marca'];
      case TipoVendedor.EMPRENDEDOR:
        return [...base, 'DNI del titular'];
      default:
        return [...base, 'Ficha RUC de la empresa'];
    }
  }
}
