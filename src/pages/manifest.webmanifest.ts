// Manifest mínimo: nombre e íconos cuando alguien agrega la web a la pantalla de inicio del celular.
import type { APIRoute } from 'astro';
import { sitio } from '../lib/contenido';
import { colores } from '../lib/tema';

export const GET: APIRoute = () => {
  const manifest = {
    name: sitio.nombre,
    short_name: sitio.nombre,
    lang: 'es-AR',
    start_url: '/',
    display: 'browser',
    background_color: colores['--pizarron'],
    theme_color: colores['--pizarron'],
    icons: [
      { src: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
