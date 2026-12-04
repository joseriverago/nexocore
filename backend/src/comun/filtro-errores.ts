import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import {
  AccesoDenegadoError,
  ConflictoError,
  CredencialesInvalidasError,
  ErrorDominio,
  NoEncontradoError,
  PagoNoAprobadoError,
  ReglaNegocioError,
  ServicioNoDisponibleError,
  StockInsuficienteError,
} from './errores';

const CODIGOS: Array<[new (...args: never[]) => ErrorDominio, HttpStatus]> = [
  [NoEncontradoError, HttpStatus.NOT_FOUND],
  [AccesoDenegadoError, HttpStatus.FORBIDDEN],
  [StockInsuficienteError, HttpStatus.CONFLICT],
  [ConflictoError, HttpStatus.CONFLICT],
  [PagoNoAprobadoError, HttpStatus.PAYMENT_REQUIRED],
  [CredencialesInvalidasError, HttpStatus.UNAUTHORIZED],
  [ReglaNegocioError, HttpStatus.BAD_REQUEST],
  [ServicioNoDisponibleError, HttpStatus.SERVICE_UNAVAILABLE],
];

/** Traduce los errores de dominio a respuestas HTTP con un cuerpo uniforme. */
@Catch(ErrorDominio)
export class FiltroErrores implements ExceptionFilter {
  private readonly logger = new Logger('FiltroErrores');

  catch(error: ErrorDominio, host: ArgumentsHost): void {
    const respuesta = host.switchToHttp().getResponse<Response>();
    const estado = CODIGOS.find(([clase]) => error instanceof clase)?.[1] ?? HttpStatus.BAD_REQUEST;
    if (estado === HttpStatus.SERVICE_UNAVAILABLE) {
      this.logger.warn(error.message);
    }
    respuesta.status(estado).json({
      statusCode: estado,
      error: error.name,
      message: error.message,
      ...error.detalle,
    });
  }
}
