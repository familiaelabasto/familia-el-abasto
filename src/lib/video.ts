// Videos de public/videos/: en el build se controla cuánto pesan.
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MB = 1024 * 1024;
const AVISO = 10 * MB;
/** Cloudflare no publica archivos de más de 25 MB (scripts/quitar-archivos-pesados.mjs los saca). */
const TOPE = 25 * MB;

const avisados = new Set<string>();
function avisar(mensaje: string) {
  if (!avisados.has(mensaje)) console.warn(`[video] ${mensaje}`);
  avisados.add(mensaje);
}

/** La ruta del video si se puede usar; '' si falta, no es mp4/webm o pesa demasiado. */
export function videoUsable(ruta: string): string {
  if (!ruta) return '';
  let limpia = ruta;
  try {
    limpia = decodeURIComponent(ruta);
  } catch {
    // Un "%" suelto en el nombre del archivo: se usa tal cual.
  }
  const archivo = join(process.cwd(), 'public', limpia);
  if (!ruta.startsWith('/') || !/\.(mp4|webm)$/i.test(ruta) || !existsSync(archivo)) {
    avisar(`${ruta} no es un video .mp4 o .webm de la web: se ve la foto.`);
    return '';
  }
  const peso = statSync(archivo).size;
  const enMb = `${(peso / MB).toFixed(1)} MB`;
  if (peso > TOPE) {
    avisar(`${ruta} pesa ${enMb}, más de 25 MB: no se usa, se ve la foto.`);
    return '';
  }
  if (peso > AVISO) avisar(`${ruta} pesa ${enMb}: conviene que pese menos de 8 MB.`);
  return ruta;
}
