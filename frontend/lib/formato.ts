import type { EstadoDespacho, EstadoPago, EstadoPedido, MedioPago, Billetera, TipoVendedor } from './tipos';

const moneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1234.5 → «S/ 1,234.50». */
export function soles(monto: number): string {
  return moneda.format(monto);
}

const fechaLarga = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Lima',
});

const fechaCorta = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Lima',
});

export function fechaHora(iso: string): string {
  return fechaLarga.format(new Date(iso));
}

export function fecha(iso: string): string {
  return fechaCorta.format(new Date(iso));
}

export const ETIQUETA_ESTADO_PEDIDO: Record<EstadoPedido, string> = {
  PENDIENTE_PAGO: 'Pendiente de pago',
  CONFIRMADO: 'Confirmado',
  CANCELADO: 'Cancelado',
};

export const ETIQUETA_ESTADO_PAGO: Record<EstadoPago, string> = {
  PENDIENTE: 'Pendiente',
  POR_VERIFICAR: 'Por verificar',
  PAGADO: 'Pagado',
  RECHAZADO: 'Rechazado',
};

export const ETIQUETA_DESPACHO: Record<EstadoDespacho, string> = {
  REGISTRADO: 'Registrado',
  EN_PREPARACION: 'En preparación',
  DESPACHADO: 'Despachado',
  ENTREGADO: 'Entregado',
};

export const ORDEN_DESPACHO: EstadoDespacho[] = ['REGISTRADO', 'EN_PREPARACION', 'DESPACHADO', 'ENTREGADO'];

export const ETIQUETA_TIPO_VENDEDOR: Record<TipoVendedor, string> = {
  PYME: 'Pyme',
  EMPRENDEDOR: 'Emprendedor',
  MARCA_EXTERNA: 'Marca externa',
};

export function etiquetaMedioPago(medio: MedioPago, billetera?: Billetera | null): string {
  if (medio === 'TARJETA') return 'Tarjeta (Stripe)';
  if (medio === 'CONTRA_ENTREGA') return 'Pago contra entrega';
  return billetera === 'PLIN' ? 'Plin' : billetera === 'YAPE' ? 'Yape' : 'Yape o Plin';
}

/** Texto del pago según el medio: contra entrega se cobra al entregar. */
export function etiquetaPago(medio: MedioPago, estado: EstadoPago | undefined): string {
  if (!estado) return '—';
  if (medio === 'CONTRA_ENTREGA' && estado === 'PENDIENTE') return 'Se cobra en la entrega';
  return ETIQUETA_ESTADO_PAGO[estado];
}
