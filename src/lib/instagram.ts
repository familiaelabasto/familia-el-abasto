// Últimas publicaciones de Instagram, traídas al publicar desde un feed JSON de Behold (behold.so).
//
// GET BEHOLD_FEED_URL (https://feeds.behold.so/<id>)
//   v2: { username, posts: [...] } · v1: [...] o { media: [...] }
//   Cada posteo: permalink, mediaType (IMAGE | VIDEO | CAROUSEL_ALBUM), sizes.{small,medium,large,full}
//   con { mediaUrl (webp), width, height }; en los videos, sizes es la miniatura. prunedCaption = texto sin hashtags.
//
// Solo se consulta en el build de producción (ver traerExternos en entorno.ts).
// Si falta la URL, Behold no responde o no hay posteos, se usan las fotos manuales del panel.
// Nunca corta el build: solo avisa en la consola.
import { inicio, mostrar } from './contenido';
import { variable, pedirJson, motivo, traerExternos, esVistaPrevia } from './entorno';

export interface Imagen {
  url: string;
  ancho: number;
  alto: number;
}

export interface Posteo {
  link: string;
  /** La imagen más chica que alcanza para la grilla. */
  imagen: Imagen;
  /** Tamaños más grandes, para pantallas de alta densidad (srcset). */
  tamanos: Imagen[];
  alt: string;
}

export interface Publicaciones {
  /** true si no hay nada real y es vista previa: se muestra la muestra ilustrada (la lista va vacía). */
  muestra: boolean;
  deInstagram: boolean;
  posteos: Posteo[];
}

interface TamanoDeBehold {
  mediaUrl?: string;
  width?: number;
  height?: number;
}
interface PosteoDeBehold {
  permalink?: string;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  caption?: string;
  prunedCaption?: string;
  altText?: string;
  sizes?: Partial<Record<'small' | 'medium' | 'large' | 'full', TamanoDeBehold>>;
}

const soloHttps = (v: string | undefined) => (v && /^https:\/\//.test(v.trim()) ? v.trim() : '');
const LADO = 400;

/** Texto para el alt: el que puso la cuenta o la primera oración del posteo, corto. */
function altDe(p: PosteoDeBehold, cuenta: string): string {
  const texto = (p.altText || p.prunedCaption || p.caption || '').replace(/\s+/g, ' ').trim();
  if (!texto) return `Publicación de Instagram de ${cuenta}`;
  const corto = texto.length > 140 ? `${texto.slice(0, 137).replace(/\s+\S*$/, '')}…` : texto;
  return corto;
}

function imagenesDe(p: PosteoDeBehold): Imagen[] {
  const tamanos = (['small', 'medium', 'large'] as const)
    .map((k) => p.sizes?.[k])
    .filter((t): t is TamanoDeBehold => !!t && !!soloHttps(t.mediaUrl) && !!t.width && !!t.height)
    .map((t) => ({ url: soloHttps(t.mediaUrl), ancho: t.width!, alto: t.height! }));
  if (tamanos.length) return tamanos;
  // Feeds viejos sin sizes: la miniatura en los videos, la foto en el resto.
  const url = soloHttps(p.mediaType === 'VIDEO' ? p.thumbnailUrl : p.mediaUrl);
  return url ? [{ url, ancho: LADO, alto: LADO }] : [];
}

function manuales(cantidad: number): Publicaciones {
  const posteos = (inicio.instagram.manuales ?? [])
    .map((m) => ({ link: soloHttps(mostrar(m.link)), foto: mostrar(m.foto), alt: mostrar(m.fotoAlt) }))
    .filter((m) => m.link && m.foto)
    .slice(0, cantidad)
    .map((m) => ({ link: m.link, imagen: { url: m.foto, ancho: LADO, alto: LADO }, tamanos: [], alt: m.alt || 'Publicación de Instagram' }));
  return { muestra: false, deInstagram: false, posteos };
}

let enCurso: Promise<Publicaciones> | undefined;

/** Posteos para la principal: los de Behold si se puede, si no los manuales. Una sola consulta por build. */
export function obtenerPublicaciones(): Promise<Publicaciones> {
  enCurso ??= traerPublicaciones().then(conMuestra);
  return enCurso;
}

/** Sin nada real y fuera de producción, la sección se ve como muestra. Apagada desde el panel, no. */
function conMuestra(datos: Publicaciones): Publicaciones {
  const muestra = inicio.instagram.mostrar !== false && !datos.posteos.length && esVistaPrevia();
  return muestra ? { ...datos, muestra } : datos;
}

async function traerPublicaciones(): Promise<Publicaciones> {
  const cantidad = Math.max(1, Math.round(Number(inicio.instagram.cantidad) || 6));
  if (inicio.instagram.mostrar === false) return { muestra: false, deInstagram: false, posteos: [] };
  if (!traerExternos()) {
    console.info('[instagram] Vista previa/local: se usan las fotos manuales (Behold solo se consulta al publicar main).');
    return manuales(cantidad);
  }

  const url = variable('BEHOLD_FEED_URL');
  if (!url) return manuales(cantidad);
  if (!/^https:\/\//.test(url)) {
    console.warn('[instagram] BEHOLD_FEED_URL no empieza con https://: se usan las fotos manuales.');
    return manuales(cantidad);
  }

  try {
    const feed = (await pedirJson(url)) as PosteoDeBehold[] | { username?: string; posts?: PosteoDeBehold[]; media?: PosteoDeBehold[] };
    const lista = Array.isArray(feed) ? feed : (feed.posts ?? feed.media ?? []);
    const cuenta = (!Array.isArray(feed) && feed.username) || 'la familia El Abasto';
    const posteos = lista
      .map((p) => {
        const [imagen, ...tamanos] = imagenesDe(p);
        return { link: soloHttps(p.permalink), imagen, tamanos, alt: altDe(p, cuenta) };
      })
      .filter((p): p is Posteo => !!p.link && !!p.imagen)
      .slice(0, cantidad);
    if (!posteos.length) {
      console.warn('[instagram] El feed de Behold vino sin posteos: se usan las fotos manuales.');
      return manuales(cantidad);
    }
    return { muestra: false, deInstagram: true, posteos };
  } catch (error) {
    console.warn(`[instagram] No se pudo traer el feed de Behold (${motivo(error)}). Se usan las fotos manuales.`);
    return manuales(cantidad);
  }
}
