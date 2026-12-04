import { Injectable } from '@nestjs/common';
import { Transaccion } from '../../comun/transaccion';
import { Despacho } from '../entity/despacho.entity';

export const IDESPACHO_REPOSITORY = Symbol('IDespachoRepository');

export interface IDespachoRepository {
  guardar(despacho: Despacho): Promise<Despacho>;
  porId(id: string): Promise<Despacho | null>;
  /** vendedorId undefined: todos los despachos; null: los de la tienda. */
  porVendedor(vendedorId?: string | null): Promise<Despacho[]>;
  porPedido(numero: string, correo: string): Promise<Despacho[]>;
  porSubPedidos(ids: string[]): Promise<Despacho[]>;
}

@Injectable()
export class DespachoRepository implements IDespachoRepository {
  constructor(private readonly transaccion: Transaccion) {}

  private repositorio() {
    return this.transaccion.manager().getRepository(Despacho);
  }

  guardar(despacho: Despacho): Promise<Despacho> {
    return this.repositorio().save(despacho);
  }

  porId(id: string): Promise<Despacho | null> {
    return this.repositorio().findOne({ where: { id } });
  }

  porVendedor(vendedorId?: string | null): Promise<Despacho[]> {
    const consulta = this.repositorio().createQueryBuilder('d').orderBy('d.actualizadoEn', 'DESC');
    if (vendedorId === null) {
      consulta.where('d.vendedorId IS NULL');
    } else if (vendedorId !== undefined) {
      consulta.where('d.vendedorId = :vendedorId', { vendedorId });
    }
    return consulta.getMany();
  }

  porPedido(numero: string, correo: string): Promise<Despacho[]> {
    return this.repositorio()
      .createQueryBuilder('d')
      .where('UPPER(d.numeroPedido) = UPPER(:numero)', { numero: numero.trim() })
      .andWhere('LOWER(d.correoCliente) = LOWER(:correo)', { correo: correo.trim() })
      .orderBy('d.vendedorId', 'ASC', 'NULLS FIRST')
      .getMany();
  }

  porSubPedidos(ids: string[]): Promise<Despacho[]> {
    if (ids.length === 0) return Promise.resolve([]);
    return this.repositorio().createQueryBuilder('d').where('d.subPedidoId IN (:...ids)', { ids }).getMany();
  }
}
