// Fotos de public/fotos/: medidas reales y versiones .webp achicadas, leídas y armadas en el build.
// El cliente sube la foto desde el panel tal como la tiene; el original no se toca y la web usa
// las versiones de /img/ (las genera src/pages/img/[nombre].webp.ts).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export interface Medidas {
  ancho: number;
  alto: number;
}

export interface Variante {
  /** Nombre del archivo en /img/, sin ".webp". */
  nombre: string;
  /** Ruta del original en disco. */
  archivo: string;
  ancho: number;
}

const CARPETA_PUBLICA = join(process.cwd(), 'public');
const ANCHOS = [160, 320, 480, 800, 1200, 1600];
const ANCHO_MAXIMO = 1920;
const PESO_DE_AVISO = 2 * 1024 * 1024;
const EXTENSIONES = /\.(webp|jpe?g|png|avif)$/i;

const cache = new Map<string, Promise<Medidas | null>>();

/** Archivo en disco de una ruta del sitio ("/fotos/salon.webp"), o null si es externa o no existe. */
function archivoDe(ruta: string): string | null {
  if (!ruta.startsWith('/') || ruta.startsWith('//')) return null;
  let limpia = ruta.split(/[?#]/)[0];
  try {
    limpia = decodeURIComponent(limpia);
  } catch {
    // Un "%" suelto en el nombre del archivo: se usa tal cual.
  }
  const archivo = join(CARPETA_PUBLICA, limpia);
  return existsSync(archivo) ? archivo : null;
}

/** Medidas como se ve la foto (las del celu vienen giradas con un dato EXIF), o null si no se puede leer. */
function leerMedidas(archivo: string): Promise<Medidas | null> {
  let medidas = cache.get(archivo);
  if (!medidas) {
    medidas = sharp(archivo)
      .metadata()
      .then((m) => (m.autoOrient?.width && m.autoOrient.height ? { ancho: m.autoOrient.width, alto: m.autoOrient.height } : null))
      .catch(() => null);
    cache.set(archivo, medidas);
  }
  return medidas;
}

/**
 * Ancho y alto de una foto del sitio.
 * Si la foto es externa o no se puede leer, devuelve las medidas de respaldo.
 */
export async function medidasDeFoto(ruta: string, respaldo: Medidas = { ancho: 1200, alto: 800 }): Promise<Medidas> {
  const archivo = archivoDe(ruta);
  return (archivo && (await leerMedidas(archivo))) || respaldo;
}

/**
 * "/fotos/Salón nuevo.JPG" -> "salon-nuevo-jpg-1a2b3c". El final sale del nombre original: así "a b.jpg"
 * y "a-b.jpg", o dos nombres hechos solo de emojis, no se pisan.
 */
function nombreDeVariante(archivo: string): string {
  const relativa = archivo.slice(join(CARPETA_PUBLICA, 'fotos').length + 1);
  const legible = relativa
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const huella = createHash('sha1').update(relativa).digest('hex').slice(0, 6);
  return `${legible}-${huella}`;
}

async function variantesDeArchivo(archivo: string): Promise<Variante[]> {
  if (!archivo.startsWith(join(CARPETA_PUBLICA, 'fotos')) || !EXTENSIONES.test(archivo)) return [];
  const medidas = await leerMedidas(archivo);
  if (!medidas) return [];
  // Nunca se agranda: el tope es el ancho del original.
  const tope = Math.min(medidas.ancho, ANCHO_MAXIMO);
  const nombre = nombreDeVariante(archivo);
  return [...ANCHOS.filter((a) => a < tope), tope].map((ancho) => ({ nombre: `${nombre}-${ancho}`, archivo, ancho }));
}

/**
 * `src` y `srcset` para un <img> de una foto del sitio. Las externas (o ilegibles) quedan como están.
 * Acompañar siempre de `sizes`, `width` y `height`.
 */
export async function fotoAdaptable(ruta: string): Promise<{ src: string; srcset?: string }> {
  const archivo = archivoDe(ruta);
  const variantes = archivo ? await variantesDeArchivo(archivo) : [];
  if (!variantes.length) return { src: ruta };
  const url = (v: Variante) => `/img/${v.nombre}.webp`;
  const porDefecto = variantes.filter((v) => v.ancho <= 1200).at(-1) ?? variantes[0];
  return { src: url(porDefecto), srcset: variantes.map((v) => `${url(v)} ${v.ancho}w`).join(', ') };
}

/**
 * Agranda cada medida de `sizes` cuando la caja recorta la foto: "100vw" con una foto 2,7:1 en una caja
 * 16:9 pasa a "calc(100vw * 1.52)".
 */
export function sizesConRecorte(sizes: string, proporcion: number, recorte?: number): string {
  const factor = recorte ? Math.round((proporcion / recorte) * 100) / 100 : 1;
  if (!(factor > 1)) return sizes;
  return sizes
    .split(',')
    .map((parte) => parte.trim().replace(/(\S+)$/, `calc($1 * ${factor})`))
    .join(', ');
}

/** `sizes` de la foto de la portada: en el celu la caja es más alta que ancha (cerca de 2:3). */
export function sizesDePortada(proporcion: number): string {
  return `(max-width: 47.99rem) ${Math.max(100, Math.round((proporcion / 0.65) * 100))}vw, 100vw`;
}

/** Todas las versiones a generar. Avisa en la consola del build si una foto original pesa demasiado. */
export async function todasLasVariantes(): Promise<Variante[]> {
  const carpeta = join(CARPETA_PUBLICA, 'fotos');
  if (!existsSync(carpeta)) return [];
  const archivos = readdirSync(carpeta, { recursive: true, encoding: 'utf8' })
    .map((a) => join(carpeta, a))
    .filter((a) => EXTENSIONES.test(a) && statSync(a).isFile())
    .sort();
  for (const archivo of archivos) {
    const peso = statSync(archivo).size;
    if (peso > PESO_DE_AVISO) {
      console.warn(
        `[fotos] ${archivo.slice(CARPETA_PUBLICA.length)} pesa ${(peso / 1024 / 1024).toFixed(1)} MB. ` +
          'La web usa versiones achicadas, pero conviene subir fotos más livianas.',
      );
    }
  }
  return (await Promise.all(archivos.map(variantesDeArchivo))).flat();
}

/** Agrega srcset a las fotos del sitio que van dentro del texto de una nota o página (HTML ya armado). */
export async function fotosAdaptablesEnHtml(html: string, sizes: string): Promise<string> {
  const etiquetas = [...new Set(html.match(/<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/g) ?? [])];
  for (const etiqueta of etiquetas) {
    const ruta = etiqueta.match(/\ssrc="(\/fotos\/[^"]+)"/)?.[1];
    if (!ruta || /\ssrcset=/.test(etiqueta)) continue;
    const { src, srcset } = await fotoAdaptable(ruta);
    if (!srcset) continue;
    const { ancho, alto } = await medidasDeFoto(ruta);
    const limpia = etiqueta.replace(/\s(src|width|height|loading|decoding)="[^"]*"/g, '').replace(/\s*\/?>$/, '');
    const nueva = `${limpia} src="${src}" srcset="${srcset}" sizes="${sizes}" width="${ancho}" height="${alto}" loading="lazy" decoding="async">`;
    html = html.split(etiqueta).join(nueva);
  }
  return html;
}
