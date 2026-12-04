import { Body, Controller, Get, HttpCode, Inject, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Roles, UsuarioActual } from '../../cuentas/controller/decoradores';
import { SesionGuard } from '../../cuentas/controller/sesion.guard';
import { Rol } from '../../cuentas/entity/enums';
import { UsuarioAutenticado, vendedorDe } from '../../cuentas/service/cuentas.interface';
import { ActualizarProductoDto, aDetalleDto, aResumenDto, FiltroProductosDto, GuardarProductoDto } from '../dto/catalogo.dto';
import { ICATALOGO, ICatalogo } from '../service/catalogo.interface';

@Controller('productos')
export class ProductosController {
  constructor(@Inject(ICATALOGO) private readonly catalogo: ICatalogo) {}

  /** GET /productos?texto&categoria&orden&destacados&ids */
  @Get()
  async listar(@Query() filtro: FiltroProductosDto) {
    return (await this.catalogo.listarProductos(filtro)).map(aResumenDto);
  }

  /** GET /productos/propios: el vendedor ve los suyos; el administrador, los de la tienda. */
  @Get('propios')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR, Rol.VENDEDOR)
  async listarPropios(@UsuarioActual() usuario: UsuarioAutenticado) {
    return (await this.catalogo.listarPorVendedor(vendedorDe(usuario))).map(aDetalleDto);
  }

  @Get(':slug')
  async obtenerPorSlug(@Param('slug') slug: string) {
    return aDetalleDto(await this.catalogo.obtenerDetalle(slug));
  }

  @Post()
  @HttpCode(201)
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR, Rol.VENDEDOR)
  async registrar(@Body() dto: GuardarProductoDto, @UsuarioActual() usuario: UsuarioAutenticado) {
    return aDetalleDto(await this.catalogo.registrarProducto(dto, vendedorDe(usuario)));
  }

  /** PATCH /productos/{id}: 403 si el producto es de otro vendedor. */
  @Patch(':id')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR, Rol.VENDEDOR)
  async actualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ActualizarProductoDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return aDetalleDto(await this.catalogo.actualizarProducto(id, dto, vendedorDe(usuario)));
  }
}
