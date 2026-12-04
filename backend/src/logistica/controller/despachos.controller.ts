import { Controller, Get, Inject, Param, ParseUUIDPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { Roles, UsuarioActual } from '../../cuentas/controller/decoradores';
import { SesionGuard } from '../../cuentas/controller/sesion.guard';
import { Rol } from '../../cuentas/entity/enums';
import { ICUENTAS, ICuentas, NOMBRE_TIENDA, UsuarioAutenticado, vendedorDe } from '../../cuentas/service/cuentas.interface';
import { SeguimientoQueryDto } from '../dto/logistica.dto';
import { Despacho } from '../entity/despacho.entity';
import { ILOGISTICA, ILogistica } from '../service/logistica.interface';

@Controller()
export class DespachosController {
  constructor(
    @Inject(ILOGISTICA) private readonly logistica: ILogistica,
    @Inject(ICUENTAS) private readonly cuentas: ICuentas,
  ) {}

  /** GET /despachos: el administrador ve todos; el vendedor, solo los suyos. */
  @Get('despachos')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR, Rol.VENDEDOR)
  async listar(@UsuarioActual() usuario: UsuarioAutenticado) {
    const responsable = vendedorDe(usuario);
    const despachos = await this.logistica.listarDespachos(responsable ?? undefined);
    const nombres = await this.nombresVendedores(despachos);
    return despachos.map((d) => ({
      ...this.aDto(d, nombres),
      correoCliente: d.correoCliente,
      direccion: d.direccion,
      puedeAvanzar: d.estaACargoDe(responsable) && d.siguienteEstado() !== null,
      siguienteEstado: d.siguienteEstado(),
    }));
  }

  /** PATCH /despachos/{id}/avanzar: 403 si el despacho está a cargo de otro vendedor. */
  @Patch('despachos/:id/avanzar')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR, Rol.VENDEDOR)
  async avanzar(@Param('id', ParseUUIDPipe) id: string, @UsuarioActual() usuario: UsuarioAutenticado) {
    const despacho = await this.logistica.avanzarDespacho(id, vendedorDe(usuario));
    const nombres = await this.nombresVendedores([despacho]);
    return { ...this.aDto(despacho, nombres), siguienteEstado: despacho.siguienteEstado() };
  }

  /** GET /seguimiento?numero&correo: solo responde si el número y el correo coinciden. */
  @Get('seguimiento')
  async seguir(@Query() consulta: SeguimientoQueryDto) {
    const despachos = await this.logistica.seguirPedido(consulta.numero, consulta.correo);
    const nombres = await this.nombresVendedores(despachos);
    return {
      numero: despachos[0].numeroPedido,
      despachos: despachos.map((d) => this.aDto(d, nombres)),
    };
  }

  private aDto(despacho: Despacho, nombres: Map<string, string>) {
    return {
      id: despacho.id,
      numeroPedido: despacho.numeroPedido,
      subPedidoId: despacho.subPedidoId,
      vendedorId: despacho.vendedorId,
      vendedor: despacho.vendedorId ? (nombres.get(despacho.vendedorId) ?? 'Vendedor') : NOMBRE_TIENDA,
      estado: despacho.estado,
      actualizadoEn: despacho.actualizadoEn,
    };
  }

  private async nombresVendedores(despachos: Despacho[]): Promise<Map<string, string>> {
    const ids = [...new Set(despachos.map((d) => d.vendedorId).filter((id): id is string => !!id))];
    const vendedores = await Promise.all(ids.map((id) => this.cuentas.obtenerVendedor(id)));
    return new Map(vendedores.filter((v) => v !== null).map((v) => [v.id, v.razonSocial]));
  }
}
