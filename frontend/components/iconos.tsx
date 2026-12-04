// Íconos SVG propios (trazo de 1.8 px, 24 × 24). Heredan el color del texto.

type PropsIcono = React.SVGProps<SVGSVGElement> & { titulo?: string };

function Icono({ titulo, children, className = 'size-5', ...props }: PropsIcono & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={titulo ? undefined : true}
      role={titulo ? 'img' : undefined}
      {...props}
    >
      {titulo ? <title>{titulo}</title> : null}
      {children}
    </svg>
  );
}

export const IconoCarrito = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L21 8H6.2" />
    <circle cx="10" cy="20" r="1.3" />
    <circle cx="17" cy="20" r="1.3" />
  </Icono>
);

export const IconoBuscar = (p: PropsIcono) => (
  <Icono {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Icono>
);

export const IconoUsuario = (p: PropsIcono) => (
  <Icono {...p}>
    <circle cx="12" cy="8" r="3.8" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </Icono>
);

export const IconoMenu = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icono>
);

export const IconoCerrar = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icono>
);

export const IconoCamion = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M3 6.5h11v9H3zM14 9.5h3.6l3.4 3.4v2.6h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </Icono>
);

export const IconoEscudo = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M12 3 5 6v5.5c0 4.3 3 7.9 7 9.5 4-1.6 7-5.2 7-9.5V6z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </Icono>
);

export const IconoBilletera = (p: PropsIcono) => (
  <Icono {...p}>
    <rect x="3" y="6" width="18" height="13" rx="2.5" />
    <path d="M3 10h18M16 14.5h2" />
  </Icono>
);

export const IconoRecibo = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </Icono>
);

export const IconoCheck = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icono>
);

export const IconoAlerta = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M12 4 2.8 19.5h18.4z" />
    <path d="M12 10v4.2M12 17.2v.1" />
  </Icono>
);

export const IconoInfo = (p: PropsIcono) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5M12 7.8v.1" />
  </Icono>
);

export const IconoBasura = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />
  </Icono>
);

export const IconoMas = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icono>
);

export const IconoMenos = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M5 12h14" />
  </Icono>
);

export const IconoFlecha = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icono>
);

export const IconoImprimir = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M7 8V3.5h10V8M7 17H4.5V9.5a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5V17H17" />
    <path d="M7 14h10v6.5H7z" />
  </Icono>
);

export const IconoTienda = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16v.5a3 3 0 0 1-5.3 1.9A3 3 0 0 1 12 13a3 3 0 0 1-2.7-1.1A3 3 0 0 1 4 10z" />
    <path d="M5.5 13v7h13v-7M10 20v-4h4v4" />
  </Icono>
);

export const IconoCaja = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
  </Icono>
);

export const IconoGrafico = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M4 20V4M4 20h16" />
    <path d="M8 16v-4M12 16V8M16 16v-6" />
  </Icono>
);

export const IconoSalir = (p: PropsIcono) => (
  <Icono {...p}>
    <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" />
    <path d="M10 8l-4 4 4 4M6 12h10" />
  </Icono>
);

export const IconoChip = (p: PropsIcono) => (
  <Icono {...p}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <path d="M9.5 9.5h5v5h-5zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
  </Icono>
);
