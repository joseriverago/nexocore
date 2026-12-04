'use client';

import { ErrorVista } from '@/components/ErrorVista';

/** Error de carga del catálogo con la opción de reintentar (HU-02 CA3). */
export default function ErrorCatalogo(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorVista {...props} titulo="No pudimos cargar los productos" />;
}
