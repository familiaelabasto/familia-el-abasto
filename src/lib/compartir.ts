// Imágenes para compartir en redes y WhatsApp (og:image), de 1200×630.
// Se arman en el build (src/pages/og/[nombre].jpg.ts) a partir de las fotos de public/fotos/:
// cada foto tiene su versión /og/<nombre>.jpg. Las páginas sin foto usan la imagen por defecto.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { sitio, esPendiente } from './contenido';

export const ANCHO_OG = 1200;
export const ALTO_OG = 630;
/** Nombre de la imagen por defecto: /og/familia-el-abasto.jpg (foto del salón con el logo). */
export const OG_POR_DEFECTO = 'familia-el-abasto';

const CARPETA_FOTOS = join(process.cwd(), 'public', 'fotos');
const EXTENSIONES = /\.(webp|jpe?g|png|avif)$/i;

/** Logos del grupo y de los locales: no son fotos para compartir (recortados a 1200×630 quedan mal). */
function logos(): Set<string> {
  return new Set(
    [sitio.logo, ...sitio.locales.map((l) => l.logo)]
      .filter((l) => !esPendiente(l))
      .map((l) => l.trim().replace(/^\/fotos\//, '')),
  );
}

/** Fotos de public/fotos/ que tienen versión para compartir: { nombre sin extensión → archivo }. */
export function fotosParaCompartir(): Map<string, string> {
  const fotos = new Map<string, string>();
  if (!existsSync(CARPETA_FOTOS)) return fotos;
  const sinVersion = logos();
  for (const archivo of readdirSync(CARPETA_FOTOS).sort()) {
    const nombre = archivo.replace(EXTENSIONES, '');
    if (nombre === archivo || nombre === OG_POR_DEFECTO || sinVersion.has(archivo) || fotos.has(nombre)) continue;
    fotos.set(nombre, join(CARPETA_FOTOS, archivo));
  }
  return fotos;
}

/** Foto del salón (o la primera foto de un local) para armar la imagen por defecto. */
export function fotoPorDefecto(): string | undefined {
  const foto = sitio.locales.map((l) => l.foto).find((f) => !esPendiente(f));
  return foto ? join(process.cwd(), 'public', foto.trim()) : undefined;
}

/** Logo del grupo (public/...), para la imagen por defecto. */
export function logoDelGrupo(): string | undefined {
  return esPendiente(sitio.logo) ? undefined : join(process.cwd(), 'public', sitio.logo.trim());
}

/**
 * Imagen para compartir de una página: la versión 1200×630 de su foto si es de /fotos/,
 * y si no (sin foto o foto externa), la imagen por defecto.
 */
export function imagenParaCompartir(foto: string | undefined, alt: string | undefined) {
  const ruta = (foto ?? '').trim();
  const nombre = ruta.startsWith('/fotos/') ? ruta.slice('/fotos/'.length).replace(EXTENSIONES, '') : '';
  const propia = nombre && !nombre.includes('/') && fotosParaCompartir().has(nombre);
  return {
    ruta: `/og/${propia ? nombre : OG_POR_DEFECTO}.jpg`,
    ancho: ANCHO_OG,
    alto: ALTO_OG,
    alt: (propia && alt?.trim()) || (propia ? sitio.nombre : `${sitio.nombre}, ${sitio.ciudad}`),
  };
}
