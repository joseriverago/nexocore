import { ValueTransformer } from 'typeorm';

/** PostgreSQL devuelve los numeric como texto; este transformador los vuelve number. */
export const decimal: ValueTransformer = {
  to: (valor?: number | null) => valor,
  from: (valor?: string | null) => (valor === null || valor === undefined ? valor : Number(valor)),
};

/** Redondea un importe a dos decimales. */
export function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Minúsculas y sin tildes, para buscar sin distinguir mayúsculas ni tildes. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

// Palabras que no ayudan a encontrar un producto («tarjeta de video» busca «tarjeta» y «video»).
const PALABRAS_VACIAS = new Set([
  'a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'lo', 'los', 'mi', 'o', 'para', 'por', 'que', 'sin',
  'su', 'tu', 'u', 'un', 'una', 'unas', 'unos', 'y',
]);

/**
 * Separa lo que escribió el cliente en palabras normalizadas, sin repetidas ni palabras vacías:
 * «Tarjeta de video RTX 4060» → ["tarjeta", "video", "rtx", "4060"]. Como máximo 8 palabras.
 * Si no queda ninguna («%%%», «de la»), no hay nada que buscar.
 */
export function palabrasDeBusqueda(texto: string): string[] {
  const palabras = normalizar(texto)
    .split(/\s+/)
    .map((p) => p.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''))
    .filter((p) => p && !PALABRAS_VACIAS.has(p));
  return [...new Set(palabras)].slice(0, 8);
}

/** Convierte un nombre en un fragmento de URL: «Tarjeta RTX 4060» → «tarjeta-rtx-4060». */
export function aSlug(texto: string): string {
  return normalizar(texto)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Escapa los comodines de LIKE para que el texto del usuario se busque literalmente. */
export function escaparLike(texto: string): string {
  return texto.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export function esUuid(valor: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);
}
