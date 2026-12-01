// Fechas "desde / hasta" de lo que se prende y se apaga solo (el aviso destacado), con el día de Argentina.
// Lógica pura, sin contenido: se puede probar sola.

const ZONA = 'America/Argentina/Buenos_Aires';

/** El día en Argentina, como "yyyy-MM-dd". */
export function hoyEnArgentina(ahora: Date = new Date()): string {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(ahora);
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((p) => p.type === tipo)?.value ?? '';
  return `${parte('year')}-${parte('month')}-${parte('day')}`;
}

/** true si es una fecha "yyyy-MM-dd" que existe (2026-02-30 no). */
export function esFecha(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto);
}

/**
 * Si `hoy` cae entre `desde` y `hasta`, los dos días incluidos. Una fecha vacía es sin límite.
 * Una fecha mal escrita devuelve false: mejor no mostrar nada que dejar publicada una promo vencida.
 */
export function estaVigente(desde: string | null | undefined, hasta: string | null | undefined, hoy: string): boolean {
  const inicio = desde?.trim() ?? '';
  const fin = hasta?.trim() ?? '';
  if ((inicio && !esFecha(inicio)) || (fin && !esFecha(fin))) return false;
  // Con el formato yyyy-MM-dd, comparar los textos es comparar las fechas.
  return (!inicio || hoy >= inicio) && (!fin || hoy <= fin);
}
