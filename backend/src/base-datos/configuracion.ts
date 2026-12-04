import { DataSourceOptions } from 'typeorm';
import { Boleta, Comprobante, Factura } from '../caja/entity/comprobante.entity';
import { Cupon } from '../caja/entity/cupon.entity';
import { Pago, PagoBilletera, PagoContraEntrega, PagoTarjeta } from '../caja/entity/pago.entity';
import { Categoria } from '../catalogo/entity/categoria.entity';
import { Especificacion } from '../catalogo/entity/especificacion.entity';
import { Producto } from '../catalogo/entity/producto.entity';
import { variableObligatoria } from '../comun/entorno';
import { Administrador } from '../cuentas/entity/administrador.entity';
import { Cliente } from '../cuentas/entity/cliente.entity';
import { Usuario } from '../cuentas/entity/usuario.entity';
import { Vendedor } from '../cuentas/entity/vendedor.entity';
import { Despacho } from '../logistica/entity/despacho.entity';
import { Inventario } from '../logistica/entity/inventario.entity';
import { ItemPedido, Pedido, SubPedido } from '../pedidos/entity/pedido.entity';

export const ENTIDADES = [
  Categoria,
  Producto,
  Especificacion,
  Pedido,
  SubPedido,
  ItemPedido,
  Pago,
  PagoTarjeta,
  PagoBilletera,
  PagoContraEntrega,
  Comprobante,
  Boleta,
  Factura,
  Cupon,
  Inventario,
  Despacho,
  Usuario,
  Administrador,
  Cliente,
  Vendedor,
];

/**
 * Conexión a PostgreSQL. En Render, DATABASE_URL es la URL interna de pg-tienda
 * (red privada). El esquema lo crea esquema.sql, no TypeORM (synchronize: false).
 */
export function opcionesBaseDatos(): DataSourceOptions {
  const url = variableObligatoria('DATABASE_URL');
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  // Dentro de la red privada de Render la conexión interna no usa SSL; se puede forzar con DATABASE_SSL=true.
  const ssl = process.env.DATABASE_SSL === 'true' && !local ? { rejectUnauthorized: false } : false;
  return {
    type: 'postgres',
    url,
    ssl,
    entities: ENTIDADES,
    synchronize: false,
    // gen_random_uuid() viene incluida en PostgreSQL 13 o superior: no hace falta instalar extensiones.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    logging: ['error'],
  };
}
