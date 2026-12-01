// Canal RSS del blog: lo usan lectores de noticias y los bots para enterarse de las notas nuevas.
// Necesita el dominio cargado en el panel: sin dominio queda con links relativos al sitio de ejemplo.
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { sitio } from '../../lib/contenido';
import { obtenerNotas } from '../../lib/publicaciones';

export const GET: APIRoute = async ({ site }) => {
  const notas = site ? await obtenerNotas() : [];
  return rss({
    title: `Blog de ${sitio.nombre}`,
    description: `Novedades, recetas e historias de ${sitio.nombre}, en ${sitio.ciudad}.`,
    site: site ?? 'http://localhost',
    trailingSlash: false,
    customData: '<language>es-AR</language>',
    items: notas.map((nota) => ({
      title: nota.data.titulo,
      description: nota.data.descripcion,
      pubDate: nota.data.fecha,
      link: `/blog/${nota.id}`,
    })),
  });
};
