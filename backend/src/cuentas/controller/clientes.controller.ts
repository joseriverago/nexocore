import { Body, Controller, Get, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { RegistroClienteDto } from '../dto/cuentas.dto';
import { Rol } from '../entity/enums';
import { ICUENTAS, ICuentas, Sesion, UsuarioAutenticado } from '../service/cuentas.interface';
import { Roles, UsuarioActual } from './decoradores';
import { SesionGuard } from './sesion.guard';

@Controller('clientes')
export class ClientesController {
  constructor(@Inject(ICUENTAS) private readonly cuentas: ICuentas) {}

  /** POST /clientes: crea la cuenta y devuelve la sesión iniciada (201). */
  @Post()
  @HttpCode(201)
  async registrar(@Body() dto: RegistroClienteDto): Promise<Sesion> {
    await this.cuentas.registrarCliente(dto);
    return this.cuentas.iniciarSesion(dto.correo, dto.clave);
  }

  /** GET /clientes/perfil: datos del cliente para completar el checkout. */
  @Get('perfil')
  @UseGuards(SesionGuard)
  @Roles(Rol.CLIENTE)
  async perfil(@UsuarioActual() usuario: UsuarioAutenticado) {
    const cliente = await this.cuentas.obtenerCliente(usuario.id);
    return {
      id: cliente.id,
      correo: cliente.correo,
      nombres: cliente.nombres,
      documento: cliente.documento,
      telefono: cliente.telefono,
    };
  }
}
