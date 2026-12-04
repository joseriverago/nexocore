'use server';

import { redirect } from 'next/navigation';
import { api, ErrorApi } from '@/lib/api-client';
import { destinoSegunRol, guardarSesion } from '@/lib/sesion';
import type { ResultadoFormulario, UsuarioSesion } from '@/lib/tipos';
import { validarRegistro, validarSolicitudVendedor } from '@/lib/validacion';

function texto(formulario: FormData, campo: string): string {
  return String(formulario.get(campo) ?? '');
}

export interface EstadoRegistro extends ResultadoFormulario {
  valores: Record<string, string>;
}

/** POST /clientes: crea la cuenta y deja la sesión iniciada (HU-17 CA1). */
export async function registrarClienteAccion(_previo: EstadoRegistro, formulario: FormData): Promise<EstadoRegistro> {
  const datos = {
    nombres: texto(formulario, 'nombres').trim(),
    documento: texto(formulario, 'documento').trim(),
    telefono: texto(formulario, 'telefono').trim(),
    correo: texto(formulario, 'correo').trim(),
    clave: texto(formulario, 'clave'),
  };
  const valores = { nombres: datos.nombres, documento: datos.documento, telefono: datos.telefono, correo: datos.correo };
  const errores = validarRegistro(datos);
  if (Object.keys(errores).length) {
    return { ok: false, errores, valores, mensaje: 'Revisa los campos marcados' };
  }

  let destino = '/';
  try {
    const sesion = await api.post<{ token: string; usuario: UsuarioSesion }>('/clientes', datos, { conSesion: false });
    await guardarSesion(sesion.token);
    destino = destinoSegunRol(sesion.usuario.rol, texto(formulario, 'siguiente'));
  } catch (error) {
    if (error instanceof ErrorApi) {
      return { ok: false, errores: error.errores, valores, mensaje: error.message };
    }
    throw error;
  }
  redirect(destino);
}

export interface EstadoSolicitud extends ResultadoFormulario {
  valores: Record<string, string>;
}

/** POST /vendedores: la solicitud queda PENDIENTE hasta que el administrador la apruebe (HU-23). */
export async function solicitarVendedorAccion(_previo: EstadoSolicitud, formulario: FormData): Promise<EstadoSolicitud> {
  const datos = {
    tipo: texto(formulario, 'tipo'),
    razonSocial: texto(formulario, 'razonSocial').trim(),
    ruc: texto(formulario, 'ruc').trim(),
    telefono: texto(formulario, 'telefono').trim(),
    correo: texto(formulario, 'correo').trim(),
    clave: texto(formulario, 'clave'),
  };
  const valores = { tipo: datos.tipo, razonSocial: datos.razonSocial, ruc: datos.ruc, telefono: datos.telefono, correo: datos.correo };
  const errores = validarSolicitudVendedor(datos);
  if (Object.keys(errores).length) {
    return { ok: false, errores, valores, mensaje: 'Revisa los campos marcados' };
  }
  try {
    const respuesta = await api.post<{ mensaje: string }>('/vendedores', datos, { conSesion: false });
    return { ok: true, mensaje: respuesta.mensaje, valores: {} };
  } catch (error) {
    if (error instanceof ErrorApi) {
      return { ok: false, errores: error.errores, valores, mensaje: error.message };
    }
    throw error;
  }
}
