import { Comprobante } from '../entity/comprobante.entity';
import { Billetera, MedioPago } from '../entity/enums';
import { InicioPago, Pago } from '../entity/pago.entity';

export const ICAJA = Symbol('ICaja');

export const TASA_IGV = 0.18;

export interface ItemImporte {
  precioUnitario: number;
  cantidad: number;
}

/** Importes en soles. Los precios incluyen IGV: gravada = total / 1,18. */
export interface Totales {
  subtotal: number;
  descuento: number;
  operacionGravada: number;
  igv: number;
  total: number;
  cupon: { codigo: string; porcentaje: number } | null;
  /** Mensaje cuando el cupón ingresado no es válido. */
  avisoCupon: string | null;
}

export interface ContextoPago {
  /** Número de orden: referencia de la sesión de Stripe y de la página de regreso. */
  numeroPedido: string;
  billetera?: Billetera;
}

export interface VerificacionPago {
  aprobado: boolean;
  /** Con tarjeta, la página de Stripe para reintentar mientras la sesión siga abierta. */
  urlPago?: string | null;
}

export interface DatosComprobante {
  pedidoId: string;
  documento: string;
  nombreCliente: string;
  operacionGravada: number;
  igv: number;
  total: number;
}

/** Interfaz provista por el subsistema Caja. */
export interface ICaja {
  calcularTotales(items: ItemImporte[], codigoCupon?: string | null): Promise<Totales>;
  iniciarPago(
    pedidoId: string,
    monto: number,
    medio: MedioPago,
    codigoOperacion: string | undefined,
    contexto: ContextoPago,
  ): Promise<InicioPago>;
  verificarPago(pedidoId: string): Promise<VerificacionPago>;
  confirmarOperacion(pedidoId: string): Promise<Pago>;
  rechazarOperacion(pedidoId: string): Promise<Pago>;
  emitirComprobante(datos: DatosComprobante): Promise<Comprobante>;
  obtenerComprobante(pedidoId: string): Promise<Comprobante>;
  obtenerPagos(pedidoIds: string[]): Promise<Pago[]>;
}
