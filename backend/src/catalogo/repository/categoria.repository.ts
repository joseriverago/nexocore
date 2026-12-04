import { Injectable } from '@nestjs/common';
import { Transaccion } from '../../comun/transaccion';
import { Categoria } from '../entity/categoria.entity';

export const ICATEGORIA_REPOSITORY = Symbol('ICategoriaRepository');

export interface ICategoriaRepository {
  todas(): Promise<Categoria[]>;
  porId(id: string): Promise<Categoria | null>;
}

@Injectable()
export class CategoriaRepository implements ICategoriaRepository {
  constructor(private readonly transaccion: Transaccion) {}

  todas(): Promise<Categoria[]> {
    return this.transaccion.manager().getRepository(Categoria).find({ order: { nombre: 'ASC' } });
  }

  porId(id: string): Promise<Categoria | null> {
    return this.transaccion.manager().getRepository(Categoria).findOne({ where: { id } });
  }
}
