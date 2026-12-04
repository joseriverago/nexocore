'use client';

import { useActionState, useState } from 'react';
import { BotonEnlace, Button } from '@/components/Button';
import { CampoFormulario } from '@/components/CampoFormulario';
import { Aviso } from '@/components/ui';
import { guardarProductoAccion, type EstadoProducto } from '@/lib/acciones/panel';
import type { Categoria, ProductoDetalle } from '@/lib/tipos';
import { leerEspecificaciones, validarProducto, type Errores } from '@/lib/validacion';

/** Formulario para registrar o editar un producto, con un mensaje junto a cada campo con error (HU-20 CA3). */
export function FormularioProducto({
  producto,
  categorias,
  puedeDestacar,
}: {
  producto: ProductoDetalle | null;
  categorias: Categoria[];
  puedeDestacar: boolean;
}) {
  const [estado, enviar, guardando] = useActionState(guardarProductoAccion, { ok: false } as EstadoProducto);
  const [erroresLocales, setErroresLocales] = useState<Errores | null>(null);
  const errores = erroresLocales ?? estado.errores ?? {};
  const v = estado.valores;

  const inicial = {
    nombre: v?.nombre ?? producto?.nombre ?? '',
    descripcion: v?.descripcion ?? producto?.descripcion ?? '',
    precio: v?.precio ?? (producto ? producto.precio.toFixed(2) : ''),
    stock: v?.stock ?? (producto ? String(producto.stock) : ''),
    categoriaId: v?.categoriaId ?? producto?.categoria.id ?? '',
    imagenUrl: v?.imagenUrl ?? producto?.imagenUrl ?? '',
    especificaciones: v?.especificaciones ?? (producto?.especificaciones ?? []).map((e) => `${e.nombre}: ${e.valor}`).join('\n'),
    activo: v ? v.activo === 'on' : (producto?.activo ?? true),
    destacado: v ? v.destacado === 'on' : (producto?.destacado ?? false),
  };

  const validarAntes = (evento: React.FormEvent<HTMLFormElement>) => {
    const datos = new FormData(evento.currentTarget);
    const leer = (campo: string) => String(datos.get(campo) ?? '');
    const encontrados = validarProducto({
      nombre: leer('nombre'),
      descripcion: leer('descripcion'),
      precio: leer('precio'),
      stock: leer('stock'),
      categoriaId: leer('categoriaId'),
      imagenUrl: leer('imagenUrl'),
    });
    const { error } = leerEspecificaciones(leer('especificaciones'));
    if (error) encontrados.especificaciones = error;
    if (Object.keys(encontrados).length) {
      evento.preventDefault();
      setErroresLocales(encontrados);
    } else {
      setErroresLocales(null);
    }
  };

  return (
    <form action={enviar} onSubmit={validarAntes} noValidate className="rounded-2xl border border-marca-200 bg-white p-5 shadow-tarjeta sm:p-6">
      <h2 className="font-titulo text-lg font-semibold">{producto ? `Editar «${producto.nombre}»` : 'Nuevo producto'}</h2>
      {estado.mensaje && !estado.ok && !erroresLocales ? (
        <Aviso tono="peligro" className="mt-4">
          {estado.mensaje}
        </Aviso>
      ) : null}
      {producto ? <input type="hidden" name="id" value={producto.id} /> : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <CampoFormulario etiqueta="Nombre" nombre="nombre" defaultValue={inicial.nombre} error={errores.nombre} maxLength={120} className="sm:col-span-2" />
        <CampoFormulario como="textarea" etiqueta="Descripción" nombre="descripcion" defaultValue={inicial.descripcion} error={errores.descripcion} maxLength={2000} rows={4} className="sm:col-span-2" />
        <CampoFormulario etiqueta="Precio (S/, con IGV)" nombre="precio" defaultValue={inicial.precio} error={errores.precio} inputMode="decimal" placeholder="0.00" />
        <CampoFormulario etiqueta="Stock" nombre="stock" type="number" min={0} step={1} defaultValue={inicial.stock} error={errores.stock} inputMode="numeric" />
        <CampoFormulario como="select" etiqueta="Categoría" nombre="categoriaId" defaultValue={inicial.categoriaId} error={errores.categoriaId}>
          <option value="">Elige una categoría</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </CampoFormulario>
        <CampoFormulario
          etiqueta="Imagen"
          nombre="imagenUrl"
          defaultValue={inicial.imagenUrl}
          error={errores.imagenUrl}
          opcional
          placeholder="https://… o /productos/…"
          ayuda="Si la dejas vacía, usamos la imagen de la categoría."
        />
        <CampoFormulario
          como="textarea"
          etiqueta="Especificaciones"
          nombre="especificaciones"
          defaultValue={inicial.especificaciones}
          error={errores.especificaciones}
          opcional
          rows={4}
          placeholder={'Núcleos: 6\nFrecuencia: 4.7 GHz'}
          ayuda="Una por línea, con el formato «Nombre: valor»."
          className="sm:col-span-2"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-5 text-sm">
        {producto ? (
          <label className="flex items-center gap-2">
            <input type="checkbox" name="activo" defaultChecked={inicial.activo} className="size-4 accent-marca-600" />
            Visible en el catálogo
          </label>
        ) : null}
        {puedeDestacar ? (
          <label className="flex items-center gap-2">
            <input type="hidden" name="mostrarDestacado" value="1" />
            <input type="checkbox" name="destacado" defaultChecked={inicial.destacado} className="size-4 accent-marca-600" />
            Mostrar en destacados del inicio
          </label>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <BotonEnlace href="/panel/productos" variante="secundario">
          Cancelar
        </BotonEnlace>
        <Button type="submit" cargando={guardando}>
          {producto ? 'Guardar cambios' : 'Registrar producto'}
        </Button>
      </div>
    </form>
  );
}
