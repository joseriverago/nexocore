import { Controller, Get } from '@nestjs/common';

/** GET /health: Render lo usa como healthCheckPath para saber si la API está en línea. */
@Controller()
export class SaludController {
  @Get('health')
  verificar() {
    return { estado: 'ok', servicio: 'nexocore-api', fecha: new Date().toISOString() };
  }
}
