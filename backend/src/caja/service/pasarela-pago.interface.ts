import { EstadoPago } from '../entity/enums';

export const IPASARELA_PAGO = Symbol('IPasarelaPago');

export interface SesionPago {
  id: string;
  url: string;
}

export interface EstadoSesionPago {
  estado: EstadoPago;
  /** URL para volver a la página de pago mientras la sesión siga abierta. */
  url?: string | null;
}

/** Aísla a Stripe: crea la sesión de pago y consulta su estado. */
export interface IPasarelaPago {
  crearSesion(monto: number, referencia: string): Promise<SesionPago>;
  consultarEstado(sesionId: string): Promise<EstadoSesionPago>;
}
