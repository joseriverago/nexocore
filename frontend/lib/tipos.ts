// Tipos de las respuestas de la API de NexoCore.

export type Rol = 'ADMINISTRADOR' | 'VENDEDOR' | 'CLIENTE';
export type MedioPago = 'TARJETA' | 'BILLETERA' | 'CONTRA_ENTREGA';
export type Billetera = 'YAPE' | 'PLIN';
export type EstadoPedido = 'PENDIENTE_PAGO' | 'CONFIRMADO' | 'CANCELADO';
export type EstadoPago = 'PENDIENTE' | 'POR_VERIFICAR' | 'PAGADO' | 'RECHAZADO';
export type EstadoDespacho = 'REGISTRADO' | 'EN_PREPARACION' | 'DESPACHADO' | 'ENTREGADO';
export type TipoVendedor = 'PYME' | 'EMPRENDEDOR' | 'MARCA_EXTERNA';

export interface Categoria {
  id: string;
  nombre: string;
  slug: string;
}

export interface ProductoResumen {
  id: string;
  slug: string;
  nombre: string;
  precio: number;
  imagenUrl: string;
  caracteristicas?: Array<{ nombre: string; valor: string }>;
  destacado: boolean;
  activo: boolean;
  categoria: Categoria;
  stock: number;
  disponible: boolean;
  /** id null: producto de la tienda NexoCore. */
  vendedor: { id: string | null; nombre: string };
  /** Solo al buscar un texto: de 0,3 a 1; 1 = todas las palabras aparecen tal cual. */
  relevancia?: number;
}

export interface ProductoDetalle extends ProductoResumen {
  descripcion: string;
  especificaciones: Array<{ nombre: string; valor: string }>;
}

export interface Totales {
  subtotal: number;
  descuento: number;
  operacionGravada: number;
  igv: number;
  total: number;
  cupon: { codigo: string; porcentaje: number } | null;
  avisoCupon: string | null;
}

export interface ItemPedido {
  productoId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  importe: number;
}

export interface Pedido {
  id: string;
  numero: string;
  fecha: string;
  estado: EstadoPedido;
  medioPago: MedioPago;
  pago: { estado: EstadoPago; billetera: Billetera | null; codigoOperacion: string | null } | null;
  codigoCupon: string | null;
  subtotal: number;
  descuento: number;
  operacionGravada: number;
  igv: number;
  total: number;
  datosCliente: { nombres: string; documento: string; correo: string; telefono: string };
  direccionEntrega: { direccion: string; distrito: string; referencia: string | null };
  subPedidos: Array<{
    id: string;
    vendedorId: string | null;
    vendedor: string;
    subtotal: number;
    items: ItemPedido[];
  }>;
}

export interface PedidoRegistrado {
  id: string;
  numero: string;
  estado: EstadoPedido;
  total: number;
  estadoPago: EstadoPago;
  urlPago: string | null;
}

/** Parte de un pedido que ve un vendedor: solo sus líneas y los datos de entrega. */
export interface Venta {
  subPedidoId: string;
  numero: string;
  fecha: string;
  estado: EstadoPedido;
  cliente: { nombres: string; telefono: string };
  direccionEntrega: { direccion: string; distrito: string; referencia: string | null };
  subtotal: number;
  items: ItemPedido[];
}

export interface Comprobante {
  pedidoId: string;
  tipo: 'BOLETA' | 'FACTURA';
  titulo: string;
  serie: string;
  numero: number;
  numeroCompleto: string;
  fechaEmision: string;
  cliente: { documento: string; nombre: string };
  operacionGravada: number;
  igv: number;
  total: number;
}

export interface Despacho {
  id: string;
  numeroPedido: string;
  subPedidoId: string;
  vendedorId: string | null;
  vendedor: string;
  estado: EstadoDespacho;
  actualizadoEn: string;
}

export interface DespachoPanel extends Despacho {
  correoCliente: string;
  direccion: { destinatario: string; direccion: string; distrito: string; telefono: string };
  puedeAvanzar: boolean;
  siguienteEstado: EstadoDespacho | null;
}

export interface Seguimiento {
  numero: string;
  despachos: Despacho[];
}

export interface Inventario {
  productoId: string;
  stock: number;
  stockMinimo: number;
  stockBajo: boolean;
}

export interface SolicitudVendedor {
  id: string;
  correo: string;
  razonSocial: string;
  ruc: string;
  telefono: string;
  tipo: TipoVendedor;
  estado: string;
  creadoEn: string;
  documentosRequeridos: string[];
}

export interface PerfilCliente {
  id: string;
  correo: string;
  nombres: string;
  documento: string;
  telefono: string;
}

export interface UsuarioSesion {
  id: string;
  correo: string;
  rol: Rol;
  nombre: string;
}

/** Resultado de una Server Action con formulario: errores por campo o éxito. */
export interface ResultadoFormulario {
  ok: boolean;
  mensaje?: string;
  errores?: Record<string, string>;
}
