'use client';

import { useActionState, useState } from 'react';
import { BotonEnlace, Button } from '@/components/Button';
import { CampoFormulario } from '@/components/CampoFormulario';
import { IconoCheck } from '@/components/iconos';
import { Aviso } from '@/components/ui';
import { solicitarVendedorAccion, type EstadoSolicitud } from '@/lib/acciones/cuentas';
import { validarSolicitudVendedor, type Errores } from '@/lib/validacion';

const INICIAL: EstadoSolicitud = { ok: false, valores: {} };

const TIPOS = [
  { valor: 'PYME', titulo: 'Pyme', detalle: 'Empresa con RUC 20' },
  { valor: 'EMPRENDEDOR', titulo: 'Emprendedor', detalle: 'Persona con negocio' },
  { valor: 'MARCA_EXTERNA', titulo: 'Marca', detalle: 'Fabricante o distribuidor' },
];

export function FormularioVendedor() {
  const [estado, enviar, enviando] = useActionState(solicitarVendedorAccion, INICIAL);
  const [erroresLocales, setErroresLocales] = useState<Errores | null>(null);
  const errores = erroresLocales ?? estado.errores ?? {};

  if (estado.ok) {
    return (
      <div className="rounded-3xl border border-borde bg-white p-8 text-center shadow-tarjeta">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-exito-50 text-exito-700">
          <IconoCheck className="size-7" />
        </div>
        <h2 className="mt-4 font-titulo text-xl font-bold">Solicitud enviada</h2>
        <p className="mt-2 text-sm text-tinta-suave">{estado.mensaje}</p>
        <p className="mt-1 text-sm text-tinta-tenue">Tu solicitud está pendiente de aprobación.</p>
        <BotonEnlace href="/" variante="secundario" className="mt-6">
          Volver a la tienda
        </BotonEnlace>
      </div>
    );
  }

  const validarAntes = (evento: React.FormEvent<HTMLFormElement>) => {
    const datos = new FormData(evento.currentTarget);
    const encontrados = validarSolicitudVendedor({
      tipo: String(datos.get('tipo') ?? ''),
      razonSocial: String(datos.get('razonSocial') ?? ''),
      ruc: String(datos.get('ruc') ?? ''),
      telefono: String(datos.get('telefono') ?? ''),
      correo: String(datos.get('correo') ?? ''),
      clave: String(datos.get('clave') ?? ''),
    });
    if (Object.keys(encontrados).length) {
      evento.preventDefault();
      setErroresLocales(encontrados);
    } else {
      setErroresLocales(null);
    }
  };

  return (
    <form action={enviar} onSubmit={validarAntes} noValidate className="space-y-5 rounded-3xl border border-borde bg-white p-6 shadow-tarjeta sm:p-8">
      <h2 className="font-titulo text-xl font-bold">Solicitud de cuenta de vendedor</h2>
      {estado.mensaje && !estado.ok && !erroresLocales ? <Aviso tono="peligro">{estado.mensaje}</Aviso> : null}

      <fieldset aria-describedby={errores.tipo ? 'error-tipo' : undefined}>
        <legend className="mb-2 text-sm font-medium text-tinta-suave">Tipo de vendedor</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {TIPOS.map((tipo) => (
            <label key={tipo.valor} className="flex cursor-pointer gap-2.5 rounded-xl border border-borde p-3 has-checked:border-marca-500 has-checked:bg-marca-50">
              <input type="radio" name="tipo" value={tipo.valor} defaultChecked={estado.valores.tipo === tipo.valor} className="mt-0.5 accent-marca-600" />
              <span>
                <span className="block text-sm font-semibold">{tipo.titulo}</span>
                <span className="block text-xs text-tinta-tenue">{tipo.detalle}</span>
              </span>
            </label>
          ))}
        </div>
        {errores.tipo ? (
          <p id="error-tipo" className="mt-1.5 text-sm text-peligro-600">
            {errores.tipo}
          </p>
        ) : null}
      </fieldset>

      <CampoFormulario etiqueta="Nombre o razón social del negocio" nombre="razonSocial" defaultValue={estado.valores.razonSocial} error={errores.razonSocial} maxLength={150} autoComplete="organization" />
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoFormulario etiqueta="RUC" nombre="ruc" defaultValue={estado.valores.ruc} error={errores.ruc} inputMode="numeric" maxLength={11} ayuda="11 dígitos" />
        <CampoFormulario etiqueta="Celular de contacto" nombre="telefono" defaultValue={estado.valores.telefono} error={errores.telefono} inputMode="tel" maxLength={9} placeholder="9XXXXXXXX" />
      </div>
      <CampoFormulario etiqueta="Correo para ingresar" nombre="correo" type="email" defaultValue={estado.valores.correo} error={errores.correo} autoComplete="email" maxLength={120} />
      <CampoFormulario etiqueta="Contraseña" nombre="clave" type="password" error={errores.clave} autoComplete="new-password" maxLength={72} ayuda="Al menos 8 caracteres." />
      <Button type="submit" tamano="lg" className="w-full" cargando={enviando}>
        Enviar solicitud
      </Button>
    </form>
  );
}
