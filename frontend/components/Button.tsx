import Link from 'next/link';

type Variante = 'primario' | 'secundario' | 'fantasma' | 'peligro' | 'acento';
type Tamano = 'sm' | 'md' | 'lg';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-500 ' +
  'disabled:cursor-not-allowed disabled:opacity-55 aria-disabled:cursor-not-allowed aria-disabled:opacity-55';

const VARIANTES: Record<Variante, string> = {
  primario: 'bg-marca-600 text-white hover:bg-marca-700 shadow-sm',
  secundario: 'border border-borde bg-white text-tinta hover:border-marca-300 hover:bg-marca-50',
  fantasma: 'text-marca-700 hover:bg-marca-50',
  peligro: 'bg-peligro-600 text-white hover:bg-peligro-700',
  acento: 'bg-voltio-300 text-marca-950 hover:bg-voltio-400',
};

const TAMANOS: Record<Tamano, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export function clasesBoton(variante: Variante = 'primario', tamano: Tamano = 'md', extra = ''): string {
  return `${BASE} ${VARIANTES[variante]} ${TAMANOS[tamano]} ${extra}`.trim();
}

type PropsBoton = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  tamano?: Tamano;
  cargando?: boolean;
};

/** Botón de la tienda. Con `cargando` se desactiva y muestra un indicador. */
export function Button({ variante, tamano, cargando = false, className = '', children, disabled, type = 'button', ...props }: PropsBoton) {
  return (
    <button
      type={type}
      className={clasesBoton(variante, tamano, className)}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...props}
    >
      {cargando ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />
      ) : null}
      {children}
    </button>
  );
}

type PropsEnlace = React.ComponentProps<typeof Link> & { variante?: Variante; tamano?: Tamano };

/** Enlace con apariencia de botón. */
export function BotonEnlace({ variante, tamano, className = '', ...props }: PropsEnlace) {
  return <Link className={clasesBoton(variante, tamano, className)} {...props} />;
}
