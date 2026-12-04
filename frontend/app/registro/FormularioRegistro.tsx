'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/Button';
import { CampoFormulario } from '@/components/CampoFormulario';
import { Aviso } from '@/components/ui';
import { registrarClienteAccion, type EstadoRegistro } from '@/lib/acciones/cuentas';
import { validarRegistro, type Errores } from '@/lib/validacion';

const INICIAL: EstadoRegistro = { ok: false, valores: {} };

/** Valida en el navegador antes de enviar; la API vuelve a validar (correo repetido, formato). */
export function FormularioRegistro({ siguiente }: { siguiente: string }) {
  const [estado, enviar, enviando] = useActionState(registrarClienteAccion, INICIAL);
  const [erroresLocales, setErroresLocales] = useState<Errores | null>(null);
  const errores = erroresLocales ?? estado.errores ?? {};

  const validarAntes = (evento: React.FormEvent<HTMLFormElement>) => {
    const datos = new FormData(evento.currentTarget);
    const encontrados = validarRegistro({
      nombres: String(datos.get('nombres') ?? ''),
      documento: String(datos.get('documento') ?? ''),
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
    <form action={enviar} onSubmit={validarAntes} noValidate className="mt-6 space-y-4">
      {estado.mensaje && !estado.ok && !erroresLocales ? <Aviso tono="peligro">{estado.mensaje}</Aviso> : null}
      <input type="hidden" name="siguiente" value={siguiente} />
      <CampoFormulario etiqueta="Nombres y apellidos" nombre="nombres" defaultValue={estado.valores.nombres} error={errores.nombres} autoComplete="name" maxLength={120} />
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoFormulario etiqueta="DNI o RUC" nombre="documento" defaultValue={estado.valores.documento} error={errores.documento} inputMode="numeric" maxLength={11} />
        <CampoFormulario etiqueta="Celular" nombre="telefono" defaultValue={estado.valores.telefono} error={errores.telefono} inputMode="tel" maxLength={9} placeholder="9XXXXXXXX" />
      </div>
      <CampoFormulario etiqueta="Correo electrónico" nombre="correo" type="email" defaultValue={estado.valores.correo} error={errores.correo} autoComplete="email" maxLength={120} />
      <CampoFormulario
        etiqueta="Contraseña"
        nombre="clave"
        type="password"
        error={errores.clave}
        autoComplete="new-password"
        maxLength={72}
        ayuda="Al menos 8 caracteres."
      />
      <Button type="submit" tamano="lg" className="w-full" cargando={enviando}>
        Crear cuenta
      </Button>
    </form>
  );
}
