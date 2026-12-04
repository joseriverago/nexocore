import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ConflictoError } from '../../comun/errores';

export enum EstadoDespacho {
  REGISTRADO = 'REGISTRADO',
  EN_PREPARACION = 'EN_PREPARACION',
  DESPACHADO = 'DESPACHADO',
  ENTREGADO = 'ENTREGADO',
}

const ORDEN: EstadoDespacho[] = [
  EstadoDespacho.REGISTRADO,
  EstadoDespacho.EN_PREPARACION,
  EstadoDespacho.DESPACHADO,
  EstadoDespacho.ENTREGADO,
];

/** Objeto de valor: a quién y dónde se entrega el despacho. */
export class DireccionDespacho {
  @Column({ name: 'entrega_destinatario', type: 'varchar', length: 120 })
  destinatario: string;

  @Column({ name: 'entrega_direccion', type: 'varchar', length: 200 })
  direccion: string;

  @Column({ name: 'entrega_distrito', type: 'varchar', length: 80 })
  distrito: string;

  @Column({ name: 'entrega_telefono', type: 'varchar', length: 15 })
  telefono: string;
}

/** Despacho de un subpedido: cada vendedor entrega su parte del pedido. */
@Entity('despacho')
export class Despacho {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'numero_pedido', type: 'varchar', length: 20 })
  numeroPedido: string;

  @Column({ name: 'sub_pedido_id', type: 'uuid', unique: true })
  subPedidoId: string;

  /** Vendedor a cargo; null cuando el despacho es de la tienda NexoCore. */
  @Column({ name: 'vendedor_id', type: 'uuid', nullable: true })
  vendedorId: string | null;

  @Column({ name: 'correo_cliente', type: 'varchar', length: 120 })
  correoCliente: string;

  @Column({ type: 'varchar', length: 20, default: EstadoDespacho.REGISTRADO })
  estado: EstadoDespacho;

  @Column(() => DireccionDespacho, { prefix: false })
  direccion: DireccionDespacho;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
  actualizadoEn: Date;

  /** Pasa al siguiente estado; nunca retrocede. */
  avanzar(): void {
    const posicion = ORDEN.indexOf(this.estado);
    if (posicion === ORDEN.length - 1) {
      throw new ConflictoError('El despacho ya fue entregado');
    }
    this.estado = ORDEN[posicion + 1];
  }

  estaACargoDe(vendedorId: string | null): boolean {
    return this.vendedorId === vendedorId;
  }

  siguienteEstado(): EstadoDespacho | null {
    const posicion = ORDEN.indexOf(this.estado);
    return posicion < ORDEN.length - 1 ? ORDEN[posicion + 1] : null;
  }
}
