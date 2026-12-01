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

/**
 * ¿`hoy` cae en la temporada? A diferencia del aviso, necesita las dos fechas. Si "hasta" es anterior
 * a "desde" (15/12 al 06/01 cargado con el mismo año), termina al año siguiente.
 */
export function estaEnTemporada(desde: string | undefined, hasta: string | undefined, hoy: string): boolean {
  const inicio = desde?.trim() ?? '';
  let fin = hasta?.trim() ?? '';
  if (!esFecha(inicio) || !esFecha(fin)) return false;
  if (fin < inicio) fin = `${Number(inicio.slice(0, 4)) + 1}${fin.slice(4)}`;
  return hoy >= inicio && hoy <= fin;
}

/** La primera temporada de la lista que está en fecha. Un nombre entre corchetes la deja apagada. */
export function temporadaVigente<T extends { nombre?: string; desde?: string; hasta?: string }>(
  temporadas: T[],
  hoy: string,
): T | undefined {
  return temporadas.find((t) => !t.nombre?.trim().startsWith('[') && estaEnTemporada(t.desde, t.hasta, hoy));
}
