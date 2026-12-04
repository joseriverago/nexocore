import { BadRequestException, ValidationError, ValidationPipe } from '@nestjs/common';

/** Convierte el árbol de errores de class-validator en { campo: mensaje }. */
function aplanar(errores: ValidationError[], prefijo = '', salida: Record<string, string> = {}) {
  for (const error of errores) {
    const campo = prefijo ? `${prefijo}.${error.property}` : error.property;
    if (error.constraints) {
      const mensajes = Object.entries(error.constraints);
      const noPermitido = mensajes.find(([regla]) => regla === 'whitelistValidation');
      salida[campo] = noPermitido ? 'Este campo no está permitido' : mensajes[0][1];
    }
    if (error.children?.length) {
      aplanar(error.children, campo, salida);
    }
  }
  return salida;
}

/**
 * ValidationPipe global: descarta los campos que no declara el DTO (whitelist),
 * rechaza los desconocidos y responde 400 con el mensaje de cada campo.
 */
export function crearValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errores) =>
      new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Revisa los datos ingresados',
        errores: aplanar(errores),
      }),
  });
}
