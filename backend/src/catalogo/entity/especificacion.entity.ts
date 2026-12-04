import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Producto } from './producto.entity';

@Entity('especificacion')
export class Especificacion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 80 })
  nombre: string;

  @Column({ type: 'varchar', length: 200 })
  valor: string;

  @ManyToOne(() => Producto, (producto) => producto.especificaciones, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;
}
