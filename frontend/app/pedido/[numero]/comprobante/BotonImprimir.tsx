'use client';

import { Button } from '@/components/Button';
import { IconoImprimir } from '@/components/iconos';

/** Abre el diálogo del navegador para imprimir o guardar en PDF (HU-14 CA2). */
export function BotonImprimir() {
  return (
    <Button onClick={() => window.print()} className="print:hidden">
      <IconoImprimir className="size-4.5" />
      Imprimir o guardar PDF
    </Button>
  );
}
