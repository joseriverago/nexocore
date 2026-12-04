import { ChildEntity, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, TableInheritance, Unique } from 'typeorm';
import { decimal } from '../../comun/utilidades';

/** Comprobante simulado: boleta si el cliente ingresó un DNI y factura si ingresó un RUC. */
@Entity('comprobante')
@Unique('uq_comprobante_serie_numero', ['serie', 'numero'])
@TableInheritance({ column: { type: 'varchar', name: 'tipo', length: 10 } })
export abstract class Comprobante {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'pedido_id', type: 'uuid', unique: true })
  pedidoId: string;

  @Column({ type: 'varchar', length: 4 })
  serie: string;

  @Column({ type: 'int' })
  numero: number;

  @CreateDateColumn({ name: 'fecha_emision', type: 'timestamptz' })
  fechaEmision: Date;

  @Column({ name: 'operacion_gravada', type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  operacionGravada: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  igv: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  total: number;

  /** Serie y número con ceros a la izquierda: B001-00000012. */
  numeroCompleto(): string {
    return `${this.serie}-${String(this.numero).padStart(8, '0')}`;
  }

  abstract titulo(): string;
  abstract datosCliente(): { documento: string; nombre: string };
}

@ChildEntity('BOLETA')
export class Boleta extends Comprobante {
  static readonly SERIE = 'B001';

  @Column({ type: 'varchar', length: 8, nullable: true })
  dni: string;

  @Column({ name: 'nombre_cliente', type: 'varchar', length: 120, nullable: true })
  nombreCliente: string;

  titulo(): string {
    return 'Boleta de venta electrónica';
  }

  datosCliente() {
    return { documento: `DNI ${this.dni}`, nombre: this.nombreCliente };
  }
}

@ChildEntity('FACTURA')
export class Factura extends Comprobante {
  static readonly SERIE = 'F001';

  @Column({ type: 'varchar', length: 11, nullable: true })
  ruc: string;

  @Column({ name: 'razon_social', type: 'varchar', length: 150, nullable: true })
  razonSocial: string;

  titulo(): string {
    return 'Factura electrónica';
  }

  datosCliente() {
    return { documento: `RUC ${this.ruc}`, nombre: this.razonSocial };
  }
}
