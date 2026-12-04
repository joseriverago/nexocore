/**
 * Imagen de un producto. Las imágenes de la semilla son SVG propios en /public/productos;
 * los vendedores pueden indicar una URL https. Se usa <img> para aceptar ambos casos sin
 * configurar dominios remotos.
 */
export function ImagenProducto({
  src,
  alt,
  className = '',
  prioridad = false,
}: {
  src: string;
  alt: string;
  className?: string;
  prioridad?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || '/productos/generico.svg'}
      alt={alt}
      loading={prioridad ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-full w-full object-contain ${className}`}
    />
  );
}
