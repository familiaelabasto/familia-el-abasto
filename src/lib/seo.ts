// Datos estructurados (schema.org) a partir del contenido editable.
// Ayudan a Google y a los modelos de IA a entender quiénes son, dónde están y cómo contactarlos.
import { sitio, esPendiente, linkMapa, linkTelefono, coordenadasDe, type Local } from './contenido';
import { rutaDeCarta, type Carta } from './carta';
import { gruposDeHorario } from './horario';

const valor = (v: string | undefined) => (esPendiente(v) ? undefined : v!.trim());

/** Devuelve el horario listo para schema.org, o undefined si no respeta el formato (ver horario.ts). */
function horarioSchema(v: string | undefined): string | string[] | undefined {
  const grupos = gruposDeHorario(valor(v));
  return grupos?.length === 1 ? grupos[0] : grupos;
}

/** "Las Barricas del Abasto" -> "las-barricas-del-abasto", para el @id. */
function slug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** La ficha de cada local está en /cartas. */
const fichaDeLocal = (site?: URL) => (site ? new URL('/cartas', site).href : undefined);

/** @id del Restaurant ("https://.../cartas#las-barricas-del-abasto"), el mismo en todas las páginas. */
function idDeRestaurante(local: Local, site?: URL): string | undefined {
  const ficha = fichaDeLocal(site);
  return ficha ? `${ficha}#${slug(local.nombre)}` : undefined;
}

/** URL absoluta de la carta del local: la página interna si tiene carta propia, si no el link de "menu". */
function urlDeMenu(local: Local, site?: URL): string | undefined {
  const interna = rutaDeCarta(local.cartaSlug);
  if (interna) return site ? new URL(interna, site).href : undefined;
  return valor(local.menu);
}

function restaurante(local: Local, site?: URL) {
  const direccion = valor(local.direccion);
  const redes = [valor(local.instagram), valor(local.facebook)].filter(Boolean);
  const foto = valor(local.foto);
  const tel = linkTelefono(local.telefono);
  const coordenadas = coordenadasDe(local);
  return {
    '@type': 'Restaurant',
    '@id': idDeRestaurante(local, site),
    name: local.nombre,
    url: fichaDeLocal(site),
    description: valor(local.descripcion),
    image: foto && site ? new URL(foto, site).href : undefined,
    telephone: tel ? tel.replace('tel:', '') : undefined,
    hasMenu: urlDeMenu(local, site),
    hasMap: linkMapa(local) ?? undefined,
    geo: coordenadas
      ? { '@type': 'GeoCoordinates', latitude: coordenadas.latitud, longitude: coordenadas.longitud }
      : undefined,
    openingHours: horarioSchema(local.horarioSchema),
    acceptsReservations: tel ? true : undefined,
    sameAs: redes.length ? redes : undefined,
    address: direccion
      ? {
          '@type': 'PostalAddress',
          streetAddress: direccion.split(',')[0].trim(),
          // Cada local tiene su ciudad; la del grupo queda sólo de respaldo.
          addressLocality: valor(local.ciudad) ?? valor(sitio.ciudad),
          addressRegion: valor(local.provincia),
          postalCode: valor(local.codigoPostal),
          addressCountry: 'AR',
        }
      : undefined,
  };
}

/** @id de la organización del grupo ("https://.../#organizacion"), el mismo en todas las páginas. */
const idDelGrupo = (site?: URL) => (site ? `${site.href.replace(/\/$/, '')}/#organizacion` : undefined);

/** Organización del grupo con sus tres restaurantes. Va en el inicio y en /cartas. */
export function datosDelGrupo(site?: URL) {
  const logo = valor(sitio.logo);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': idDelGrupo(site),
    name: sitio.nombre,
    description: sitio.historia,
    url: site?.href,
    logo: logo && site ? new URL(logo, site).href : undefined,
    subOrganization: sitio.locales.map((local) => restaurante(local, site)),
  };
}

/** El sitio (WebSite). Va en todas las páginas. */
export function datosDelSitio(site?: URL) {
  return {
    '@type': 'WebSite',
    '@id': site ? `${site.href.replace(/\/$/, '')}/#sitio` : undefined,
    name: sitio.nombre,
    url: site?.href,
    inLanguage: 'es-AR',
    publisher: site ? { '@id': idDelGrupo(site) } : { '@type': 'Organization', name: sitio.nombre },
  };
}

export interface Miga {
  nombre: string;
  /** Ruta del sitio ("/cartas"). La última miga (la página actual) puede ir sin ruta. */
  ruta?: string;
}

/**
 * Migas de pan (BreadcrumbList): Inicio › ... › página actual.
 * Sin dominio cargado no hay URLs absolutas y no se arma.
 */
export function datosDeMigas(migas: Miga[], rutaActual: string, site?: URL) {
  if (!site || !migas.length) return undefined;
  const todas: Miga[] = [{ nombre: 'Inicio', ruta: '/' }, ...migas];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: todas.map((miga, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: miga.nombre,
      item: new URL(miga.ruta ?? rutaActual, site).href,
    })),
  };
}

type Nodo = Record<string, unknown>;

/** Junta varios bloques de datos estructurados en un solo @graph (sin repetir @context). */
export function grafo(...bloques: (Nodo | undefined)[]) {
  const nodos = bloques.flatMap((bloque) => {
    if (!bloque) return [];
    const { '@context': _contexto, '@graph': interno, ...resto } = bloque;
    return Array.isArray(interno) ? (interno as Nodo[]) : [resto];
  });
  return { '@context': 'https://schema.org', '@graph': nodos };
}

/** Imagen absoluta: las de smaalacarta ya vienen completas; las del sitio se completan con el dominio. */
function imagenAbsoluta(foto: string | null, site?: URL): string | undefined {
  if (!foto?.trim()) return undefined;
  try {
    return new URL(foto.trim(), site).href;
  } catch {
    return undefined; // Ruta relativa sin dominio cargado.
  }
}

const texto = (v: string | null | undefined) => (v?.trim() ? v.trim() : undefined);

/**
 * Carta de un local como schema.org Menu (Menu → MenuSection → MenuItem → Offer).
 * Va en un @graph junto al Restaurant del local (mismo @id que en /cartas), con hasMenu → el Menu.
 */
export function datosDeCarta(carta: Carta, local: Local, site?: URL) {
  const ruta = rutaDeCarta(local.cartaSlug) ?? rutaDeCarta(carta.slug);
  const url = ruta && site ? new URL(ruta, site).href : undefined;
  const idMenu = url ? `${url}#carta` : undefined;
  const moneda = carta.moneda || 'ARS';

  const menu = {
    '@type': 'Menu',
    '@id': idMenu,
    name: `Carta de ${local.nombre}`,
    url,
    inLanguage: 'es-AR',
    hasMenuSection: carta.categorias.map((categoria) => ({
      '@type': 'MenuSection',
      name: categoria.nombre,
      description: texto(categoria.descripcion),
      hasMenuItem: categoria.platos.map((plato) => ({
        '@type': 'MenuItem',
        name: plato.nombre,
        description: texto(plato.descripcion),
        image: imagenAbsoluta(plato.foto, site),
        offers:
          typeof plato.precio === 'number' && Number.isFinite(plato.precio)
            ? {
                '@type': 'Offer',
                price: plato.precio,
                priceCurrency: moneda,
                availability: plato.agotado ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
              }
            : undefined,
      })),
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [{ ...restaurante(local, site), hasMenu: idMenu ? { '@id': idMenu } : url }, menu],
  };
}

/** Para el `image` de los datos estructurados: sin repetidas y hasta 5. */
function listaDeImagenes(imagenes: string[] = []): string | string[] | undefined {
  const unicas = [...new Set(imagenes.filter(Boolean))].slice(0, 5);
  return unicas.length > 1 ? unicas : unicas[0];
}

/** Página del admin con fotos (WebPage). Sin fotos de galería no hace falta. */
export function datosDePagina(pagina: { titulo: string; descripcion: string; url?: string; imagenes: string[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: pagina.titulo,
    description: pagina.descripcion || undefined,
    url: pagina.url,
    image: listaDeImagenes(pagina.imagenes),
    inLanguage: 'es-AR',
  };
}

export function datosDeNota(nota: {
  titulo: string;
  descripcion: string;
  fecha: string;
  actualizada?: string;
  url?: string;
  imagenes?: string[];
  site?: URL;
}) {
  const logo = valor(sitio.logo);
  const organizacion = {
    '@type': 'Organization',
    '@id': idDelGrupo(nota.site),
    name: sitio.nombre,
    url: nota.site?.href,
    logo: logo && nota.site ? new URL(logo, nota.site).href : undefined,
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: nota.titulo,
    description: nota.descripcion,
    datePublished: nota.fecha,
    dateModified: nota.actualizada || undefined,
    url: nota.url,
    mainEntityOfPage: nota.url,
    image: listaDeImagenes(nota.imagenes),
    inLanguage: 'es-AR',
    author: organizacion,
    publisher: organizacion,
  };
}

/**
 * Preguntas frecuentes (FAQPage). Google casi no las muestra como resultado enriquecido,
 * pero las leen los modelos de IA. Solo las publicadas (sin datos pendientes).
 */
export function datosDePreguntas(preguntas: { pregunta: string; respuesta: string }[]) {
  if (!preguntas.length) return undefined;
  return {
    '@type': 'FAQPage',
    mainEntity: preguntas.map((p) => ({
      '@type': 'Question',
      name: p.pregunta,
      acceptedAnswer: { '@type': 'Answer', text: p.respuesta },
    })),
  };
}
