'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useEffect } from 'react';
import { Button } from './Button';
import { IconoAlerta } from './iconos';

/** Error de carga de una vista con la opción de reintentar (HU-02 CA3). */
export function ErrorVista({
  error,
  reset,
  titulo = 'No pudimos cargar esta página',
}: {
  error: Error & { digest?: string };
  reset: () => void;
  titulo?: string;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const reintentar = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-peligro-50 text-peligro-600">
        <IconoAlerta className="size-7" />
      </div>
      <h1 className="font-titulo text-xl font-bold text-tinta">{titulo}</h1>
      <p className="mt-2 text-sm text-tinta-tenue">
        Hubo un problema al conectar con la tienda. Si la tienda estuvo inactiva unos minutos, puede tardar hasta un minuto en
        responder la primera vez.
      </p>
      <Button onClick={reintentar} className="mt-6">
        Reintentar
      </Button>
    </div>
  );
}
