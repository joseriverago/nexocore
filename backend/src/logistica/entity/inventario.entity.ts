import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ReglaNegocioError } from '../../comun/errores';

export const STOCK_MINIMO_POR_DEFECTO = 3;

/** Existencias de un producto. */
@Entity('inventario')
export class Inventario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'producto_id', type: 'uuid', unique: true })
  productoId: string;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'stock_minimo', type: 'int', default: STOCK_MINIMO_POR_DEFECTO })
  stockMinimo: number;

  hayDisponible(cantidad: number): boolean {
    return cantidad > 0 && cantidad <= this.stock;
  }

  descontar(cantidad: number): void {
    if (!this.hayDisponible(cantidad)) {
      throw new ReglaNegocioError('No hay stock suficiente para descontar');
    }
    this.stock -= cantidad;
  }

  establecer(cantidad: number): void {
    if (!Number.isInteger(cantidad) || cantidad < 0) {
      throw new ReglaNegocioError('El stock no puede ser negativo');
    }
    this.stock = cantidad;
  }

  /** Stock bajo: quedan tantas unidades como el mínimo o menos. */
  esStockBajo(): boolean {
    return this.stock <= this.stockMinimo;
  }
}
