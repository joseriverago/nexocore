import { ChildEntity, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, TableInheritance } from 'typeorm';
import { ConflictoError } from '../../comun/errores';
import { decimal } from '../../comun/utilidades';
import { IPasarelaPago } from '../service/pasarela-pago.interface';
import { Billetera, EstadoPago, MedioPago } from './enums';

export interface InicioPago {
  estado: EstadoPago;
  /** Página de pago de Stripe; solo con tarjeta. */
  urlPago?: string;
}

/**
 * Pago abstracto. Cada medio redefine iniciar(): con tarjeta crea la sesión de
 * Stripe Checkout, con Yape o Plin queda por verificar y contra entrega queda pendiente.
 */
@Entity('pago')
@TableInheritance({ column: { type: 'varchar', name: 'medio', length: 20 } })
export abstract class Pago {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'pedido_id', type: 'uuid', unique: true })
  pedidoId: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  monto: number;

  @Column({ type: 'varchar', length: 20, default: EstadoPago.PENDIENTE })
  estado: EstadoPago;

  @CreateDateColumn({ type: 'timestamptz' })
  fecha: Date;

  abstract medio(): MedioPago;

  abstract iniciar(pasarela: IPasarelaPago, referencia: string): Promise<InicioPago>;

  confirmar(): void {
    if (this.estado === EstadoPago.RECHAZADO) {
      throw new ConflictoError('El pago ya fue rechazado');
    }
    this.estado = EstadoPago.PAGADO;
  }

  rechazar(): void {
    if (this.estado === EstadoPago.PAGADO) {
      throw new ConflictoError('El pago ya fue confirmado');
    }
    this.estado = EstadoPago.RECHAZADO;
  }
}

@ChildEntity(MedioPago.TARJETA)
export class PagoTarjeta extends Pago {
  @Column({ name: 'sesion_id', type: 'varchar', length: 255, nullable: true })
  sesionId: string;

  medio(): MedioPago {
    return MedioPago.TARJETA;
  }

  async iniciar(pasarela: IPasarelaPago, referencia: string): Promise<InicioPago> {
    const sesion = await pasarela.crearSesion(this.monto, referencia);
    this.sesionId = sesion.id;
    this.estado = EstadoPago.PENDIENTE;
    return { estado: this.estado, urlPago: sesion.url };
  }
}

@ChildEntity(MedioPago.BILLETERA)
export class PagoBilletera extends Pago {
  @Column({ type: 'varchar', length: 10, nullable: true })
  billetera: Billetera;

  @Column({ name: 'codigo_operacion', type: 'varchar', length: 30, nullable: true })
  codigoOperacion: string;

  medio(): MedioPago {
    return MedioPago.BILLETERA;
  }

  async iniciar(): Promise<InicioPago> {
    this.estado = EstadoPago.POR_VERIFICAR;
    return { estado: this.estado };
  }

  registrarOperacion(codigo: string): void {
    this.codigoOperacion = codigo.trim();
    this.estado = EstadoPago.POR_VERIFICAR;
  }
}

@ChildEntity(MedioPago.CONTRA_ENTREGA)
export class PagoContraEntrega extends Pago {
  medio(): MedioPago {
    return MedioPago.CONTRA_ENTREGA;
  }

  /** Se cobra al entregar: el pago queda pendiente. */
  async iniciar(): Promise<InicioPago> {
    this.estado = EstadoPago.PENDIENTE;
    return { estado: this.estado };
  }
}
