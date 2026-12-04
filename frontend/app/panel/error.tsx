'use client';

import { ErrorVista } from '@/components/ErrorVista';

export default function ErrorPanel(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorVista {...props} titulo="No pudimos cargar esta sección del panel" />;
}
