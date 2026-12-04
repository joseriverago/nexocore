import { Body, Controller, Delete, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { CredencialesDto } from '../dto/cuentas.dto';
import { ICUENTAS, ICuentas, Sesion } from '../service/cuentas.interface';
import { SesionGuard } from './sesion.guard';
import { ThrottlerGuard } from './throttler.guard';

@Controller('sesiones')
export class SesionesController {
  constructor(@Inject(ICUENTAS) private readonly cuentas: ICuentas) {}

  /** POST /sesiones: 200 con la sesión, 401 con un mensaje genérico o 429 al sexto intento en un minuto. */
  @Post()
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  iniciarSesion(@Body() dto: CredencialesDto): Promise<Sesion> {
    return this.cuentas.iniciarSesion(dto.correo, dto.clave);
  }

  /** DELETE /sesiones: el JWT no se guarda en el servidor; el frontend borra la cookie. */
  @Delete()
  @HttpCode(204)
  @UseGuards(SesionGuard)
  cerrarSesion(): void {}
}
