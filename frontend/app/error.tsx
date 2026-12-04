'use client';

import { ErrorVista } from '@/components/ErrorVista';

export default function ErrorGeneral(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorVista {...props} />;
}
