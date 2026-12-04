'use client';

import { useActionState } from 'react';
import { Button } from '@/components/Button';
import { CampoFormulario } from '@/components/CampoFormulario';
import { IconoCamion, IconoCheck } from '@/components/iconos';
import { Aviso } from '@/components/ui';
import { seguirPedidoAccion, type EstadoSeguimiento } from '@/lib/acciones/tienda';
import { ETIQUETA_DESPACHO, ORDEN_DESPACHO, fechaHora } from '@/lib/formato';
import type { Despacho } from '@/lib/tipos';

const INICIAL: EstadoSeguimiento = { resultado: null, mensaje: null, errores: {}, numero: '', correo: '' };

export function FormularioSeguimiento() {
  const [estado, enviar, consultando] = useActionState(seguirPedidoAccion, INICIAL);

  return (
    <div className="mt-8 space-y-6">
      <form action={enviar} noValidate className="grid gap-4 rounded-2xl border border-borde bg-white p-5 shadow-tarjeta sm:grid-cols-[1fr_1fr_auto] sm:items-start sm:p-6">
        <CampoFormulario
          etiqueta="Número de orden"
          nombre="numero"
          defaultValue={estado.numero}
          error={estado.errores.numero}
          placeholder="NC-XXXXXXXX"
          autoComplete="off"
          maxLength={20}
        />
        <CampoFormulario etiqueta="Correo" nombre="correo" type="email" defaultValue={estado.correo} error={estado.errores.correo} autoComplete="email" maxLength={120} />
        <Button type="submit" tamano="md" cargando={consultando} className="sm:mt-7">
          Consultar
        </Button>
      </form>

      {estado.mensaje ? <Aviso tono="peligro" titulo={estado.mensaje} /> : null}

      {estado.resultado ? (
        <section aria-labelledby="titulo-resultado" className="space-y-4">
          <h2 id="titulo-resultado" className="font-titulo text-lg font-semibold">
            Pedido <span className="text-marca-700">{estado.resultado.numero}</span>
          </h2>
          {estado.resultado.despachos.length > 1 ? (
            <p className="text-sm text-tinta-tenue">Tu pedido llega en {estado.resultado.despachos.length} despachos, uno por cada vendedor.</p>
          ) : null}
          {estado.resultado.despachos.map((despacho) => (
            <LineaDespacho key={despacho.id} despacho={despacho} />
          ))}
        </section>
      ) : null}
    </div>
  );
}

/** Estados registrado → en preparación → despachado → entregado (HU-16 CA1). */
function LineaDespacho({ despacho }: { despacho: Despacho }) {
  const actual = ORDEN_DESPACHO.indexOf(despacho.estado);
  return (
    <article className="rounded-2xl border border-borde bg-white p-5 shadow-tarjeta">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <IconoCamion className="size-4.5 text-marca-600" />
          Despacho de {despacho.vendedor}
        </p>
        <p className="text-xs text-tinta-tenue">Actualizado: {fechaHora(despacho.actualizadoEn)}</p>
      </div>
      <ol className="mt-5 grid grid-cols-4 gap-2">
        {ORDEN_DESPACHO.map((estado, indice) => {
          const hecho = indice <= actual;
          return (
            <li key={estado} className="flex flex-col items-center text-center" aria-current={indice === actual ? 'step' : undefined}>
              <div className="flex w-full items-center">
                <span className={`h-1 flex-1 rounded-full ${indice === 0 ? 'invisible' : hecho ? 'bg-marca-600' : 'bg-borde'}`} />
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    hecho ? 'bg-marca-600 text-white' : 'bg-borde text-tinta-tenue'
                  } ${indice === actual ? 'ring-4 ring-marca-100' : ''}`}
                >
                  {hecho ? <IconoCheck className="size-4" /> : indice + 1}
                </span>
                <span className={`h-1 flex-1 rounded-full ${indice === ORDEN_DESPACHO.length - 1 ? 'invisible' : indice < actual ? 'bg-marca-600' : 'bg-borde'}`} />
              </div>
              <span className={`mt-2 text-xs ${indice === actual ? 'font-semibold text-tinta' : 'text-tinta-tenue'}`}>{ETIQUETA_DESPACHO[estado]}</span>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
