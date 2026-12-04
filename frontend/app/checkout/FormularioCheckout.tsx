'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BotonEnlace, Button } from '@/components/Button';
import { CampoFormulario } from '@/components/CampoFormulario';
import { IconoBilletera, IconoCamion, IconoEscudo, IconoTienda } from '@/components/iconos';
import { ResumenTotales } from '@/components/ResumenTotales';
import { Aviso, Esqueleto } from '@/components/ui';
import { agruparPorVendedor, useCarrito } from '@/context/CartProvider';
import { hayLineasSinStock, useRefrescarCarrito, useTotales } from '@/context/useCompra';
import { registrarPedidoAccion, type SolicitudPedido } from '@/lib/acciones/tienda';
import { soles } from '@/lib/formato';
import type { PerfilCliente } from '@/lib/tipos';
import { validarCodigoOperacion, validarDatosEntrega, type DatosEntrega, type Errores } from '@/lib/validacion';

type OpcionPago = 'TARJETA' | 'YAPE' | 'PLIN' | 'CONTRA_ENTREGA';

const OPCIONES: Array<{ valor: OpcionPago; titulo: string; detalle: string }> = [
  { valor: 'TARJETA', titulo: 'Tarjeta de crédito o débito', detalle: 'Pagas en la página segura de Stripe (modo de prueba).' },
  { valor: 'YAPE', titulo: 'Yape', detalle: 'Escanea el QR y escribe el código de operación.' },
  { valor: 'PLIN', titulo: 'Plin', detalle: 'Escanea el QR y escribe el código de operación.' },
  { valor: 'CONTRA_ENTREGA', titulo: 'Pago contra entrega', detalle: 'Pagas al recibir tu pedido.' },
];

export function FormularioCheckout({ perfil, conSesion }: { perfil: PerfilCliente | null; conSesion: boolean }) {
  const router = useRouter();
  const { items, cargado, cupon } = useCarrito();
  const { avisos } = useRefrescarCarrito();
  const { totales, cargando: calculando, error: errorTotales } = useTotales(items, cupon);

  const [paso, setPaso] = useState<1 | 2>(1);
  const [datos, setDatos] = useState<DatosEntrega>({
    nombres: perfil?.nombres ?? '',
    documento: perfil?.documento ?? '',
    correo: perfil?.correo ?? '',
    telefono: perfil?.telefono ?? '',
    direccion: '',
    distrito: '',
    referencia: '',
  });
  const [errores, setErrores] = useState<Errores>({});
  const [medio, setMedio] = useState<OpcionPago | ''>('');
  const [codigoOperacion, setCodigoOperacion] = useState('');
  const [errorMedio, setErrorMedio] = useState<string | null>(null);
  const [errorCodigo, setErrorCodigo] = useState<string | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [productoConflicto, setProductoConflicto] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  // Guarda contra el doble clic: un solo pedido aunque se presione varias veces (HU-11 CA4).
  const enviandoRef = useRef(false);
  const tituloPaso = useRef<HTMLHeadingElement>(null);

  // Con el carrito vacío, el checkout dirige al carrito (HU-09 CA3).
  useEffect(() => {
    if (cargado && items.length === 0 && !enviandoRef.current) {
      router.replace('/carrito');
    }
  }, [cargado, items.length, router]);

  useEffect(() => {
    tituloPaso.current?.focus();
  }, [paso]);

  if (!cargado || items.length === 0) {
    return (
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]" role="status" aria-live="polite">
        <span className="sr-only">Cargando…</span>
        <Esqueleto className="h-96" />
        <Esqueleto className="h-72" />
      </div>
    );
  }

  const grupos = agruparPorVendedor(items);
  const sinStock = hayLineasSinStock(items);

  const cambiar = (campo: keyof DatosEntrega) => (evento: React.ChangeEvent<HTMLInputElement>) => {
    setDatos((d) => ({ ...d, [campo]: evento.target.value }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: '' }));
  };

  const continuar = (evento: React.FormEvent) => {
    evento.preventDefault();
    const nuevos = validarDatosEntrega(datos);
    setErrores(nuevos);
    const conError = Object.keys(nuevos);
    if (conError.length === 0) {
      setPaso(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Lleva el foco al primer campo con error para corregirlo de inmediato.
      document.querySelector<HTMLElement>(`[name="${conError[0]}"]`)?.focus();
    }
  };

  const confirmar = async () => {
    if (enviandoRef.current) return;
    setErrorEnvio(null);
    setProductoConflicto(null);

    if (!medio) {
      setErrorMedio('Elige un medio de pago para confirmar tu compra');
      return;
    }
    const esBilletera = medio === 'YAPE' || medio === 'PLIN';
    if (esBilletera) {
      const error = validarCodigoOperacion(codigoOperacion);
      setErrorCodigo(error);
      if (error) return;
    }
    if (sinStock) {
      setErrorEnvio('Hay productos sin stock en tu carrito. Ajústalos antes de confirmar.');
      return;
    }

    enviandoRef.current = true;
    setEnviando(true);
    const solicitud: SolicitudPedido = {
      datosCliente: { nombres: datos.nombres, documento: datos.documento, correo: datos.correo, telefono: datos.telefono },
      direccionEntrega: { direccion: datos.direccion, distrito: datos.distrito, referencia: datos.referencia },
      items: items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
      medioPago: esBilletera ? 'BILLETERA' : medio,
      ...(esBilletera ? { billetera: medio, codigoOperacion } : {}),
      ...(totales?.cupon ? { codigoCupon: totales.cupon.codigo } : {}),
    };

    try {
      const resultado = await registrarPedidoAccion(solicitud);
      if (resultado.ok) {
        if (resultado.datos.urlPago) {
          // Tarjeta: se paga en Stripe Checkout; Stripe vuelve a /pedido/[numero].
          window.location.assign(resultado.datos.urlPago);
        } else {
          router.push(`/pedido/${resultado.datos.numero}`);
        }
        return; // el botón sigue desactivado mientras se navega
      }

      const errs = resultado.errores ?? {};
      const deEntrega: Errores = {};
      for (const [clave, mensaje] of Object.entries(errs)) {
        const campo = clave.replace(/^(datosCliente|direccionEntrega)\./, '');
        if (campo in datos) deEntrega[campo] = mensaje;
      }
      if (Object.keys(deEntrega).length) {
        setErrores(deEntrega);
        setPaso(1);
      }
      if (errs.codigoOperacion) setErrorCodigo(errs.codigoOperacion);
      if (errs.medioPago) setErrorMedio(errs.medioPago);
      if (resultado.estado === 409 && typeof resultado.detalle?.productoId === 'string') {
        setProductoConflicto(resultado.detalle.productoId);
      }
      setErrorEnvio(resultado.mensaje);
    } catch {
      setErrorEnvio('No pudimos registrar tu pedido. Revisa tu conexión e inténtalo de nuevo.');
    }
    enviandoRef.current = false;
    setEnviando(false);
  };

  const productoConStock = productoConflicto ? items.find((i) => i.productoId === productoConflicto) : null;

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <ol className="flex items-center gap-2 text-sm" aria-label="Pasos de la compra">
          <PasoIndicador numero={1} texto="Datos de entrega" activo={paso === 1} completo={paso === 2} />
          <span className="h-px flex-1 bg-borde" aria-hidden />
          <PasoIndicador numero={2} texto="Revisión y pago" activo={paso === 2} completo={false} />
        </ol>

        {avisos.length ? (
          <Aviso tono="alerta" titulo="Actualizamos tu carrito">
            <ul className="list-disc space-y-0.5 pl-4">
              {avisos.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </Aviso>
        ) : null}

        {paso === 1 ? (
          <form onSubmit={continuar} noValidate className="rounded-2xl border border-borde bg-white p-5 shadow-tarjeta sm:p-6">
            <h2 ref={tituloPaso} tabIndex={-1} className="font-titulo text-lg font-semibold outline-none">
              Datos de contacto y entrega
            </h2>
            {!conSesion ? (
              <p className="mt-1 text-sm text-tinta-tenue">
                Estás comprando como invitado.{' '}
                <Link href="/ingresar?siguiente=/checkout" className="font-semibold text-marca-700 hover:underline">
                  Ingresa
                </Link>{' '}
                para guardar la compra en tu historial.
              </p>
            ) : perfil ? (
              <p className="mt-1 text-sm text-tinta-tenue">Completamos tus datos con los de tu cuenta. Puedes cambiarlos.</p>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <CampoFormulario etiqueta="Nombres y apellidos" nombre="nombres" value={datos.nombres} onChange={cambiar('nombres')} error={errores.nombres} autoComplete="name" maxLength={120} className="sm:col-span-2" />
              <CampoFormulario
                etiqueta="DNI o RUC"
                nombre="documento"
                value={datos.documento}
                onChange={cambiar('documento')}
                error={errores.documento}
                inputMode="numeric"
                maxLength={11}
                ayuda="Con DNI emitimos boleta; con RUC, factura."
              />
              <CampoFormulario etiqueta="Celular" nombre="telefono" value={datos.telefono} onChange={cambiar('telefono')} error={errores.telefono} inputMode="tel" autoComplete="tel-national" maxLength={9} placeholder="9XXXXXXXX" />
              <CampoFormulario etiqueta="Correo electrónico" nombre="correo" type="email" value={datos.correo} onChange={cambiar('correo')} error={errores.correo} autoComplete="email" maxLength={120} className="sm:col-span-2" ayuda="Te servirá para seguir tu pedido." />
              <CampoFormulario etiqueta="Dirección de entrega" nombre="direccion" value={datos.direccion} onChange={cambiar('direccion')} error={errores.direccion} autoComplete="street-address" maxLength={200} placeholder="Av., calle, número, dpto." className="sm:col-span-2" />
              <CampoFormulario etiqueta="Distrito" nombre="distrito" value={datos.distrito} onChange={cambiar('distrito')} error={errores.distrito} maxLength={80} placeholder="Ej. Miraflores" />
              <CampoFormulario etiqueta="Referencia" nombre="referencia" value={datos.referencia} onChange={cambiar('referencia')} error={errores.referencia} maxLength={200} opcional placeholder="Ej. Frente al parque" />
            </div>
            {Object.values(errores).some(Boolean) ? (
              <p className="mt-4 text-sm text-peligro-600" role="alert">
                Revisa los campos marcados para continuar.
              </p>
            ) : null}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <BotonEnlace href="/carrito" variante="fantasma">
                ← Volver al carrito
              </BotonEnlace>
              <Button type="submit" tamano="lg">
                Continuar al pago
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <section className="rounded-2xl border border-borde bg-white p-5 shadow-tarjeta sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 ref={tituloPaso} tabIndex={-1} className="font-titulo text-lg font-semibold outline-none">
                  Revisa tu pedido
                </h2>
                <button type="button" onClick={() => setPaso(1)} className="text-sm font-semibold text-marca-700 hover:underline" disabled={enviando}>
                  Editar datos
                </button>
              </div>
              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-papel p-3">
                  <p className="text-xs font-semibold text-tinta-tenue uppercase">Contacto</p>
                  <p className="mt-1 font-medium">{datos.nombres}</p>
                  <p className="text-tinta-suave">
                    {datos.documento.length === 11 ? 'RUC' : 'DNI'} {datos.documento} · {datos.telefono}
                  </p>
                  <p className="text-tinta-suave">{datos.correo}</p>
                </div>
                <div className="rounded-xl bg-papel p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-tinta-tenue uppercase">
                    <IconoCamion className="size-4" /> Entrega
                  </p>
                  <p className="mt-1 font-medium">{datos.direccion}</p>
                  <p className="text-tinta-suave">{datos.distrito}</p>
                  {datos.referencia ? <p className="text-tinta-suave">Ref.: {datos.referencia}</p> : null}
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {grupos.map((grupo) => (
                  <div key={grupo.vendedor.id ?? 'nexocore'} className={`rounded-xl border ${grupo.items.some((i) => i.productoId === productoConflicto) ? 'border-peligro-500' : 'border-borde'}`}>
                    <div className="flex items-center justify-between gap-3 border-b border-borde px-4 py-2.5 text-sm">
                      <p className="flex items-center gap-2 font-semibold">
                        <IconoTienda className="size-4 text-marca-600" />
                        {grupo.vendedor.nombre}
                      </p>
                      <p className="text-tinta-tenue">
                        Subtotal <span className="font-semibold text-tinta tabular-nums">{soles(grupo.subtotal)}</span>
                      </p>
                    </div>
                    <ul className="divide-y divide-borde text-sm">
                      {grupo.items.map((item) => (
                        <li key={item.productoId} className={`flex justify-between gap-3 px-4 py-2.5 ${item.productoId === productoConflicto ? 'bg-peligro-50' : ''}`}>
                          <span className="min-w-0">
                            <span className="font-medium">{item.cantidad} ×</span> {item.nombre}
                          </span>
                          <span className="shrink-0 tabular-nums">{soles(Math.round(item.precio * item.cantidad * 100) / 100)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <fieldset className="rounded-2xl border border-borde bg-white p-5 shadow-tarjeta sm:p-6" aria-describedby={errorMedio ? 'error-medio' : undefined}>
              <legend className="sr-only">Medio de pago</legend>
              <h2 className="font-titulo text-lg font-semibold">Medio de pago</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {OPCIONES.map((opcion) => (
                  <label
                    key={opcion.valor}
                    className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                      medio === opcion.valor ? 'border-marca-500 bg-marca-50 ring-2 ring-marca-200' : 'border-borde hover:border-marca-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="medio"
                      value={opcion.valor}
                      checked={medio === opcion.valor}
                      onChange={() => {
                        setMedio(opcion.valor);
                        setErrorMedio(null);
                        setErrorCodigo(null);
                      }}
                      disabled={enviando}
                      className="mt-1 size-4 accent-marca-600"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-tinta">{opcion.titulo}</span>
                      <span className="mt-0.5 block text-xs text-tinta-tenue">{opcion.detalle}</span>
                    </span>
                  </label>
                ))}
              </div>
              {errorMedio ? (
                <p id="error-medio" className="mt-3 text-sm text-peligro-600" role="alert">
                  {errorMedio}
                </p>
              ) : null}

              {medio === 'YAPE' || medio === 'PLIN' ? (
                <div className="mt-5 grid gap-5 rounded-xl border border-dashed border-marca-300 bg-marca-50/50 p-4 sm:grid-cols-[10rem_1fr]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pago-qr.svg" alt={`Código QR de ${medio === 'YAPE' ? 'Yape' : 'Plin'} de NexoCore`} className="mx-auto size-40 rounded-xl bg-white p-2 shadow-tarjeta" />
                  <div className="space-y-3">
                    <p className="text-sm text-tinta-suave">
                      Escanea el QR con {medio === 'YAPE' ? 'Yape' : 'Plin'} y paga{' '}
                      <span className="font-semibold text-tinta">{totales ? soles(totales.total) : '…'}</span> a <span className="font-semibold">NexoCore S.A.C.</span> Luego escribe el código de operación que aparece en tu constancia.
                    </p>
                    <CampoFormulario
                      etiqueta="Código de operación"
                      nombre="codigoOperacion"
                      value={codigoOperacion}
                      onChange={(e) => {
                        setCodigoOperacion(e.target.value);
                        if (errorCodigo) setErrorCodigo(null);
                      }}
                      error={errorCodigo ?? undefined}
                      maxLength={30}
                      autoComplete="off"
                      placeholder="Ej. 08451236"
                      disabled={enviando}
                    />
                    <p className="text-xs text-tinta-tenue">Demostración: el pago es simulado. El administrador verificará el código antes de confirmar el pedido.</p>
                  </div>
                </div>
              ) : null}
              {medio === 'TARJETA' ? (
                <p className="mt-4 flex items-start gap-2 text-sm text-tinta-suave">
                  <IconoEscudo className="mt-0.5 size-4.5 shrink-0 text-marca-600" />
                  Te llevaremos a Stripe para pagar. En modo de prueba usa la tarjeta 4242 4242 4242 4242, una fecha futura y cualquier CVC.
                </p>
              ) : null}
              {medio === 'CONTRA_ENTREGA' ? (
                <p className="mt-4 flex items-start gap-2 text-sm text-tinta-suave">
                  <IconoBilletera className="mt-0.5 size-4.5 shrink-0 text-marca-600" />
                  Tu pedido se confirma de inmediato y pagas al recibirlo.
                </p>
              ) : null}
            </fieldset>
          </div>
        )}
      </div>

      <div className="space-y-4 lg:sticky lg:top-24">
        {errorTotales ? <Aviso tono="peligro">{errorTotales}</Aviso> : null}
        <ResumenTotales totales={totales} cupon={totales?.cupon?.codigo ?? null} cargando={calculando} titulo="Total de tu compra">
          {paso === 2 ? (
            <div className="space-y-3">
              {errorEnvio ? (
                <Aviso tono="peligro" titulo="No pudimos registrar tu pedido">
                  <p>{errorEnvio}</p>
                  {productoConStock ? (
                    <p className="mt-1">
                      Corrige «{productoConStock.nombre}» en el{' '}
                      <Link href="/carrito" className="font-semibold underline">
                        carrito
                      </Link>
                      .
                    </p>
                  ) : null}
                </Aviso>
              ) : null}
              <Button tamano="lg" className="w-full" onClick={confirmar} cargando={enviando} disabled={enviando || !totales || calculando}>
                {enviando ? 'Procesando…' : 'Confirmar compra'}
              </Button>
              <p className="text-center text-xs text-tinta-tenue">Al confirmar aceptas que es una tienda de demostración.</p>
            </div>
          ) : (
            <p className="text-xs text-tinta-tenue">Completa tus datos para elegir el medio de pago.</p>
          )}
        </ResumenTotales>
      </div>
    </div>
  );
}

function PasoIndicador({ numero, texto, activo, completo }: { numero: number; texto: string; activo: boolean; completo: boolean }) {
  return (
    <li className="flex items-center gap-2" aria-current={activo ? 'step' : undefined}>
      <span
        className={`grid size-7 place-items-center rounded-full text-xs font-bold ${
          activo ? 'bg-marca-600 text-white' : completo ? 'bg-voltio-300 text-marca-950' : 'bg-borde text-tinta-tenue'
        }`}
      >
        {completo ? '✓' : numero}
      </span>
      <span className={activo ? 'font-semibold text-tinta' : 'text-tinta-tenue'}>{texto}</span>
    </li>
  );
}
