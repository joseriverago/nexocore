import { Body, Controller, Get, HttpCode, Inject, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { PagoBilletera } from '../../caja/entity/pago.entity';
import { ICAJA, ICaja } from '../../caja/service/caja.interface';
import { Roles, SesionOpcional, UsuarioActual } from '../../cuentas/controller/decoradores';
import { SesionGuard } from '../../cuentas/controller/sesion.guard';
import { Rol } from '../../cuentas/entity/enums';
import { ICUENTAS, ICuentas, NOMBRE_TIENDA, UsuarioAutenticado } from '../../cuentas/service/cuentas.interface';
import { RegistrarPedidoDto, VerificacionPagoDto } from '../dto/pedidos.dto';
import { Pedido, SubPedido } from '../entity/pedido.entity';
import { IPEDIDOS, IPedidos } from '../service/pedidos.interface';

@Controller('pedidos')
export class PedidosController {
  constructor(
    @Inject(IPEDIDOS) private readonly pedidos: IPedidos,
    @Inject(ICAJA) private readonly caja: ICaja,
    @Inject(ICUENTAS) private readonly cuentas: ICuentas,
  ) {}

  /** POST /pedidos: 201; 409 si falta stock. Si hay sesión de cliente, el pedido queda asociado a su cuenta. */
  @Post()
  @HttpCode(201)
  @UseGuards(SesionGuard)
  @SesionOpcional()
  async registrar(@Body() dto: RegistrarPedidoDto, @UsuarioActual() usuario?: UsuarioAutenticado) {
    const clienteId = usuario?.rol === Rol.CLIENTE ? usuario.id : null;
    const { pedido, pago } = await this.pedidos.registrarPedido(dto, clienteId);
    return {
      id: pedido.id,
      numero: pedido.numero,
      estado: pedido.estado,
      total: pedido.total,
      estadoPago: pago.estado,
      urlPago: pago.urlPago ?? null,
    };
  }

  /** GET /pedidos: el administrador ve todos los pedidos; el vendedor, solo sus subpedidos. */
  @Get()
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR, Rol.VENDEDOR)
  async listar(@UsuarioActual() usuario: UsuarioAutenticado) {
    if (usuario.rol === Rol.VENDEDOR) {
      return (await this.pedidos.listarPorVendedor(usuario.id)).map((sub) => this.aVentaDto(sub));
    }
    return this.aPedidosDto(await this.pedidos.listarPedidos(), true);
  }

  @Get('mis-compras')
  @UseGuards(SesionGuard)
  @Roles(Rol.CLIENTE)
  async listarMisCompras(@UsuarioActual() usuario: UsuarioAutenticado) {
    return this.aPedidosDto(await this.pedidos.listarPorCliente(usuario.id), false);
  }

  @Get(':numero')
  async obtenerPorNumero(@Param('numero') numero: string) {
    const [dto] = await this.aPedidosDto([await this.pedidos.obtenerPedido(numero)], false);
    return dto;
  }

  /** POST /pedidos/{id}/confirmar: 200; 402 si el pago no está aprobado. Idempotente. */
  @Post(':id/confirmar')
  @HttpCode(200)
  async confirmar(@Param('id', ParseUUIDPipe) id: string) {
    const [dto] = await this.aPedidosDto([await this.pedidos.confirmarPedido(id)], false);
    return dto;
  }

  /** PATCH /pedidos/{id}/verificar-pago: el administrador aprueba o rechaza un pago con Yape o Plin. */
  @Patch(':id/verificar-pago')
  @UseGuards(SesionGuard)
  @Roles(Rol.ADMINISTRADOR)
  async verificarPago(@Param('id', ParseUUIDPipe) id: string, @Body() dto: VerificacionPagoDto) {
    const [resultado] = await this.aPedidosDto([await this.pedidos.verificarPagoBilletera(id, dto.aprobado)], true);
    return resultado;
  }

  private async aPedidosDto(pedidos: Pedido[], incluirOperacion: boolean) {
    const pagos = await this.caja.obtenerPagos(pedidos.map((p) => p.id));
    const nombres = await this.nombresVendedores(pedidos.flatMap((p) => p.subPedidos));
    return pedidos.map((pedido) => {
      const pago = pagos.find((p) => p.pedidoId === pedido.id);
      return {
        id: pedido.id,
        numero: pedido.numero,
        fecha: pedido.fecha,
        estado: pedido.estado,
        medioPago: pedido.medioPago,
        pago: pago
          ? {
              estado: pago.estado,
              billetera: pago instanceof PagoBilletera ? pago.billetera : null,
              codigoOperacion: incluirOperacion && pago instanceof PagoBilletera ? pago.codigoOperacion : null,
            }
          : null,
        codigoCupon: pedido.codigoCupon,
        subtotal: pedido.subtotal,
        descuento: pedido.descuento,
        operacionGravada: pedido.operacionGravada(),
        igv: pedido.igv,
        total: pedido.total,
        datosCliente: pedido.datosCliente,
        direccionEntrega: pedido.direccionEntrega,
        subPedidos: pedido.subPedidos.map((sub) => ({
          id: sub.id,
          vendedorId: sub.vendedorId,
          vendedor: sub.vendedorId ? (nombres.get(sub.vendedorId) ?? 'Vendedor') : NOMBRE_TIENDA,
          subtotal: sub.subtotal,
          items: sub.items.map((i) => ({
            productoId: i.productoId,
            nombre: i.nombreProducto,
            precioUnitario: i.precioUnitario,
            cantidad: i.cantidad,
            importe: i.importe(),
          })),
        })),
      };
    });
  }

  /** Solo las líneas del vendedor y los datos de entrega; sin los importes de otros vendedores. */
  private aVentaDto(sub: SubPedido) {
    const { pedido } = sub;
    return {
      subPedidoId: sub.id,
      numero: pedido.numero,
      fecha: pedido.fecha,
      estado: pedido.estado,
      cliente: { nombres: pedido.datosCliente.nombres, telefono: pedido.datosCliente.telefono },
      direccionEntrega: pedido.direccionEntrega,
      subtotal: sub.subtotal,
      items: sub.items.map((i) => ({
        productoId: i.productoId,
        nombre: i.nombreProducto,
        precioUnitario: i.precioUnitario,
        cantidad: i.cantidad,
        importe: i.importe(),
      })),
    };
  }

  private async nombresVendedores(subs: SubPedido[]): Promise<Map<string, string>> {
    const ids = [...new Set(subs.map((s) => s.vendedorId).filter((id): id is string => !!id))];
    const vendedores = await Promise.all(ids.map((id) => this.cuentas.obtenerVendedor(id)));
    return new Map(vendedores.filter((v) => v !== null).map((v) => [v.id, v.razonSocial]));
  }
}
