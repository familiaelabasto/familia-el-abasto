// Medidas reales de las fotos de public/fotos/, leídas en el build.
// Así cada <img> lleva su width y height aunque el cliente suba una foto nueva desde el panel.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export interface Medidas {
  ancho: number;
  alto: number;
}

const cache = new Map<string, Promise<Medidas>>();

/**
 * Ancho y alto de una foto del sitio ("/fotos/salon.webp").
 * Si la foto es externa o no se puede leer, devuelve las medidas de respaldo.
 */
export function medidasDeFoto(ruta: string, respaldo: Medidas = { ancho: 1200, alto: 800 }): Promise<Medidas> {
  if (!ruta.startsWith('/')) return Promise.resolve(respaldo);
  let medidas = cache.get(ruta);
  if (!medidas) {
    const archivo = join(process.cwd(), 'public', decodeURIComponent(ruta.split(/[?#]/)[0]));
    medidas = existsSync(archivo)
      ? sharp(archivo)
          .metadata()
          .then((m) => (m.width && m.height ? { ancho: m.width, alto: m.height } : respaldo))
          .catch(() => respaldo)
      : Promise.resolve(respaldo);
    cache.set(ruta, medidas);
  }
  return medidas;
}
