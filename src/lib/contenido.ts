// Única puerta de entrada al contenido editable (src/contenido/*.json).
// Los componentes nunca leen los JSON directamente: siempre pasan por acá.
import sitioJson from '../contenido/sitio.json';
import inicioJson from '../contenido/inicio.json';
import cartasJson from '../contenido/cartas.json';
import aparienciaJson from '../contenido/apariencia.json';
import { rutaDeCarta } from './carta';

export interface Local {
  nombre: string;
  /** Nombre corto para los botones de redes ("Las Barricas"). */
  nombreCorto: string;
  /** Línea que se ve en la tarjeta del local. */
  linea: string;
  /** Descripción para Google y modelos de IA. */
  descripcion: string;
  direccion: string;
  /** Ciudad del local ("San Martín de los Andes"). Si falta, se usa la ciudad del grupo. */
  ciudad: string;
  /** Provincia del local ("Neuquén"). */
  provincia: string;
  /** Código postal del local ("Q8370"). */
  codigoPostal: string;
  /** Link de Google Maps. Si queda vacío se arma solo con el nombre y la dirección. */
  mapa: string;
  /**
   * Código de Google del local (Place ID, "ChIJ..."). Con él se traen las reseñas de Google al publicar.
   * Vacío = sin reseñas automáticas de ese local.
   */
  googlePlaceId: string;
  telefono: string;
  /** Horario como se lee en la web ("Todos los días de 12 a 00 h"). */
  horario: string;
  /**
   * Horario para Google, en formato schema.org. Ej. "Mo-Su 12:00-24:00".
   * Si no respeta el formato no se publica.
   */
  horarioSchema: string;
  foto: string;
  fotoAlt: string;
  logo: string;
  logoAlt: string;
  /** "Ver menú" o "Ver carta". */
  textoMenu: string;
  menu: string;
  /**
   * Slug de la carta en smaalacarta ("las-barricas-del-abasto").
   * Si tiene, "Ver carta" lleva a la página interna de la carta (ej. /las-barricas-del-abasto) en vez de `menu`.
   */
  cartaSlug: string;
  zapan: string;
  instagram: string;
  facebook: string;
  /** Coordenadas para el mapa y Google. null si faltan. Leer con coordenadasDe(). */
  latitud: number | null;
  longitud: number | null;
  /** Nombre de uno de los 8 tonos de apariencia.ts ("vino", "terracota"...). */
  color: string;
}

export interface Sitio {
  nombre: string;
  ciudad: string;
  dominio: string;
  lema: string;
  firma: string;
  logo: string;
  logoAlt: string;
  historia: string;
  locales: Local[];
}

export interface Boton {
  texto: string;
  link: string;
}

export interface Foto {
  foto: string;
  fotoAlt: string;
}

export interface ResenaManual {
  autor: string;
  /** Nombre del local ("El Abasto"). */
  local: string;
  estrellas: number;
  texto: string;
  /** Link a la reseña en Google (opcional). */
  link: string;
}

/** Color de fondo de una sección de la principal. */
export type Fondo = 'pizarron' | 'papel';

/** Secciones de la principal con fondo elegible, y el fondo del diseño original. */
const FONDOS_POR_DEFECTO = {
  historia: 'papel',
  cocina: 'pizarron',
  galeria: 'papel',
  locales: 'papel',
  mapa: 'pizarron',
  resenas: 'pizarron',
  instagram: 'papel',
  notas: 'pizarron',
  preguntas: 'papel',
} as const satisfies Record<string, Fondo>;

export type SeccionConFondo = keyof typeof FONDOS_POR_DEFECTO;

/** Color de fondo del aviso destacado ("pizarron" lleva detalles dorados). */
export type FondoDeAviso = 'vino' | 'pizarron';

/** Contenido de la página principal (/). Cada sección se puede apagar con `mostrar: false`. */
export interface Inicio {
  seo: { titulo: string; descripcion: string; imagen: string; imagenAlt: string };
  /** Links del encabezado: { texto: "Historia", ancla: "#historia" }. */
  menu: { texto: string; ancla: string }[];
  portada: {
    mostrar: boolean;
    /** Frase manuscrita arriba del título. */
    frase: string;
    /** El H1 de la página. */
    titulo: string;
    foto: string;
    fotoAlt: string;
    /** Opcionales (.mp4 y .webm de public/videos/). La foto es lo que se ve mientras tanto. */
    video: string;
    videoWebm: string;
    botonPrincipal: Boton;
    botonSecundario: Boton;
  };
  /** Aviso destacado (promo, evento), entre la portada y la historia. */
  aviso: {
    mostrar: boolean;
    /** "vino" o "pizarron". Leer con fondoDeAviso(). */
    fondo?: string;
    etiqueta: string;
    titulo: string;
    texto: string;
    boton: Boton;
    /** Opcional. */
    foto: string;
    fotoAlt: string;
    /** Fechas "yyyy-MM-dd", las dos inclusive y opcionales ('' = sin límite). */
    desde: string;
    hasta: string;
  };
  historia: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    /** "derecha" o "izquierda" (en pantallas anchas). Leer con ladoDeFotosDeHistoria(). */
    fotoLado?: string;
    etiqueta: string;
    titulo: string;
    /** Un párrafo entre corchetes no se muestra. */
    parrafos: string[];
    /** Nombre de la galería (src/contenido/galerias/). Leer con obtenerGaleria(). */
    galeria?: string;
    /** Campo viejo, de antes de las galerías: se usa solo si no hay `galeria`. */
    fotos?: Foto[];
    /** Opcional. Si lleva a una página del sitio que no existe, no se muestra. */
    boton?: Boton;
  };
  cocina: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    frase: string;
    titulo: string;
    platos: ({ titulo: string; texto: string } & Foto)[];
  };
  /** Sección con una galería, después de "Nuestra cocina". */
  galeria: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    frase: string;
    titulo: string;
    /** Nombre de la galería. */
    galeria: string;
  };
  /** Las tarjetas salen de los locales (sitio.json). */
  locales: {
    mostrar: boolean;
    fondo?: string;
    titulo: string;
    bajada?: string;
    /** "Abierto ahora" / "Cerrado" en cada tarjeta, según el horarioSchema del local. */
    mostrarAbierto: boolean;
  };
  /** Mapa con los locales que tienen coordenadas, después de las tarjetas. */
  mapa: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    titulo: string;
    bajada?: string;
  };
  /** Reseñas de Google: se traen solas al publicar; las manuales son el respaldo. */
  resenas: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    titulo: string;
    estrellasMinimas: number;
    cantidad: number;
    manuales: ResenaManual[];
  };
  /** Últimas de Instagram (feed de Behold); las manuales son el respaldo. */
  instagram: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    titulo: string;
    /** Link al perfil, para el botón "Ver más en Instagram". */
    cuenta: string;
    cantidad: number;
    manuales: ({ link: string } & Foto)[];
  };
  /** Últimas notas del blog (sin borradores). */
  notas: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    titulo: string;
    cantidad: number;
    /** Frase manuscrita y bajada de la cabecera de /blog (el título es el de arriba). */
    frase?: string;
    bajada?: string;
  };
  preguntas: {
    mostrar: boolean;
    /** "pizarron" o "papel". Leer con fondoDeSeccion(). */
    fondo?: string;
    titulo: string;
    /** Una pregunta o respuesta entre corchetes no se publica. */
    lista: { pregunta: string; respuesta: string }[];
  };
  /** Teléfonos, redes y Zapan salen de los locales (sitio.json). */
  pie: { mostrar: boolean; titulo: string; tituloRedes: string; tituloPedidos: string };
}

/** Textos de /cartas, la entrada del QR. */
export interface Cartas {
  tituloRedes: string;
  tituloLocales: string;
  historiaTitulo: string;
  historiaBajada: string;
  historiaLink: string;
  webTitulo: string;
  webBajada: string;
  webLink: string;
}

// Al guardar, el panel borra del archivo los campos que quedan vacíos. Los moldes de abajo reponen
// cada campo ausente, así el resto del código siempre lo encuentra.
// Las listas del molde traen un único elemento de ejemplo: si la lista falta, queda vacía.
function completar<T>(molde: T, datos: unknown): T {
  if (Array.isArray(molde)) {
    const lista = Array.isArray(datos) ? datos : [];
    return lista.map((d) => completar(molde[0], d)) as T;
  }
  if (typeof molde !== 'object' || molde === null) return (datos ?? molde) as T;
  const completo = { ...(datos as Record<string, unknown> | undefined) };
  for (const [clave, valor] of Object.entries(molde)) completo[clave] = completar(valor, completo[clave]);
  return completo as T;
}

const LOCAL: Local = {
  nombre: '', nombreCorto: '', linea: '', descripcion: '', direccion: '', ciudad: '', provincia: '',
  codigoPostal: '', mapa: '', googlePlaceId: '', telefono: '', horario: '', horarioSchema: '', foto: '',
  fotoAlt: '', logo: '', logoAlt: '', textoMenu: '', menu: '', cartaSlug: '', zapan: '', instagram: '',
  facebook: '', latitud: null, longitud: null, color: '',
};

const SITIO: Sitio = {
  nombre: '', ciudad: '', dominio: '', lema: '', firma: '', logo: '', logoAlt: '', historia: '',
  locales: [LOCAL],
};

const BOTON: Boton = { texto: '', link: '' };
const FOTO: Foto = { foto: '', fotoAlt: '' };

const INICIO: Inicio = {
  seo: { titulo: '', descripcion: '', imagen: '', imagenAlt: '' },
  menu: [{ texto: '', ancla: '' }],
  portada: {
    mostrar: true, frase: '', titulo: '', ...FOTO, video: '', videoWebm: '', botonPrincipal: BOTON, botonSecundario: BOTON,
  },
  aviso: {
    mostrar: false, etiqueta: '', titulo: '', texto: '', boton: BOTON, ...FOTO, desde: '', hasta: '',
  },
  historia: { mostrar: true, etiqueta: '', titulo: '', parrafos: [''], galeria: '', fotos: [FOTO], boton: BOTON },
  cocina: { mostrar: true, frase: '', titulo: '', platos: [{ titulo: '', texto: '', ...FOTO }] },
  galeria: { mostrar: false, frase: '', titulo: '', galeria: '' },
  locales: { mostrar: true, titulo: '', bajada: '', mostrarAbierto: true },
  mapa: { mostrar: true, titulo: 'Dónde estamos', bajada: '' },
  resenas: {
    mostrar: true, titulo: '', estrellasMinimas: 4, cantidad: 6,
    manuales: [{ autor: '', local: '', estrellas: 5, texto: '', link: '' }],
  },
  instagram: { mostrar: true, titulo: '', cuenta: '', cantidad: 6, manuales: [{ link: '', ...FOTO }] },
  notas: { mostrar: true, titulo: 'Novedades de la casa', cantidad: 3, frase: '', bajada: '' },
  preguntas: { mostrar: true, titulo: '', lista: [{ pregunta: '', respuesta: '' }] },
  pie: { mostrar: true, titulo: '', tituloRedes: '', tituloPedidos: '' },
};

const CARTAS: Cartas = {
  tituloRedes: '', tituloLocales: '', historiaTitulo: '', historiaBajada: '', historiaLink: '',
  webTitulo: '', webBajada: '', webLink: '',
};

export const sitio: Sitio = completar(SITIO, sitioJson);
export const inicio: Inicio = completar(INICIO, inicioJson);
export const cartas: Cartas = completar(CARTAS, cartasJson);

/** Tema de temporada: se aplica entre sus fechas. Leer desde lib/temporada.ts. */
export interface Temporada {
  /** Entre corchetes ("[Invierno]") queda apagada. */
  nombre: string;
  /** "yyyy-MM-dd". */
  desde: string;
  hasta: string;
  /** Lo que sigue es opcional ('' = no cambia). */
  paleta: string;
  detalle: string;
  frase: string;
  foto: string;
  fotoAlt: string;
  video: string;
}

const TEMPORADA: Temporada = {
  nombre: '', desde: '', hasta: '', paleta: '', detalle: '', frase: '', foto: '', fotoAlt: '', video: '',
};

/** Colores y temporadas del panel. Los colores se leen ya resueltos desde lib/tema.ts. */
export const apariencia: { paleta: string; intensidad: string; temporadas: Temporada[] } = completar(
  { paleta: '', intensidad: '', temporadas: [TEMPORADA] },
  aparienciaJson,
);

/** Un dato entre corchetes es un dato que todavía falta confirmar. */
export function esPendiente(valor: string | undefined): boolean {
  return !valor || valor.trim().startsWith('[');
}

/**
 * Arma el link tel: a partir del teléfono tal como se muestra.
 * "(02972) 42-1454" -> "tel:+542972421454". Devuelve null si el dato falta.
 */
export function linkTelefono(telefono: string): string | null {
  if (esPendiente(telefono)) return null;
  let digitos = telefono.replace(/\D/g, '');
  // Si ya viene con código de país ("+54 9 2972 ..."), se usa tal cual.
  if (telefono.trim().startsWith('+')) return digitos.length >= 10 ? `tel:+${digitos}` : null;
  digitos = digitos.replace(/^0/, '');
  if (digitos.length < 8) return null;
  return `tel:+54${digitos}`;
}

/**
 * Link a Google Maps del local: el cargado en el panel o, si no hay,
 * una búsqueda por nombre y dirección. Devuelve null si falta la dirección.
 */
export function linkMapa(local: Local): string | null {
  if (!esPendiente(local.mapa)) return local.mapa.trim();
  if (esPendiente(local.direccion)) return null;
  const consulta = `${local.nombre}, ${local.direccion}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}

/**
 * A dónde lleva "Ver carta" / "Ver menú": la página interna de la carta si el local
 * tiene `cartaSlug` (ej. "/las-barricas-del-abasto"); si no, el link de `menu`. null si no hay ninguno.
 */
export function linkDeMenu(local: Local): string | null {
  const interna = rutaDeCarta(local.cartaSlug);
  if (interna) return interna;
  return esPendiente(local.menu) ? null : local.menu.trim();
}

/** El valor sin espacios de más, o '' si falta o está pendiente (entre corchetes). */
export function mostrar(valor: string | undefined | null): string {
  return esPendiente(valor ?? undefined) ? '' : (valor ?? '').trim();
}

/** Fondo elegido en el panel para la sección; vacío o desconocido = el del diseño original. */
export function fondoDeSeccion(seccion: SeccionConFondo): Fondo {
  const valor = inicio[seccion].fondo?.trim();
  return valor === 'papel' || valor === 'pizarron' ? valor : FONDOS_POR_DEFECTO[seccion];
}

/** Fondo del aviso destacado ("vino" si no se eligió). */
export function fondoDeAviso(): FondoDeAviso {
  return inicio.aviso.fondo?.trim() === 'pizarron' ? 'pizarron' : 'vino';
}

/** Coordenadas del local, o null si faltan o no sirven (vacías, 0 o fuera de rango). */
export function coordenadasDe(local: Local): { latitud: number; longitud: number } | null {
  const latitud = Number(local.latitud);
  const longitud = Number(local.longitud);
  // Number(null) y Number('') dan 0, que acá cuenta como dato faltante.
  if (!latitud || !longitud || Math.abs(latitud) > 90 || Math.abs(longitud) > 180) return null;
  return { latitud, longitud };
}

/** De qué lado van las fotos de la historia en pantallas anchas ("derecha" si no se eligió). */
export function ladoDeFotosDeHistoria(): 'derecha' | 'izquierda' {
  return inicio.historia.fotoLado?.trim() === 'izquierda' ? 'izquierda' : 'derecha';
}

/**
 * ¿La referencia es de esta galería? Los paneles guardan el nombre; también se acepta
 * el nombre del archivo o su ruta ("src/contenido/galerias/el-salon.json").
 */
export function esLaGaleria(referencia: string, id: string, nombre: string | undefined): boolean {
  const limpia = (v: string) => v.trim().replace(/^.*\//, '').replace(/\.json$/i, '').toLocaleLowerCase('es');
  const buscada = limpia(referencia);
  return !!buscada && (buscada === limpia(id) || (nombre ?? '').trim().toLocaleLowerCase('es') === referencia.trim().toLocaleLowerCase('es'));
}

// Lectura directa solo para saber, sin esperar, si el menú tiene que linkear la galería.
const archivosDeGalerias = import.meta.glob<{ nombre?: string; fotos?: { foto?: string }[] }>(
  '../contenido/galerias/*.json',
  { eager: true, import: 'default' },
);

function galeriaConFotos(referencia: string | undefined): boolean {
  return Object.entries(archivosDeGalerias).some(
    ([archivo, g]) => esLaGaleria(referencia ?? '', archivo, g.nombre) && (g.fotos ?? []).some((f) => mostrar(f.foto)),
  );
}

/** Ancla de cada sección de la principal, para el menú y los botones que apuntan a ella. */
export const ANCLAS_DE_INICIO = {
  historia: '#historia',
  cocina: '#cocina',
  galeria: '#galeria',
  locales: '#restaurantes',
  pie: '#contacto',
} as const;

/**
 * Qué secciones de la principal se muestran: las que tienen `mostrar` encendido
 * y los datos mínimos (título, al menos un párrafo, un plato, un local, un dato de contacto).
 */
export function seccionesVisiblesDeInicio() {
  const { portada, historia, cocina, galeria, locales, pie } = inicio;
  const contacto = sitio.locales.some(
    (l) => linkTelefono(l.telefono) || mostrar(l.instagram) || mostrar(l.facebook) || mostrar(l.zapan),
  );
  return {
    portada: portada.mostrar !== false && !!mostrar(portada.titulo),
    historia: historia.mostrar !== false && !!mostrar(historia.titulo) && (historia.parrafos ?? []).some((p) => mostrar(p)),
    cocina: cocina.mostrar !== false && !!mostrar(cocina.titulo) && (cocina.platos ?? []).some((p) => mostrar(p.titulo)),
    // Es la única que arranca apagada.
    galeria: galeria.mostrar === true && !!mostrar(galeria.titulo) && galeriaConFotos(galeria.galeria),
    locales: locales.mostrar !== false && !!mostrar(locales.titulo) && sitio.locales.length > 0,
    pie: pie.mostrar !== false && contacto,
  };
}

/** Preguntas frecuentes que se publican: sin datos pendientes ni vacíos. */
export function preguntasPublicadas(): { pregunta: string; respuesta: string }[] {
  const { preguntas } = inicio;
  if (preguntas.mostrar === false) return [];
  return (preguntas.lista ?? [])
    .map((p) => ({ pregunta: mostrar(p.pregunta), respuesta: mostrar(p.respuesta) }))
    .filter((p) => p.pregunta && p.respuesta);
}

/** Un link de la principal que apunta a una sección apagada ("#contacto" sin pie) no se muestra. */
export function anclaVisible(link: string): boolean {
  const visibles = seccionesVisiblesDeInicio();
  const seccion = (Object.keys(ANCLAS_DE_INICIO) as (keyof typeof ANCLAS_DE_INICIO)[]).find(
    (k) => ANCLAS_DE_INICIO[k] === link.trim(),
  );
  return !seccion || visibles[seccion];
}
