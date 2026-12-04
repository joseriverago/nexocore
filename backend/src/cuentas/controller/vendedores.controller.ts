import { Body, Controller, Get, HttpCode, Inject, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { SolicitudVendedorDto } from '../dto/cuentas.dto';
import { Rol } from '../entity/enums';
import { Vendedor } from '../entity/vendedor.entity';
import { ICUENTAS, ICuentas } from '../service/cuentas.interface';
import { Roles } from './decoradores';
import { SesionGuard } from './sesion.guard';

function aDto(vendedor: Vendedor) {
  return {
    id: vendedor.id,
    correo: vendedor.correo,
    razonSocial: vendedor.razonSocial,
    ruc: vendedor.ruc,
    telefono: vendedor.telefono,
    tipo: vendedor.tipo,
    estado: vendedor.estado,
    creadoEn: vendedor.creadoEn,
    documentosRequeridos: vendedor.documentosRequeridos(),
  };
}

@Controller('vendedores')
export class VendedoresController {
  constructor(@Inject(ICUENTAS) private readonly cuentas: ICuentas) {}

  /** POST /vendedores: la solicitud queda PENDIENTE hasta que el administrador la apruebe. */
  @Post()
  @HttpCode(201)
  async solicitar(@Body() dto: SolicitudVendedorDto) {
    const vendedor = await this.cuentas.solicitarCuentaVendedor(dto);
    return {
      mensaje: 'Recibimos tu solicitud. La revisaremos y podrás ingresar cuando sea aprobada.',
      estado: vendedor.estado,
    };
  }

  @Get('pendientes')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR)
  async listarPendientes() {
    return (await this.cuentas.listarSolicitudes()).map(aDto);
  }

  @Patch(':id/aprobar')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR)
  async aprobar(@Param('id', ParseUUIDPipe) id: string) {
    return aDto(await this.cuentas.aprobarVendedor(id));
  }

  @Patch(':id/rechazar')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR)
  async rechazar(@Param('id', ParseUUIDPipe) id: string) {
    return aDto(await this.cuentas.rechazarVendedor(id));
  }
}
