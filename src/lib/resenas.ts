// Reseñas de Google de cada local, traídas al publicar (Places API New).
//
// GET https://places.googleapis.com/v1/places/{googlePlaceId}?languageCode=es
//   X-Goog-Api-Key: GOOGLE_PLACES_API_KEY
//   X-Goog-FieldMask: rating,userRatingCount,reviews,googleMapsUri
//
// Solo se consulta en el build de producción (ver traerExternos en entorno.ts).
// Si falta la clave, Google no responde o no hay reseñas que sirvan, se usan las manuales del panel.
// Nunca corta el build: solo avisa en la consola.
//
// No se publican como AggregateRating/Review en el JSON-LD: Google no muestra estrellas
// de reseñas propias del negocio y puede tomarlo como marcado engañoso.
import { sitio, inicio, mostrar, type Local } from './contenido';
import { variable, pedirJson, motivo, traerExternos, esVistaPrevia } from './entorno';

export interface Resena {
  autor: string;
  fotoAutor: string;
  linkAutor: string;
  estrellas: number;
  texto: string;
  /** "hace 2 semanas", tal como lo da Google. '' en las manuales. */
  fecha: string;
  local: string;
  /** Link a la reseña (o al local) en Google. */
  linkGoogle: string;
}

/** Promedio y cantidad de reseñas de un local en Google. */
export interface ResumenDeLocal {
  local: string;
  promedio: number;
  cantidad: number;
  linkGoogle: string;
}

export interface Resenas {
  /** true si no hay nada real y es vista previa: se muestra la muestra ilustrada (la lista va vacía). */
  muestra: boolean;
  /** true si vienen de Google; false si son las manuales del panel. */
  deGoogle: boolean;
  resenas: Resena[];
  resumenes: ResumenDeLocal[];
}

/** Lo que usamos de la respuesta de Places API (New). */
interface LugarDeGoogle {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: {
    rating?: number;
    relativePublishTimeDescription?: string;
    googleMapsUri?: string;
    text?: { text?: string };
    originalText?: { text?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  }[];
}

const API = 'https://places.googleapis.com/v1/places/';
const CAMPOS = 'rating,userRatingCount,reviews,googleMapsUri';

const numero = (v: unknown, porDefecto: number) => (typeof v === 'number' && Number.isFinite(v) ? v : porDefecto);
const soloHttps = (v: string | undefined) => (v && /^https:\/\//.test(v) ? v : '');

async function lugarDeGoogle(local: Local, clave: string): Promise<{ local: Local; lugar: LugarDeGoogle } | null> {
  const id = mostrar(local.googlePlaceId);
  if (!id) return null;
  try {
    const lugar = (await pedirJson(`${API}${encodeURIComponent(id)}?languageCode=es`, {
      headers: { 'X-Goog-Api-Key': clave, 'X-Goog-FieldMask': CAMPOS },
    })) as LugarDeGoogle;
    return { local, lugar };
  } catch (error) {
    console.warn(`[reseñas] Google no devolvió las reseñas de ${local.nombre} (${motivo(error)}). Se usan las manuales.`);
    return null;
  }
}

/** Intercala las reseñas de los locales (una de cada uno por vuelta), así no quedan todas del mismo. */
function intercalar<T>(grupos: T[][]): T[] {
  const resultado: T[] = [];
  for (let i = 0; grupos.some((g) => i < g.length); i++) {
    for (const g of grupos) if (i < g.length) resultado.push(g[i]);
  }
  return resultado;
}

function manuales(minimo: number, cantidad: number): Resenas {
  const resenas = (inicio.resenas.manuales ?? [])
    .map((r) => ({
      autor: mostrar(r.autor),
      fotoAutor: '',
      linkAutor: '',
      estrellas: Math.round(numero(r.estrellas, 5)),
      texto: mostrar(r.texto),
      fecha: '',
      local: mostrar(r.local),
      linkGoogle: soloHttps(mostrar(r.link)),
    }))
    .filter((r) => r.autor && r.texto && r.estrellas >= minimo)
    .slice(0, cantidad);
  return { muestra: false, deGoogle: false, resenas, resumenes: [] };
}

let enCurso: Promise<Resenas> | undefined;

/** Reseñas para la principal: de Google si se puede, si no las manuales. Una sola consulta por build. */
export function obtenerResenas(): Promise<Resenas> {
  enCurso ??= traerResenas().then(conMuestra);
  return enCurso;
}

/** Sin nada real y fuera de producción, la sección se ve como muestra. Apagada desde el panel, no. */
function conMuestra(datos: Resenas): Resenas {
  const muestra = inicio.resenas.mostrar !== false && !datos.resenas.length && esVistaPrevia();
  return muestra ? { ...datos, muestra } : datos;
}

async function traerResenas(): Promise<Resenas> {
  const minimo = numero(inicio.resenas.estrellasMinimas, 4);
  const cantidad = Math.max(1, Math.round(numero(inicio.resenas.cantidad, 6)));
  if (inicio.resenas.mostrar === false) return { muestra: false, deGoogle: false, resenas: [], resumenes: [] };
  if (!traerExternos()) {
    console.info('[reseñas] Vista previa/local: se usan las manuales (Google solo se consulta al publicar main).');
    return manuales(minimo, cantidad);
  }

  const clave = variable('GOOGLE_PLACES_API_KEY');
  const conCodigo = sitio.locales.filter((l) => mostrar(l.googlePlaceId));
  if (!clave || !conCodigo.length) {
    if (conCodigo.length) console.warn('[reseñas] Falta GOOGLE_PLACES_API_KEY: se usan las reseñas manuales.');
    return manuales(minimo, cantidad);
  }

  const lugares = (await Promise.all(conCodigo.map((l) => lugarDeGoogle(l, clave)))).filter((x) => x !== null);

  const grupos = lugares.map(({ local, lugar }) =>
    (lugar.reviews ?? [])
      .map((r) => ({
        autor: (r.authorAttribution?.displayName ?? '').trim(),
        fotoAutor: soloHttps(r.authorAttribution?.photoUri),
        linkAutor: soloHttps(r.authorAttribution?.uri),
        estrellas: Math.round(numero(r.rating, 0)),
        texto: (r.text?.text ?? r.originalText?.text ?? '').trim(),
        fecha: (r.relativePublishTimeDescription ?? '').trim(),
        local: local.nombre,
        linkGoogle: soloHttps(r.googleMapsUri) || soloHttps(lugar.googleMapsUri),
      }))
      .filter((r) => r.autor && r.texto && r.estrellas >= minimo),
  );
  const resenas = intercalar(grupos).slice(0, cantidad);

  const resumenes = lugares
    .filter(({ lugar }) => typeof lugar.rating === 'number' && numero(lugar.userRatingCount, 0) > 0)
    .map(({ local, lugar }) => ({
      local: local.nombre,
      promedio: lugar.rating!,
      cantidad: lugar.userRatingCount!,
      linkGoogle: soloHttps(lugar.googleMapsUri),
    }));

  if (!resenas.length) {
    console.warn('[reseñas] Google no trajo reseñas que sirvan: se usan las manuales.');
    return { ...manuales(minimo, cantidad), resumenes };
  }
  return { muestra: false, deGoogle: true, resenas, resumenes };
}
