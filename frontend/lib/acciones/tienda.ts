'use server';

import { api, consulta, ErrorApi } from '@/lib/api-client';
import type { Billetera, MedioPago, PedidoRegistrado, ProductoResumen, Seguimiento, Totales } from '@/lib/tipos';

export type Resultado<T> = { ok: true; datos: T } | { ok: false; estado: number; mensaje: string; errores?: Record<string, string>; detalle?: Record<string, unknown> };

function comoFallo(error: unknown): Resultado<never> {
  if (error instanceof ErrorApi) {
    const { message: _mensaje, errores, statusCode: _codigo, error: _tipo, ...detalle } = error.datos;
    return { ok: false, estado: error.estado, mensaje: error.message, errores, detalle };
  }
  throw error; // redirect() y errores inesperados siguen su curso
}

/** POST /caja/totales: subtotal, descuento, operación gravada, IGV y total (HU-10). */
export async function calcularTotalesAccion(
  items: Array<{ precioUnitario: number; cantidad: number }>,
  codigoCupon: string | null,
): Promise<Resultado<Totales>> {
  try {
    const datos = await api.post<Totales>('/caja/totales', {
      items: items.slice(0, 50),
      ...(codigoCupon ? { codigoCupon: codigoCupon.trim().slice(0, 30) } : {}),
    });
    return { ok: true, datos };
  } catch (error) {
    return comoFallo(error);
  }
}

/** Precios y stock vigentes de los productos del carrito. */
export async function refrescarProductosAccion(ids: string[]): Promise<Resultado<ProductoResumen[]>> {
  if (ids.length === 0) return { ok: true, datos: [] };
  try {
    const datos = await api.get<ProductoResumen[]>(`/productos${consulta({ ids: ids.slice(0, 200).join(',') })}`);
    return { ok: true, datos };
  } catch (error) {
    return comoFallo(error);
  }
}

export interface SolicitudPedido {
  datosCliente: { nombres: string; documento: string; correo: string; telefono: string };
  direccionEntrega: { direccion: string; distrito: string; referencia?: string };
  items: Array<{ productoId: string; cantidad: number }>;
  medioPago: MedioPago;
  billetera?: Billetera;
  codigoOperacion?: string;
  codigoCupon?: string;
}

/**
 * POST /pedidos con la sesión, si la hay (así la compra queda asociada al cliente).
 * Los precios los toma la API del catálogo; el navegador solo envía ids y cantidades.
 */
export async function registrarPedidoAccion(solicitud: SolicitudPedido): Promise<Resultado<PedidoRegistrado>> {
  try {
    const cuerpo: SolicitudPedido = {
      datosCliente: {
        nombres: solicitud.datosCliente.nombres.trim(),
        documento: solicitud.datosCliente.documento.trim(),
        correo: solicitud.datosCliente.correo.trim(),
        telefono: solicitud.datosCliente.telefono.trim(),
      },
      direccionEntrega: {
        direccion: solicitud.direccionEntrega.direccion.trim(),
        distrito: solicitud.direccionEntrega.distrito.trim(),
        ...(solicitud.direccionEntrega.referencia?.trim() ? { referencia: solicitud.direccionEntrega.referencia.trim() } : {}),
      },
      items: solicitud.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
      medioPago: solicitud.medioPago,
      ...(solicitud.medioPago === 'BILLETERA'
        ? { billetera: solicitud.billetera, codigoOperacion: solicitud.codigoOperacion?.trim() }
        : {}),
      ...(solicitud.codigoCupon ? { codigoCupon: solicitud.codigoCupon } : {}),
    };
    const datos = await api.post<PedidoRegistrado>('/pedidos', cuerpo);
    return { ok: true, datos };
  } catch (error) {
    return comoFallo(error);
  }
}

export interface EstadoSeguimiento {
  resultado: Seguimiento | null;
  mensaje: string | null;
  errores: Record<string, string>;
  numero: string;
  correo: string;
}

/** GET /seguimiento con el número de orden y el correo (HU-16). El correo no viaja en la URL de la página. */
export async function seguirPedidoAccion(_previo: EstadoSeguimiento, formulario: FormData): Promise<EstadoSeguimiento> {
  const numero = String(formulario.get('numero') ?? '').trim().toUpperCase();
  const correo = String(formulario.get('correo') ?? '').trim();
  const errores: Record<string, string> = {};
  if (!/^NC-[A-Z0-9]{4,16}$/.test(numero)) errores.numero = 'Ingresa tu número de orden, por ejemplo NC-7K3F9QX2';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) errores.correo = 'Ingresa el correo con el que compraste';
  if (Object.keys(errores).length) return { resultado: null, mensaje: null, errores, numero, correo };

  try {
    const resultado = await api.get<Seguimiento>(`/seguimiento${consulta({ numero, correo })}`, { conSesion: false });
    return { resultado, mensaje: null, errores: {}, numero, correo };
  } catch (error) {
    if (error instanceof ErrorApi) {
      const mensaje =
        error.estado === 404 || error.estado === 400
          ? 'Pedido no encontrado. Revisa el número de orden y el correo.'
          : error.message;
      return { resultado: null, mensaje, errores: {}, numero, correo };
    }
    throw error;
  }
}
