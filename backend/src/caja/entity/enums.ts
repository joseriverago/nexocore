export enum MedioPago {
  TARJETA = 'TARJETA',
  BILLETERA = 'BILLETERA',
  CONTRA_ENTREGA = 'CONTRA_ENTREGA',
}

export enum EstadoPago {
  PENDIENTE = 'PENDIENTE',
  POR_VERIFICAR = 'POR_VERIFICAR',
  PAGADO = 'PAGADO',
  RECHAZADO = 'RECHAZADO',
}

export enum Billetera {
  YAPE = 'YAPE',
  PLIN = 'PLIN',
}
