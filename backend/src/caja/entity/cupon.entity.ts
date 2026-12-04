import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cupon')
export class Cupon {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  codigo: string;

  /** Porcentaje de descuento sobre el subtotal (1 a 90). */
  @Column({ type: 'int' })
  porcentaje: number;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @Column({ name: 'vence_en', type: 'timestamptz', nullable: true })
  venceEn: Date | null;

  esValido(fecha: Date): boolean {
    return this.activo && (!this.venceEn || this.venceEn.getTime() >= fecha.getTime());
  }

  /** Descuento en céntimos sobre un subtotal en céntimos. */
  calcularDescuento(subtotalCentimos: number): number {
    return Math.round((subtotalCentimos * this.porcentaje) / 100);
  }
}
