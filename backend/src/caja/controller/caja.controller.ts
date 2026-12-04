import { Body, Controller, Get, HttpCode, Inject, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { aComprobanteDto, CalcularTotalesDto } from '../dto/caja.dto';
import { ICAJA, ICaja } from '../service/caja.interface';

/** Operaciones públicas de Caja: no requieren sesión ni dependen de Cuentas. */
@Controller('caja')
export class CajaController {
  constructor(@Inject(ICAJA) private readonly caja: ICaja) {}

  /** POST /caja/totales: subtotal, descuento, operación gravada, IGV (18 %) y total. */
  @Post('totales')
  @HttpCode(200)
  calcularTotales(@Body() dto: CalcularTotalesDto) {
    return this.caja.calcularTotales(dto.items, dto.codigoCupon);
  }

  @Get('comprobantes/:pedidoId')
  async obtenerComprobante(@Param('pedidoId', ParseUUIDPipe) pedidoId: string) {
    return aComprobanteDto(await this.caja.obtenerComprobante(pedidoId));
  }
}
