// Corre después del build (postbuild). Cloudflare rechaza la publicación entera si un archivo pesa
// más de 25 MB, así que se sacan de dist/. La web ya no los usa (src/lib/video.ts).
import { readdirSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const TOPE = 25 * 1024 * 1024;

for (const nombre of readdirSync('dist', { recursive: true })) {
  const archivo = join('dist', nombre);
  const info = statSync(archivo);
  if (info.isFile() && info.size > TOPE) {
    rmSync(archivo);
    console.warn(`[publicación] Se sacó ${archivo}: pesa más de 25 MB.`);
  }
}
