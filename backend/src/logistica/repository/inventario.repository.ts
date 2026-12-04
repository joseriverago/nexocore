import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { Transaccion } from '../../comun/transaccion';
import { Inventario } from '../entity/inventario.entity';

export const IINVENTARIO_REPOSITORY = Symbol('IInventarioRepository');

export interface IInventarioRepository {
  porProductos(ids: string[], bloquear?: boolean): Promise<Inventario[]>;
  todos(): Promise<Inventario[]>;
  guardar(inventario: Inventario): Promise<Inventario>;
}

@Injectable()
export class InventarioRepository implements IInventarioRepository {
  constructor(private readonly transaccion: Transaccion) {}

  private repositorio() {
    return this.transaccion.manager().getRepository(Inventario);
  }

  /** Con bloquear=true usa SELECT … FOR UPDATE para descontar dentro de una transacción. */
  porProductos(ids: string[], bloquear = false): Promise<Inventario[]> {
    if (ids.length === 0) return Promise.resolve([]);
    return this.repositorio().find({
      where: { productoId: In(ids) },
      order: { productoId: 'ASC' },
      ...(bloquear ? { lock: { mode: 'pessimistic_write' as const } } : {}),
    });
  }

  todos(): Promise<Inventario[]> {
    return this.repositorio().find({ order: { stock: 'ASC' } });
  }

  guardar(inventario: Inventario): Promise<Inventario> {
    return this.repositorio().save(inventario);
  }
}
