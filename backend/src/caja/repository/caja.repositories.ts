import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { Transaccion } from '../../comun/transaccion';
import { Comprobante } from '../entity/comprobante.entity';
import { Cupon } from '../entity/cupon.entity';
import { Pago } from '../entity/pago.entity';

export const IPAGO_REPOSITORY = Symbol('IPagoRepository');
export const ICOMPROBANTE_REPOSITORY = Symbol('IComprobanteRepository');
export const ICUPON_REPOSITORY = Symbol('ICuponRepository');

export interface IPagoRepository {
  guardar<T extends Pago>(pago: T): Promise<T>;
  porPedido(pedidoId: string): Promise<Pago | null>;
  porPedidos(pedidoIds: string[]): Promise<Pago[]>;
}

export interface IComprobanteRepository {
  guardar<T extends Comprobante>(comprobante: T): Promise<T>;
  porPedido(pedidoId: string): Promise<Comprobante | null>;
  /** Siguiente número correlativo de la serie; debe llamarse dentro de una transacción. */
  siguienteNumero(serie: string): Promise<number>;
}

export interface ICuponRepository {
  porCodigo(codigo: string): Promise<Cupon | null>;
}

@Injectable()
export class PagoRepository implements IPagoRepository {
  constructor(private readonly transaccion: Transaccion) {}

  guardar<T extends Pago>(pago: T): Promise<T> {
    return this.transaccion.manager().save(pago);
  }

  porPedido(pedidoId: string): Promise<Pago | null> {
    return this.transaccion.manager().getRepository(Pago).findOne({ where: { pedidoId } });
  }

  porPedidos(pedidoIds: string[]): Promise<Pago[]> {
    if (pedidoIds.length === 0) return Promise.resolve([]);
    return this.transaccion.manager().getRepository(Pago).find({ where: { pedidoId: In(pedidoIds) } });
  }
}

@Injectable()
export class ComprobanteRepository implements IComprobanteRepository {
  constructor(private readonly transaccion: Transaccion) {}

  guardar<T extends Comprobante>(comprobante: T): Promise<T> {
    return this.transaccion.manager().save(comprobante);
  }

  porPedido(pedidoId: string): Promise<Comprobante | null> {
    return this.transaccion.manager().getRepository(Comprobante).findOne({ where: { pedidoId } });
  }

  async siguienteNumero(serie: string): Promise<number> {
    const manager = this.transaccion.manager();
    // El bloqueo consultivo evita que dos confirmaciones simultáneas tomen el mismo número.
    await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [serie]);
    const fila = await manager
      .getRepository(Comprobante)
      .createQueryBuilder('c')
      .select('COALESCE(MAX(c.numero), 0)', 'maximo')
      .where('c.serie = :serie', { serie })
      .getRawOne<{ maximo: string }>();
    return Number(fila?.maximo ?? 0) + 1;
  }
}

@Injectable()
export class CuponRepository implements ICuponRepository {
  constructor(private readonly transaccion: Transaccion) {}

  porCodigo(codigo: string): Promise<Cupon | null> {
    return this.transaccion
      .manager()
      .getRepository(Cupon)
      .findOne({ where: { codigo: codigo.trim().toUpperCase() } });
  }
}
