'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api, ErrorApi } from '@/lib/api-client';
import type { ResultadoFormulario } from '@/lib/tipos';
import { esUuid } from '@/lib/utilidades';
import { leerEspecificaciones, validarProducto } from '@/lib/validacion';

function texto(formulario: FormData, campo: string): string {
  return String(formulario.get(campo) ?? '');
}

function comoResultado(error: unknown): ResultadoFormulario {
  if (error instanceof ErrorApi) {
    return { ok: false, mensaje: error.message, errores: error.errores };
  }
  throw error;
}

export interface EstadoProducto extends ResultadoFormulario {
  valores?: Record<string, string>;
}

/**
 * Registra (POST /productos) o actualiza (PATCH /productos/{id}) un producto.
 * La API comprueba que el vendedor sea el dueño (403 si no lo es).
 */
export async function guardarProductoAccion(_previo: EstadoProducto, formulario: FormData): Promise<EstadoProducto> {
  const id = texto(formulario, 'id');
  const valores = {
    nombre: texto(formulario, 'nombre'),
    descripcion: texto(formulario, 'descripcion'),
    precio: texto(formulario, 'precio').trim(),
    stock: texto(formulario, 'stock').trim(),
    categoriaId: texto(formulario, 'categoriaId'),
    imagenUrl: texto(formulario, 'imagenUrl').trim(),
    especificaciones: texto(formulario, 'especificaciones'),
    activo: formulario.get('activo') ? 'on' : '',
    destacado: formulario.get('destacado') ? 'on' : '',
  };
  const errores = validarProducto(valores);
  const { especificaciones, error: errorEspecificaciones } = leerEspecificaciones(valores.especificaciones);
  if (errorEspecificaciones) errores.especificaciones = errorEspecificaciones;
  if (Object.keys(errores).length) {
    return { ok: false, errores, valores, mensaje: 'Revisa los campos marcados' };
  }

  const cuerpo = {
    nombre: valores.nombre.trim(),
    descripcion: valores.descripcion.trim(),
    precio: Number(valores.precio),
    stock: Number(valores.stock),
    categoriaId: valores.categoriaId,
    ...(valores.imagenUrl ? { imagenUrl: valores.imagenUrl } : {}),
    especificaciones,
    ...(id ? { activo: valores.activo === 'on' } : {}),
    ...(formulario.has('mostrarDestacado') ? { destacado: valores.destacado === 'on' } : {}),
  };

  try {
    if (id) {
      if (!esUuid(id)) return { ok: false, mensaje: 'Producto no válido', valores };
      await api.patch(`/productos/${id}`, cuerpo);
    } else {
      await api.post('/productos', cuerpo);
    }
  } catch (error) {
    if (error instanceof ErrorApi) {
      const mensaje = error.estado === 403 ? 'No puedes editar un producto de otro vendedor.' : error.message;
      return { ok: false, mensaje, errores: error.errores, valores };
    }
    throw error;
  }
  revalidatePath('/panel/productos');
  redirect(`/panel/productos?guardado=${id ? 'editado' : 'nuevo'}`);
}

/** PATCH /inventario/{productoId}: el administrador corrige el stock. */
export async function actualizarStockAccion(_previo: ResultadoFormulario, formulario: FormData): Promise<ResultadoFormulario> {
  const productoId = texto(formulario, 'productoId');
  const stock = Number(texto(formulario, 'stock'));
  if (!esUuid(productoId)) return { ok: false, mensaje: 'Producto no válido' };
  if (!Number.isInteger(stock) || stock < 0) return { ok: false, mensaje: 'El stock debe ser un entero mayor o igual a 0' };
  try {
    await api.patch(`/inventario/${productoId}`, { stock });
  } catch (error) {
    return comoResultado(error);
  }
  revalidatePath('/panel/inventario');
  return { ok: true, mensaje: 'Stock actualizado' };
}

/** PATCH /despachos/{id}/avanzar: solo avanza, nunca retrocede; 403 si es de otro vendedor (HU-22). */
export async function avanzarDespachoAccion(_previo: ResultadoFormulario, formulario: FormData): Promise<ResultadoFormulario> {
  const id = texto(formulario, 'id');
  if (!esUuid(id)) return { ok: false, mensaje: 'Despacho no válido' };
  try {
    await api.patch(`/despachos/${id}/avanzar`);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 403) {
      return { ok: false, mensaje: 'Este despacho está a cargo de otro vendedor; no puedes actualizarlo.' };
    }
    return comoResultado(error);
  }
  revalidatePath('/panel/despachos');
  return { ok: true };
}

/** PATCH /pedidos/{id}/verificar-pago: aprobar confirma el pedido; rechazar lo cancela (HU-21 CA4). */
export async function verificarPagoAccion(_previo: ResultadoFormulario, formulario: FormData): Promise<ResultadoFormulario> {
  const id = texto(formulario, 'id');
  const aprobado = texto(formulario, 'aprobado') === 'true';
  if (!esUuid(id)) return { ok: false, mensaje: 'Pedido no válido' };
  try {
    await api.patch(`/pedidos/${id}/verificar-pago`, { aprobado });
  } catch (error) {
    return comoResultado(error);
  }
  revalidatePath('/panel/pedidos');
  return { ok: true };
}

/** PATCH /vendedores/{id}/aprobar o /rechazar (HU-24). */
export async function resolverSolicitudAccion(_previo: ResultadoFormulario, formulario: FormData): Promise<ResultadoFormulario> {
  const id = texto(formulario, 'id');
  const decision = texto(formulario, 'decision') === 'aprobar' ? 'aprobar' : 'rechazar';
  if (!esUuid(id)) return { ok: false, mensaje: 'Solicitud no válida' };
  try {
    await api.patch(`/vendedores/${id}/${decision}`);
  } catch (error) {
    return comoResultado(error);
  }
  revalidatePath('/panel/vendedores');
  return { ok: true };
}
