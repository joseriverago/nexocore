// Reglas de validación compartidas por los formularios del navegador y las Server Actions.
// Son las mismas que aplican los DTO de la API, que vuelve a validar cada solicitud.

export type Errores = Record<string, string>;

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CELULAR = /^9\d{8}$/;
const DOCUMENTO = /^(\d{8}|\d{11})$/;
const RUC = /^\d{11}$/;
const CODIGO_OPERACION = /^[A-Za-z0-9-]{4,30}$/;

function obligatorio(errores: Errores, campo: string, valor: string, mensaje: string, maximo?: number) {
  if (!valor.trim()) {
    errores[campo] = mensaje;
  } else if (maximo && valor.trim().length > maximo) {
    errores[campo] = `Máximo ${maximo} caracteres`;
  }
}

export interface DatosEntrega {
  nombres: string;
  documento: string;
  correo: string;
  telefono: string;
  direccion: string;
  distrito: string;
  referencia: string;
}

export function validarDatosEntrega(datos: DatosEntrega): Errores {
  const errores: Errores = {};
  obligatorio(errores, 'nombres', datos.nombres, 'Ingresa tus nombres y apellidos', 120);
  if (!DOCUMENTO.test(datos.documento.trim())) {
    errores.documento = 'Ingresa un DNI de 8 dígitos o un RUC de 11 dígitos';
  }
  if (!CORREO.test(datos.correo.trim())) {
    errores.correo = 'Ingresa un correo válido';
  }
  if (!CELULAR.test(datos.telefono.trim())) {
    errores.telefono = 'Ingresa un celular de 9 dígitos que empiece con 9';
  }
  obligatorio(errores, 'direccion', datos.direccion, 'Ingresa la dirección de entrega', 200);
  obligatorio(errores, 'distrito', datos.distrito, 'Ingresa el distrito', 80);
  if (datos.referencia.trim().length > 200) {
    errores.referencia = 'Máximo 200 caracteres';
  }
  return errores;
}

export function validarCodigoOperacion(codigo: string): string | null {
  if (!codigo.trim()) return 'Ingresa el código de operación';
  if (!CODIGO_OPERACION.test(codigo.trim())) return 'El código de operación tiene entre 4 y 30 letras o números';
  return null;
}

export interface DatosRegistro {
  nombres: string;
  documento: string;
  telefono: string;
  correo: string;
  clave: string;
}

export function validarRegistro(datos: DatosRegistro): Errores {
  const errores: Errores = {};
  obligatorio(errores, 'nombres', datos.nombres, 'Ingresa tus nombres y apellidos', 120);
  if (!DOCUMENTO.test(datos.documento.trim())) errores.documento = 'Ingresa un DNI de 8 dígitos o un RUC de 11 dígitos';
  if (!CELULAR.test(datos.telefono.trim())) errores.telefono = 'Ingresa un celular de 9 dígitos que empiece con 9';
  if (!CORREO.test(datos.correo.trim())) errores.correo = 'Ingresa un correo válido';
  if (datos.clave.length < 8) errores.clave = 'La contraseña debe tener al menos 8 caracteres';
  else if (datos.clave.length > 72) errores.clave = 'La contraseña es demasiado larga';
  return errores;
}

export interface DatosSolicitudVendedor {
  tipo: string;
  razonSocial: string;
  ruc: string;
  telefono: string;
  correo: string;
  clave: string;
}

export function validarSolicitudVendedor(datos: DatosSolicitudVendedor): Errores {
  const errores: Errores = {};
  if (!['PYME', 'EMPRENDEDOR', 'MARCA_EXTERNA'].includes(datos.tipo)) errores.tipo = 'Elige el tipo de vendedor';
  obligatorio(errores, 'razonSocial', datos.razonSocial, 'Ingresa el nombre o la razón social del negocio', 150);
  if (!RUC.test(datos.ruc.trim())) errores.ruc = 'El RUC debe tener 11 dígitos';
  if (!CELULAR.test(datos.telefono.trim())) errores.telefono = 'Ingresa un celular de 9 dígitos que empiece con 9';
  if (!CORREO.test(datos.correo.trim())) errores.correo = 'Ingresa un correo válido';
  if (datos.clave.length < 8) errores.clave = 'La contraseña debe tener al menos 8 caracteres';
  else if (datos.clave.length > 72) errores.clave = 'La contraseña es demasiado larga';
  return errores;
}

export interface DatosProductoFormulario {
  nombre: string;
  descripcion: string;
  precio: string;
  stock: string;
  categoriaId: string;
  imagenUrl: string;
}

export function validarProducto(datos: DatosProductoFormulario): Errores {
  const errores: Errores = {};
  obligatorio(errores, 'nombre', datos.nombre, 'Ingresa el nombre del producto', 120);
  obligatorio(errores, 'descripcion', datos.descripcion, 'Ingresa una descripción', 2000);
  const precio = Number(datos.precio);
  if (!datos.precio.trim() || Number.isNaN(precio)) errores.precio = 'Ingresa un precio válido';
  else if (precio <= 0) errores.precio = 'El precio debe ser mayor que cero';
  else if (!/^\d+(\.\d{1,2})?$/.test(datos.precio.trim())) errores.precio = 'Usa punto decimal y dos decimales como máximo';
  const stock = Number(datos.stock);
  if (!datos.stock.trim() || !Number.isInteger(stock)) errores.stock = 'El stock debe ser un número entero';
  else if (stock < 0) errores.stock = 'El stock no puede ser negativo';
  if (!datos.categoriaId) errores.categoriaId = 'Elige una categoría';
  if (datos.imagenUrl.trim() && !/^(\/[\w\-./]+|https:\/\/\S+)$/.test(datos.imagenUrl.trim())) {
    errores.imagenUrl = 'Ingresa una URL que empiece con https:// o una ruta que empiece con /';
  }
  return errores;
}

/** Convierte las líneas «Nombre: valor» del formulario en especificaciones. */
export function leerEspecificaciones(texto: string): { especificaciones: Array<{ nombre: string; valor: string }>; error?: string } {
  const especificaciones: Array<{ nombre: string; valor: string }> = [];
  const lineas = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const linea of lineas) {
    const separador = linea.indexOf(':');
    if (separador <= 0 || separador === linea.length - 1) {
      return { especificaciones, error: `Escribe cada especificación como «Nombre: valor» (revisa «${linea.slice(0, 40)}»)` };
    }
    especificaciones.push({ nombre: linea.slice(0, separador).trim(), valor: linea.slice(separador + 1).trim() });
  }
  if (especificaciones.length > 20) return { especificaciones, error: 'Máximo 20 especificaciones' };
  return { especificaciones };
}
