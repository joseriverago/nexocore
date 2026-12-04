import { useId } from 'react';

const CONTROL =
  'block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-tinta placeholder:text-tinta-tenue ' +
  'transition-colors focus:outline-none focus:ring-3 disabled:bg-papel';

const SIN_ERROR = 'border-borde focus:border-marca-500 focus:ring-marca-100';
const CON_ERROR = 'border-peligro-500 focus:border-peligro-500 focus:ring-peligro-50';

interface PropsBase {
  etiqueta: string;
  nombre: string;
  error?: string;
  ayuda?: string;
  opcional?: boolean;
  className?: string;
}

type PropsInput = PropsBase & { como?: 'input' } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name' | 'className'>;
type PropsTextarea = PropsBase & { como: 'textarea' } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'name' | 'className'>;
type PropsSelect = PropsBase & { como: 'select' } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'name' | 'className'>;

/** Campo con su etiqueta, ayuda y el mensaje de error junto al campo (HU-09 CA1, HU-17 CA2, HU-20 CA3). */
export function CampoFormulario(props: PropsInput | PropsTextarea | PropsSelect) {
  const idGenerado = useId();
  const { etiqueta, nombre, error, ayuda, opcional, className = '', como = 'input', ...resto } = props;
  const id = `${nombre}-${idGenerado}`;
  const idDescripcion = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
  const comunes = {
    id,
    name: nombre,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': idDescripcion,
    className: `${CONTROL} ${error ? CON_ERROR : SIN_ERROR}`,
  };

  let control: React.ReactNode;
  if (como === 'textarea') {
    const atributos = resto as React.TextareaHTMLAttributes<HTMLTextAreaElement>;
    control = <textarea {...atributos} {...comunes} className={`${comunes.className} min-h-24`} />;
  } else if (como === 'select') {
    const atributos = resto as React.SelectHTMLAttributes<HTMLSelectElement>;
    control = <select {...atributos} {...comunes} />;
  } else {
    const atributos = resto as React.InputHTMLAttributes<HTMLInputElement>;
    control = <input {...atributos} {...comunes} />;
  }

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium text-tinta-suave">
        <span>{etiqueta}</span>
        {opcional ? <span className="text-xs font-normal text-tinta-tenue">Opcional</span> : null}
      </label>
      {control}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-peligro-600">
          {error}
        </p>
      ) : ayuda ? (
        <p id={`${id}-ayuda`} className="mt-1.5 text-xs text-tinta-tenue">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}
