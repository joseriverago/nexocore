'use client';

import { useActionState } from 'react';
import type { ResultadoFormulario } from '@/lib/tipos';
import { Button } from './Button';

type Accion = (previo: ResultadoFormulario, formulario: FormData) => Promise<ResultadoFormulario>;

/** Botón que ejecuta una Server Action del panel y muestra el error si la API la rechaza. */
export function BotonAccion({
  accion,
  campos,
  texto,
  variante = 'primario',
  confirmar,
  className = '',
}: {
  accion: Accion;
  campos: Record<string, string>;
  texto: string;
  variante?: 'primario' | 'secundario' | 'peligro' | 'acento' | 'fantasma';
  confirmar?: string;
  className?: string;
}) {
  const [estado, enviar, pendiente] = useActionState(accion, { ok: false });

  return (
    <form
      action={enviar}
      onSubmit={(evento) => {
        if (confirmar && !window.confirm(confirmar)) evento.preventDefault();
      }}
      className={className}
    >
      {Object.entries(campos).map(([nombre, valor]) => (
        <input key={nombre} type="hidden" name={nombre} value={valor} />
      ))}
      <Button type="submit" variante={variante} tamano="sm" cargando={pendiente}>
        {texto}
      </Button>
      {!estado.ok && estado.mensaje ? (
        <p className="mt-1.5 max-w-xs text-xs text-peligro-600" role="alert">
          {estado.mensaje}
        </p>
      ) : null}
    </form>
  );
}
