'use client';

import { useEffect, useState } from 'react';
import { BotonEnlace, Button } from '@/components/Button';
import { CartItem } from '@/components/CartItem';
import { IconoCarrito, IconoTienda } from '@/components/iconos';
import { ResumenTotales } from '@/components/ResumenTotales';
import { Aviso, EstadoVacio, Esqueleto } from '@/components/ui';
import { agruparPorVendedor, useCarrito } from '@/context/CartProvider';
import { hayLineasSinStock, useRefrescarCarrito, useTotales } from '@/context/useCompra';
import { calcularTotalesAccion } from '@/lib/acciones/tienda';
import { soles } from '@/lib/formato';

export function VistaCarrito() {
  const { items, cargado, cupon, guardarCupon, cantidadTotal } = useCarrito();
  const { avisos } = useRefrescarCarrito();
  const { totales, cargando, error, cuponInvalido, avisoCupon } = useTotales(items, cupon);
  const [avisoCuponQuitado, setAvisoCuponQuitado] = useState<string | null>(null);

  useEffect(() => {
    if (cuponInvalido) {
      setAvisoCuponQuitado(`Quitamos el cupón ${cupon}: ${avisoCupon ?? 'ya no es válido'}.`);
      guardarCupon(null);
    }
  }, [cuponInvalido, cupon, avisoCupon, guardarCupon]);

  if (!cargado) {
    return (
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]" role="status" aria-live="polite">
        <span className="sr-only">Cargando tu carrito…</span>
        <Esqueleto className="h-64" />
        <Esqueleto className="h-64" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-6">
        <EstadoVacio
          icono={<IconoCarrito className="size-7" />}
          titulo="Tu carrito está vacío"
          descripcion="Agrega procesadores, laptops, monitores o periféricos y vuelve aquí para comprar."
          accion={<BotonEnlace href="/productos">Ir al catálogo</BotonEnlace>}
        />
      </div>
    );
  }

  const grupos = agruparPorVendedor(items);
  const bloqueado = hayLineasSinStock(items);

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        {avisos.length ? (
          <Aviso tono="alerta" titulo="Actualizamos tu carrito">
            <ul className="list-disc space-y-0.5 pl-4">
              {avisos.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </Aviso>
        ) : null}
        {grupos.length > 1 ? (
          <Aviso tono="info">
            Tu pedido incluye productos de {grupos.length} vendedores. Tendrás un solo número de orden y cada vendedor despachará su parte.
          </Aviso>
        ) : null}
        {grupos.map((grupo) => (
          <section key={grupo.vendedor.id ?? 'nexocore'} className="rounded-2xl border border-borde bg-white px-4 shadow-tarjeta sm:px-5">
            <header className="flex items-center justify-between gap-3 border-b border-borde py-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                <IconoTienda className="size-4.5 text-marca-600" />
                Vendido por {grupo.vendedor.nombre}
              </h2>
              <p className="text-sm text-tinta-tenue">
                Subtotal <span className="font-semibold text-tinta tabular-nums">{soles(grupo.subtotal)}</span>
              </p>
            </header>
            <ul className="divide-y divide-borde">
              {grupo.items.map((item) => (
                <CartItem key={item.productoId} item={item} />
              ))}
            </ul>
          </section>
        ))}
        <BotonEnlace href="/productos" variante="fantasma">
          ← Seguir comprando
        </BotonEnlace>
      </div>

      <div className="space-y-4 lg:sticky lg:top-24">
        <FormularioCupon cupon={cupon} guardarCupon={guardarCupon} lineas={items.map((i) => ({ precioUnitario: i.precio, cantidad: i.cantidad }))} />
        {avisoCuponQuitado ? <Aviso tono="alerta">{avisoCuponQuitado}</Aviso> : null}
        {error ? <Aviso tono="peligro">{error}</Aviso> : null}
        <ResumenTotales totales={totales} cupon={totales?.cupon?.codigo ?? null} cargando={cargando} titulo={`Resumen (${cantidadTotal} ${cantidadTotal === 1 ? 'producto' : 'productos'})`}>
          {bloqueado ? (
            <p className="mb-3 text-sm text-peligro-600">Retira o ajusta los productos sin stock para continuar.</p>
          ) : null}
          {bloqueado ? (
            <Button tamano="lg" className="w-full" disabled>
              Continuar con la compra
            </Button>
          ) : (
            <BotonEnlace href="/checkout" tamano="lg" className="w-full">
              Continuar con la compra
            </BotonEnlace>
          )}
        </ResumenTotales>
      </div>
    </div>
  );
}

/** Cupón: si es válido se guarda y el total se recalcula; si no, se muestra el aviso y el total no cambia (HU-10 CA2). */
function FormularioCupon({
  cupon,
  guardarCupon,
  lineas,
}: {
  cupon: string | null;
  guardarCupon: (codigo: string | null) => void;
  lineas: Array<{ precioUnitario: number; cantidad: number }>;
}) {
  const [codigo, setCodigo] = useState('');
  const [mensaje, setMensaje] = useState<{ texto: string; ok: boolean } | null>(null);
  const [aplicando, setAplicando] = useState(false);

  const aplicar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    const valor = codigo.trim().toUpperCase();
    if (!valor) {
      setMensaje({ texto: 'Ingresa un código de cupón', ok: false });
      return;
    }
    setAplicando(true);
    try {
      const resultado = await calcularTotalesAccion(lineas, valor);
      if (resultado.ok && resultado.datos.cupon) {
        guardarCupon(resultado.datos.cupon.codigo);
        setMensaje({ texto: `Cupón ${resultado.datos.cupon.codigo} aplicado: ${resultado.datos.cupon.porcentaje} % de descuento`, ok: true });
        setCodigo('');
      } else {
        setMensaje({ texto: resultado.ok ? (resultado.datos.avisoCupon ?? 'Este cupón no es válido') : resultado.mensaje, ok: false });
      }
    } catch {
      setMensaje({ texto: 'No pudimos validar el cupón. Inténtalo de nuevo.', ok: false });
    } finally {
      setAplicando(false);
    }
  };

  return (
    <section className="rounded-2xl border border-borde bg-white p-5 shadow-tarjeta" aria-labelledby="titulo-cupon">
      <h2 id="titulo-cupon" className="font-titulo text-base font-semibold">
        Cupón de descuento
      </h2>
      {cupon ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-exito-50 px-3 py-2 text-sm">
          <span className="font-semibold text-exito-700">{cupon} aplicado</span>
          <button
            type="button"
            className="text-xs font-semibold text-tinta-suave underline-offset-2 hover:underline"
            onClick={() => {
              guardarCupon(null);
              setMensaje(null);
            }}
          >
            Quitar
          </button>
        </div>
      ) : (
        <form onSubmit={aplicar} className="mt-3 flex gap-2">
          <label htmlFor="codigo-cupon" className="sr-only">
            Código de cupón
          </label>
          <input
            id="codigo-cupon"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            maxLength={30}
            placeholder="Ej. NEXO10"
            autoComplete="off"
            aria-invalid={mensaje && !mensaje.ok ? true : undefined}
            aria-describedby="mensaje-cupon"
            className="h-11 min-w-0 flex-1 rounded-xl border border-borde px-3 text-sm uppercase placeholder:normal-case focus:border-marca-500 focus:ring-3 focus:ring-marca-100 focus:outline-none"
          />
          <Button type="submit" variante="secundario" cargando={aplicando}>
            Aplicar
          </Button>
        </form>
      )}
      <p id="mensaje-cupon" className="mt-2 min-h-5 text-sm" aria-live="polite">
        {mensaje ? <span className={mensaje.ok ? 'text-exito-700' : 'text-peligro-600'}>{mensaje.texto}</span> : null}
      </p>
    </section>
  );
}
