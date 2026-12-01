// Acceso a las páginas y notas del blog que crea el admin.
// Los borradores nunca se publican.
import { getCollection, type CollectionEntry } from 'astro:content';
import { sitio, mostrar } from './contenido';
import { rutaDeCarta } from './carta';

export type Pagina = CollectionEntry<'paginas'>;
export type Nota = CollectionEntry<'blog'>;

/**
 * Rutas que ya usa el sitio. Una página del admin no puede llamarse así,
 * porque taparía (o quedaría tapada por) una ruta fija. /cartas va en el QR impreso.
 * También quedan reservadas las cartas de los locales (su cartaSlug, ej. "las-barricas-del-abasto").
 */
export const RUTAS_RESERVADAS = new Set([
  'cartas', 'menus', 'menu', 'qr', 'carta', 'barricas', 'blog', 'fotos', 'fuentes', 'og', 'img', '404',
  'sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt', 'manifest.webmanifest',
  ...sitio.locales.flatMap((local) => rutaDeCarta(local.cartaSlug)?.slice(1) ?? []),
]);

export async function obtenerPaginas(): Promise<Pagina[]> {
  const paginas = await getCollection('paginas', ({ data }) => !data.borrador && !!mostrar(data.titulo));
  for (const pagina of paginas) {
    if (RUTAS_RESERVADAS.has(pagina.id) || pagina.id.includes('/')) {
      throw new Error(
        `La página "${pagina.data.titulo}" (archivo ${pagina.id}.md) usa una dirección reservada. ` +
          'Cambiale el nombre al archivo desde el panel.',
      );
    }
  }
  const limpias = paginas.map((pagina) => ({
    ...pagina,
    data: {
      ...pagina.data,
      descripcion: mostrar(pagina.data.descripcion),
      imagen: mostrar(pagina.data.imagen),
      imagenAlt: mostrar(pagina.data.imagenAlt),
    },
  }));
  return limpias.sort((a, b) => a.data.orden - b.data.orden || a.data.titulo.localeCompare(b.data.titulo, 'es'));
}

/**
 * Notas publicadas, de la más nueva a la más vieja. Los datos pendientes (entre corchetes) no salen:
 * una nota sin título confirmado no se publica, y un resumen o texto de foto pendiente queda vacío.
 */
export async function obtenerNotas(): Promise<Nota[]> {
  const publicadas = await getCollection('blog', ({ data }) => !data.borrador && !!mostrar(data.titulo));
  const notas = publicadas.map((nota) => ({
    ...nota,
    data: {
      ...nota.data,
      descripcion: mostrar(nota.data.descripcion),
      imagen: mostrar(nota.data.imagen),
      imagenAlt: mostrar(nota.data.imagenAlt),
    },
  }));
  for (const nota of notas) {
    if (/^\d+$/.test(nota.id)) {
      throw new Error(
        `La nota "${nota.data.titulo}" (archivo ${nota.id}.md) usa un número como dirección, que está reservado ` +
          'para las páginas del blog. Cambiale el nombre al archivo desde el panel.',
      );
    }
  }
  return notas.sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime());
}

export const NOTAS_POR_PAGINA = 12;

/** "/blog", "/blog/2", ... */
export function rutaDePaginaDelBlog(pagina: number): string {
  return pagina > 1 ? `/blog/${pagina}` : '/blog';
}

/** Minutos que lleva leer el texto (unas 200 palabras por minuto), mínimo 1. */
export function minutosDeLectura(cuerpo: string | undefined): number {
  const texto = (cuerpo ?? '').replace(/<[^>]*>/g, ' ').replace(/\]\([^)]*\)/g, ']');
  const palabras = texto.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(palabras / 200));
}

export function formatearFecha(fecha: Date): string {
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(fecha);
}

/** Fecha en formato AAAA-MM-DD, para el atributo datetime y los datos estructurados. */
export function fechaISO(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

/**
 * Devuelve el link listo para usar, o '' si es una ruta del sitio que no existe (evita mandar a un 404).
 * Los links externos (https://...), las anclas (#contacto) y tel:/mailto: pasan tal cual.
 */
export async function linkExistente(link: string): Promise<string> {
  const limpio = link.trim().replace(/(.)\/$/, '$1');
  if (!limpio.startsWith('/')) return limpio;
  const [paginas, notas] = await Promise.all([obtenerPaginas(), obtenerNotas()]);
  const rutas = new Set([
    '/',
    '/cartas',
    ...sitio.locales.flatMap((l) => rutaDeCarta(l.cartaSlug) ?? []),
    ...paginas.map((p) => `/${p.id}`),
    ...(notas.length ? ['/blog', ...notas.map((n) => `/blog/${n.id}`)] : []),
  ]);
  return rutas.has(limpio.split('#')[0]) ? limpio : '';
}
