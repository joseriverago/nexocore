import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ConflictoError } from '../../comun/errores';
import { decimal } from '../../comun/utilidades';
import { MedioPago } from '../../caja/entity/enums';

export enum EstadoPedido {
  PENDIENTE_PAGO = 'PENDIENTE_PAGO',
  CONFIRMADO = 'CONFIRMADO',
  CANCELADO = 'CANCELADO',
}

/** Objeto de valor: datos de contacto del comprador. */
export class DatosCliente {
  @Column({ name: 'cliente_nombres', type: 'varchar', length: 120 })
  nombres: string;

  /** DNI (8 dígitos) para boleta o RUC (11 dígitos) para factura. */
  @Column({ name: 'cliente_documento', type: 'varchar', length: 11 })
  documento: string;

  @Column({ name: 'cliente_correo', type: 'varchar', length: 120 })
  correo: string;

  @Column({ name: 'cliente_telefono', type: 'varchar', length: 15 })
  telefono: string;
}

/** Objeto de valor: lugar de entrega. */
export class DireccionEntrega {
  @Column({ name: 'entrega_direccion', type: 'varchar', length: 200 })
  direccion: string;

  @Column({ name: 'entrega_distrito', type: 'varchar', length: 80 })
  distrito: string;

  @Column({ name: 'entrega_referencia', type: 'varchar', length: 200, nullable: true })
  referencia: string | null;
}

export interface TotalesPedido {
  subtotal: number;
  descuento: number;
  igv: number;
  total: number;
}

@Entity('pedido')
export class Pedido {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Número de orden aleatorio (no correlativo), por ejemplo NC-7K3F9QX2. */
  @Column({ type: 'varchar', length: 20, unique: true })
  numero: string;

  /** Cliente con cuenta; null cuando compra como invitado. */
  @Column({ name: 'cliente_id', type: 'uuid', nullable: true })
  clienteId: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  fecha: Date;

  @Column({ type: 'varchar', length: 20, default: EstadoPedido.PENDIENTE_PAGO })
  estado: EstadoPedido;

  @Column({ name: 'medio_pago', type: 'varchar', length: 20 })
  medioPago: MedioPago;

  @Column({ name: 'codigo_cupon', type: 'varchar', length: 30, nullable: true })
  codigoCupon: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  subtotal: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  descuento: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  igv: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  total: number;

  @Column(() => DatosCliente, { prefix: false })
  datosCliente: DatosCliente;

  @Column(() => DireccionEntrega, { prefix: false })
  direccionEntrega: DireccionEntrega;

  @OneToMany(() => SubPedido, (sub) => sub.pedido, { cascade: true })
  subPedidos: SubPedido[];

  agregarSubPedido(sub: SubPedido): void {
    this.subPedidos = [...(this.subPedidos ?? []), sub];
  }

  asignarTotales(totales: TotalesPedido): void {
    this.subtotal = totales.subtotal;
    this.descuento = totales.descuento;
    this.igv = totales.igv;
    this.total = totales.total;
  }

  operacionGravada(): number {
    return Math.round((this.total - this.igv) * 100) / 100;
  }

  confirmar(): void {
    if (this.estado === EstadoPedido.CANCELADO) {
      throw new ConflictoError('El pedido fue cancelado');
    }
    this.estado = EstadoPedido.CONFIRMADO;
  }

  cancelar(): void {
    if (this.estado === EstadoPedido.CONFIRMADO) {
      throw new ConflictoError('El pedido ya fue confirmado');
    }
    this.estado = EstadoPedido.CANCELADO;
  }

  items(): ItemPedido[] {
    return (this.subPedidos ?? []).flatMap((s) => s.items ?? []);
  }
}

/** Parte del pedido que entrega un mismo vendedor. */
@Entity('sub_pedido')
export class SubPedido {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Vendedor; null para los productos de la tienda NexoCore. */
  @Column({ name: 'vendedor_id', type: 'uuid', nullable: true })
  vendedorId: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  subtotal: number;

  @ManyToOne(() => Pedido, (pedido) => pedido.subPedidos, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

  @OneToMany(() => ItemPedido, (item) => item.subPedido, { cascade: true })
  items: ItemPedido[];

  agregarItem(item: ItemPedido): void {
    this.items = [...(this.items ?? []), item];
    this.subtotal = this.calcularSubtotal();
  }

  calcularSubtotal(): number {
    const centimos = (this.items ?? []).reduce((suma, i) => suma + Math.round(i.precioUnitario * 100) * i.cantidad, 0);
    return centimos / 100;
  }
}

@Entity('item_pedido')
export class ItemPedido {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'producto_id', type: 'uuid' })
  productoId: string;

  @Column({ name: 'nombre_producto', type: 'varchar', length: 120 })
  nombreProducto: string;

  @Column({ name: 'precio_unitario', type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  precioUnitario: number;

  @Column({ type: 'int' })
  cantidad: number;

  @ManyToOne(() => SubPedido, (sub) => sub.items, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'sub_pedido_id' })
  subPedido: SubPedido;

  importe(): number {
    return (Math.round(this.precioUnitario * 100) * this.cantidad) / 100;
  }
}
