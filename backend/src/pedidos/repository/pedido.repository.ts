import { Injectable } from '@nestjs/common';
import { Transaccion } from '../../comun/transaccion';
import { Pedido, SubPedido } from '../entity/pedido.entity';

export const IPEDIDO_REPOSITORY = Symbol('IPedidoRepository');
export const ISUBPEDIDO_REPOSITORY = Symbol('ISubPedidoRepository');

export interface IPedidoRepository {
  guardar(pedido: Pedido): Promise<Pedido>;
  porId(id: string): Promise<Pedido | null>;
  /** Bloquea la fila del pedido (FOR UPDATE) hasta que termine la transacción. */
  porIdBloqueado(id: string): Promise<Pedido | null>;
  porNumero(numero: string): Promise<Pedido | null>;
  porCliente(clienteId: string): Promise<Pedido[]>;
  todos(): Promise<Pedido[]>;
  existeNumero(numero: string): Promise<boolean>;
}

export interface ISubPedidoRepository {
  porVendedor(vendedorId: string): Promise<SubPedido[]>;
}

const RELACIONES = { subPedidos: { items: true } } as const;
const ORDEN = { subPedidos: { vendedorId: 'ASC' as const, items: { nombreProducto: 'ASC' as const } } };

@Injectable()
export class PedidoRepository implements IPedidoRepository {
  constructor(private readonly transaccion: Transaccion) {}

  private repositorio() {
    return this.transaccion.manager().getRepository(Pedido);
  }

  guardar(pedido: Pedido): Promise<Pedido> {
    return this.repositorio().save(pedido);
  }

  porId(id: string): Promise<Pedido | null> {
    return this.repositorio().findOne({ where: { id }, relations: RELACIONES, order: ORDEN });
  }

  async porIdBloqueado(id: string): Promise<Pedido | null> {
    // FOR UPDATE no admite LEFT JOIN: primero se bloquea la fila y luego se cargan las relaciones.
    const bloqueado = await this.repositorio()
      .createQueryBuilder('p')
      .setLock('pessimistic_write')
      .where('p.id = :id', { id })
      .getOne();
    return bloqueado ? this.porId(id) : null;
  }

  porNumero(numero: string): Promise<Pedido | null> {
    return this.repositorio().findOne({
      where: { numero: numero.trim().toUpperCase() },
      relations: RELACIONES,
      order: ORDEN,
    });
  }

  porCliente(clienteId: string): Promise<Pedido[]> {
    return this.repositorio().find({ where: { clienteId }, relations: RELACIONES, order: { fecha: 'DESC' } });
  }

  todos(): Promise<Pedido[]> {
    return this.repositorio().find({ relations: RELACIONES, order: { fecha: 'DESC' } });
  }

  async existeNumero(numero: string): Promise<boolean> {
    return (await this.repositorio().count({ where: { numero } })) > 0;
  }
}

@Injectable()
export class SubPedidoRepository implements ISubPedidoRepository {
  constructor(private readonly transaccion: Transaccion) {}

  porVendedor(vendedorId: string): Promise<SubPedido[]> {
    return this.transaccion
      .manager()
      .getRepository(SubPedido)
      .find({
        where: { vendedorId },
        relations: { pedido: true, items: true },
        order: { pedido: { fecha: 'DESC' } },
      });
  }
}
