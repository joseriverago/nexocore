// Errores de dominio. Los servicios los lanzan sin conocer HTTP;
// FiltroErrores los traduce al código de estado que corresponde.

export class ErrorDominio extends Error {
  constructor(
    mensaje: string,
    readonly detalle: Record<string, unknown> = {},
  ) {
    super(mensaje);
    this.name = new.target.name;
  }
}

/** 404: el recurso no existe. */
export class NoEncontradoError extends ErrorDominio {}

/** 403: el recurso pertenece a otro vendedor o la operación no le corresponde al usuario. */
export class AccesoDenegadoError extends ErrorDominio {}

/** 409: la cantidad pedida supera el stock disponible. */
export class StockInsuficienteError extends ErrorDominio {}

/** 409: el dato ya existe o el estado actual impide la operación. */
export class ConflictoError extends ErrorDominio {}

/** 402: el pago con tarjeta todavía no fue aprobado. */
export class PagoNoAprobadoError extends ErrorDominio {}

/** 401: credenciales incorrectas o cuenta no habilitada. */
export class CredencialesInvalidasError extends ErrorDominio {}

/** 400: la operación no cumple una regla de negocio. */
export class ReglaNegocioError extends ErrorDominio {}

/** 503: un servicio externo no está configurado o no responde. */
export class ServicioNoDisponibleError extends ErrorDominio {}
