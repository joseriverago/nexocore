'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { CampoFormulario } from '@/components/CampoFormulario';
import { Aviso } from '@/components/ui';
import type { Rol } from '@/lib/tipos';

function destinoSegunRol(rol: Rol, siguiente: string): string {
  const seguro = siguiente.startsWith('/') && !siguiente.startsWith('//') ? siguiente : '';
  if (seguro) {
    const esPanel = seguro.startsWith('/panel');
    if (esPanel && rol !== 'CLIENTE') return seguro;
    if (!esPanel && seguro !== '/ingresar') return seguro;
  }
  return rol === 'CLIENTE' ? '/' : '/panel';
}

/** Envía las credenciales a /api/sesion, que guarda el JWT en la cookie HttpOnly. */
export function FormularioIngreso({ siguiente }: { siguiente: string }) {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState<{ correo?: string; clave?: string }>({});
  const [mensaje, setMensaje] = useState<{ texto: string; tono: 'peligro' | 'alerta' } | null>(null);
  const [enviando, setEnviando] = useState(false);

  const ingresar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    const nuevos: typeof errores = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim())) nuevos.correo = 'Ingresa un correo válido';
    if (!clave) nuevos.clave = 'Ingresa tu contraseña';
    setErrores(nuevos);
    setMensaje(null);
    if (Object.keys(nuevos).length) return;

    setEnviando(true);
    try {
      const respuesta = await fetch('/api/sesion', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ correo: correo.trim(), clave }),
      });
      const datos = (await respuesta.json().catch(() => ({}))) as { usuario?: { rol: Rol }; mensaje?: string; motivo?: string };
      if (respuesta.ok && datos.usuario) {
        router.replace(destinoSegunRol(datos.usuario.rol, siguiente));
        router.refresh();
        return;
      }
      if (respuesta.status === 429) {
        setMensaje({ texto: datos.mensaje ?? 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.', tono: 'alerta' });
      } else if (datos.motivo === 'PENDIENTE' || datos.motivo === 'NO_HABILITADA') {
        setMensaje({ texto: datos.mensaje ?? 'Tu cuenta no está habilitada', tono: 'alerta' });
      } else {
        // Mensaje genérico: no revela si el correo existe (HU-19 CA2).
        setMensaje({ texto: datos.mensaje ?? 'Correo o contraseña incorrectos', tono: 'peligro' });
      }
      setClave('');
    } catch {
      setMensaje({ texto: 'No pudimos conectar con la tienda. Inténtalo de nuevo.', tono: 'peligro' });
    }
    setEnviando(false);
  };

  return (
    <form onSubmit={ingresar} noValidate className="mt-6 space-y-4">
      {mensaje ? <Aviso tono={mensaje.tono}>{mensaje.texto}</Aviso> : null}
      <CampoFormulario
        etiqueta="Correo electrónico"
        nombre="correo"
        type="email"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        error={errores.correo}
        autoComplete="email"
        maxLength={120}
      />
      <CampoFormulario
        etiqueta="Contraseña"
        nombre="clave"
        type="password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        error={errores.clave}
        autoComplete="current-password"
        maxLength={72}
      />
      <Button type="submit" tamano="lg" className="w-full" cargando={enviando}>
        Ingresar
      </Button>
    </form>
  );
}
