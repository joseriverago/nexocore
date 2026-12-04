import { Body, Controller, Get, Inject, Param, ParseUUIDPipe, Patch, UseGuards } from '@nestjs/common';
import { Roles } from '../../cuentas/controller/decoradores';
import { SesionGuard } from '../../cuentas/controller/sesion.guard';
import { Rol } from '../../cuentas/entity/enums';
import { StockDto } from '../dto/logistica.dto';
import { Inventario } from '../entity/inventario.entity';
import { ILOGISTICA, ILogistica } from '../service/logistica.interface';

function aDto(inventario: Inventario) {
  return {
    productoId: inventario.productoId,
    stock: inventario.stock,
    stockMinimo: inventario.stockMinimo,
    stockBajo: inventario.esStockBajo(),
  };
}

@Controller('inventario')
@UseGuards(SesionGuard)
@Roles(Rol.ADMINISTRADOR)
export class InventarioController {
  constructor(@Inject(ILOGISTICA) private readonly logistica: ILogistica) {}

  @Get()
  async listar() {
    return (await this.logistica.listarInventario()).map(aDto);
  }

  /**
   * PATCH /inventario/{productoId}: el administrador corrige el stock de cualquier producto.
   * El vendedor actualiza el stock de sus productos con PATCH /productos/{id}, donde
   * Catálogo comprueba que el producto le pertenezca.
   */
  @Patch(':productoId')
  async actualizarStock(@Param('productoId', ParseUUIDPipe) productoId: string, @Body() dto: StockDto) {
    await this.logistica.establecerStock(productoId, dto.stock);
    const [inventario] = (await this.logistica.listarInventario()).filter((i) => i.productoId === productoId);
    return aDto(inventario);
  }
}
