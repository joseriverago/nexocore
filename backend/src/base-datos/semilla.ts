import { Inject, Injectable, Logger } from '@nestjs/common';
import { Billetera, MedioPago } from '../caja/entity/enums';
import { Cupon } from '../caja/entity/cupon.entity';
import { Categoria } from '../catalogo/entity/categoria.entity';
import { ICATALOGO, ICatalogo } from '../catalogo/service/catalogo.interface';
import { Transaccion } from '../comun/transaccion';
import { Administrador } from '../cuentas/entity/administrador.entity';
import { ICUENTAS, ICuentas } from '../cuentas/service/cuentas.interface';
import { ServicioCifrado } from '../cuentas/service/servicio-cifrado';
import { ILOGISTICA, ILogistica } from '../logistica/service/logistica.interface';
import { IPEDIDOS, IPedidos } from '../pedidos/service/pedidos.interface';
import { CATEGORIAS, CUENTAS, CUPONES, PRODUCTOS } from './datos-semilla';

/**
 * Carga los datos de demostración usando los mismos servicios que la tienda,
 * de modo que los pedidos de ejemplo pasan por las reglas reales (stock,
 * subpedidos, despachos y comprobantes).
 */
@Injectable()
export class Semilla {
  private readonly logger = new Logger('Semilla');

  constructor(
    private readonly transaccion: Transaccion,
    private readonly cifrado: ServicioCifrado,
    @Inject(ICATALOGO) private readonly catalogo: ICatalogo,
    @Inject(ICUENTAS) private readonly cuentas: ICuentas,
    @Inject(IPEDIDOS) private readonly pedidos: IPedidos,
    @Inject(ILOGISTICA) private readonly logistica: ILogistica,
  ) {}

  async cargar(): Promise<void> {
    const manager = this.transaccion.manager();

    const categorias = await manager.save(CATEGORIAS.map((c) => Object.assign(new Categoria(), c)));
    await manager.save(
      CUPONES.map((c) => Object.assign(new Cupon(), { ...c, venceEn: new Date(c.venceEn) })),
    );

    const administrador = new Administrador();
    administrador.correo = CUENTAS.administrador.correo;
    administrador.claveCifrada = await this.cifrado.generarHash(
      process.env.SEMILLA_CLAVE_ADMIN || CUENTAS.administrador.clave,
    );
    await manager.save(administrador);

    const clientes = [];
    for (const datos of CUENTAS.clientes) {
      clientes.push(await this.cuentas.registrarCliente(datos));
    }

    const vendedores = new Map<string, string>();
    for (const datos of CUENTAS.vendedores) {
      const vendedor = await this.cuentas.solicitarCuentaVendedor(datos);
      if (datos.aprobado) {
        await this.cuentas.aprobarVendedor(vendedor.id);
        vendedores.set(datos.correo, vendedor.id);
      }
    }

    const productos = new Map<string, string>();
    for (const p of PRODUCTOS) {
      const categoria = categorias.find((c) => c.slug === p.categoria)!;
      const { producto } = await this.catalogo.registrarProducto(
        {
          nombre: p.nombre,
          descripcion: p.descripcion,
          precio: p.precio,
          stock: p.stock,
          categoriaId: categoria.id,
          imagenUrl: p.imagen,
          destacado: p.destacado ?? false,
          especificaciones: p.especificaciones.map(([nombre, valor]) => ({ nombre, valor })),
        },
        p.vendedor ? vendedores.get(p.vendedor)! : null,
      );
      productos.set(p.nombre, producto.id);
    }

    await this.pedidosDeEjemplo(clientes[0].id, productos);
    this.logger.log(`Datos de demostración cargados: ${PRODUCTOS.length} productos y 3 pedidos de ejemplo`);
  }

  private async pedidosDeEjemplo(clienteId: string, productos: Map<string, string>) {
    const cliente = CUENTAS.clientes[0];
    const datosCliente = {
      nombres: cliente.nombres,
      documento: cliente.documento,
      correo: cliente.correo,
      telefono: cliente.telefono,
    };
    const item = (nombre: string, cantidad: number) => ({ productoId: productos.get(nombre)!, cantidad });

    // 1. Cliente con cuenta, contra entrega, productos de la tienda y de TecnoAndina: dos despachos.
    const primero = await this.pedidos.registrarPedido(
      {
        datosCliente,
        direccionEntrega: { direccion: 'Av. Arequipa 1550, dpto. 302', distrito: 'Lince', referencia: 'Frente al parque' },
        items: [item('AMD Ryzen 5 7600', 1), item('LG UltraGear 27" QHD 180 Hz', 1)],
        medioPago: MedioPago.CONTRA_ENTREGA,
      },
      clienteId,
    );
    await this.pedidos.confirmarPedido(primero.pedido.id);
    const despachos = await this.logistica.listarDespachos();
    const deLaTienda = despachos.find((d) => d.numeroPedido === primero.pedido.numero && d.vendedorId === null);
    if (deLaTienda) await this.logistica.avanzarDespacho(deLaTienda.id, null);

    // 2. Cliente con cuenta, contra entrega, producto de Rayo Gamer, ya entregado.
    const segundo = await this.pedidos.registrarPedido(
      {
        datosCliente,
        direccionEntrega: { direccion: 'Jr. Huallaga 320', distrito: 'Cercado de Lima' },
        items: [item('Mousepad XXL Rayo Gamer edición Lima', 2)],
        medioPago: MedioPago.CONTRA_ENTREGA,
        codigoCupon: 'NEXO10',
      },
      clienteId,
    );
    await this.pedidos.confirmarPedido(segundo.pedido.id);
    const [despachoRayo] = (await this.logistica.listarDespachos()).filter(
      (d) => d.numeroPedido === segundo.pedido.numero,
    );
    for (let i = 0; i < 3; i++) {
      await this.logistica.avanzarDespacho(despachoRayo.id, despachoRayo.vendedorId);
    }

    // 3. Invitado con Yape: queda por verificar para la demostración del panel.
    await this.pedidos.registrarPedido(
      {
        datosCliente: {
          nombres: 'Carlos Mendoza Ríos',
          documento: '20512345678',
          correo: 'compras@estudiomendoza.pe',
          telefono: '912345678',
        },
        direccionEntrega: { direccion: 'Calle Las Begonias 415, of. 801', distrito: 'San Isidro' },
        items: [item('Samsung 990 EVO 1 TB NVMe', 2), item('Audífonos HyperX Cloud III', 1)],
        medioPago: MedioPago.BILLETERA,
        billetera: Billetera.YAPE,
        codigoOperacion: '08451236',
      },
      null,
    );
  }
}
