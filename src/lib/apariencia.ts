// Colores de la web. Acá, y solo acá, están escritos los valores: en el panel se eligen por nombre
// (src/contenido/apariencia.json y el `color` de cada local en sitio.json).
// Todo tono pasa por un control de contraste (WCAG): si no se lee, se oscurece o aclara hasta que se lea.
// No importa nada del sitio, así `node --test` lo puede cargar solo.

/** Contraste mínimo de un texto sobre su fondo, y de los elementos grandes (franjas, bordes). */
export const MINIMO_TEXTO = 4.5;
export const MINIMO_GRANDE = 3;

export interface Paleta {
  nombre: string;
  /** Fondo oscuro: encabezado, portada, pie. */
  pizarron: string;
  /** Un pizarrón apenas más claro (lugar de una foto, botón oscuro al pasar el mouse). */
  pizarronClaro: string;
  pizarronHover: string;
  /** Fondo claro, y el texto sobre fondos oscuros. */
  papel: string;
  tarjeta: string;
  acento: string;
  /** El dorado de la marca (o su equivalente): para usar sobre oscuro. */
  detalle: string;
  /** Su versión oscura, para usar sobre claro. */
  detalleOscuro: string;
  texto: string;
  textoSuave: string;
  /** Líneas y rellenos sobre fondo claro. */
  borde: string;
  bordeFuerte: string;
  relleno: string;
  rellenoFuerte: string;
  guia: string;
  /** Solo la versión clara: fondo de las secciones que en las demás paletas van oscuras. */
  seccionClara?: string;
}

export const PALETAS = {
  'pizarron-vino': {
    nombre: 'Pizarrón y vino',
    pizarron: '#1c211e', pizarronClaro: '#2a302c', pizarronHover: '#333a35', papel: '#f4eee3', tarjeta: '#fffaf2',
    acento: '#7d2a33', detalle: '#e3b766', detalleOscuro: '#80590f', texto: '#1c211e', textoSuave: '#4a4f4b',
    borde: '#e4dccd', bordeFuerte: '#c9bba3', relleno: '#efe6d6', rellenoFuerte: '#e6d9c3', guia: '#b3a78f',
  },
  bosque: {
    nombre: 'Bosque patagónico',
    pizarron: '#12231b', pizarronClaro: '#1f352a', pizarronHover: '#2a4436', papel: '#f3eee1', tarjeta: '#fffaef',
    acento: '#46602c', detalle: '#dfb65f', detalleOscuro: '#775810', texto: '#12231b', textoSuave: '#465249',
    borde: '#e1dcc9', bordeFuerte: '#c4bc9f', relleno: '#ebe6d3', rellenoFuerte: '#e0d9c1', guia: '#aca586',
  },
  lago: {
    nombre: 'Lago Lácar',
    pizarron: '#0f2530', pizarronClaro: '#1b3643', pizarronHover: '#264755', papel: '#eef2f3', tarjeta: '#fbfdfd',
    acento: '#17507a', detalle: '#d9c08c', detalleOscuro: '#6f5520', texto: '#0f2530', textoSuave: '#43555f',
    borde: '#d6dfe2', bordeFuerte: '#b3c3ca', relleno: '#e2e9ec', rellenoFuerte: '#d3dee2', guia: '#93a7b0',
  },
  otono: {
    nombre: 'Otoño en la cordillera',
    pizarron: '#2b1d15', pizarronClaro: '#3d2b20', pizarronHover: '#4b3729', papel: '#f7efdd', tarjeta: '#fffaed',
    acento: '#9c4524', detalle: '#e0b036', detalleOscuro: '#775300', texto: '#2b1d15', textoSuave: '#5a4a3e',
    borde: '#e8dcc0', bordeFuerte: '#cdb98e', relleno: '#f0e4ca', rellenoFuerte: '#e7d7b4', guia: '#b59f73',
  },
  nieve: {
    nombre: 'Nieve',
    pizarron: '#1f2a33', pizarronClaro: '#2e3b45', pizarronHover: '#3a4953', papel: '#fbfcfd', tarjeta: '#ffffff',
    acento: '#2c5a7e', detalle: '#e8c985', detalleOscuro: '#6e5415', texto: '#1f2a33', textoSuave: '#4b5862',
    borde: '#dfe5ea', bordeFuerte: '#c2ced7', relleno: '#edf1f4', rellenoFuerte: '#e2e9ee', guia: '#a3b2bd',
    seccionClara: '#e9eef2',
  },
} as const satisfies Record<string, Paleta>;

/** Los 8 tonos que puede tener un local. */
export const TONOS = {
  vino: '#7d2a33',
  terracota: '#98431f',
  mostaza: '#74540a',
  musgo: '#4f5f2a',
  bosque: '#2a5a41',
  petroleo: '#1d5764',
  ciruela: '#6b2f5c',
  grafito: '#43474a',
} as const;

export const INTENSIDADES = ['suave', 'normal', 'intensa'] as const;

export type IdDePaleta = keyof typeof PALETAS;
export type IdDeTono = keyof typeof TONOS;
export type Intensidad = (typeof INTENSIDADES)[number];

// Un valor vacío o desconocido (el panel no obliga a elegir) cae en el diseño original.
export const idDePaleta = (valor: string | undefined): IdDePaleta =>
  valor && Object.hasOwn(PALETAS, valor) ? (valor as IdDePaleta) : 'pizarron-vino';
export const idDeTono = (valor: string | undefined): IdDeTono =>
  valor && Object.hasOwn(TONOS, valor) ? (valor as IdDeTono) : 'vino';
export const idDeIntensidad = (valor: string | undefined): Intensidad =>
  INTENSIDADES.find((i) => i === valor) ?? 'normal';

type Rgb = [number, number, number];

const aRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const aHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
/** "28 33 30": para usar con transparencia, rgb(var(--x-canales) / 0.5). */
export const canales = (hex: string) => aRgb(hex).join(' ');

function luminancia(hex: string): number {
  const [r, g, b] = aRgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relación de contraste WCAG entre dos colores (de 1 a 21). */
export function contraste(a: string, b: string): number {
  const [clara, oscura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (clara + 0.05) / (oscura + 0.05);
}

function aHsl(hex: string): [number, number, number] {
  const [r, g, b] = aRgb(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function deHsl(h: number, s: number, l: number): string {
  const sat = Math.min(1, Math.max(0, s));
  const luz = Math.min(1, Math.max(0, l));
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return (luz - sat * Math.min(luz, 1 - luz) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };
  return aHex([f(0), f(8), f(4)]);
}

/** Cambia la luz de un color (de -1 a 1), sin cambiar su tono. */
function aclarar(hex: string, cuanto: number): string {
  const [h, s, l] = aHsl(hex);
  return deHsl(h, s, l + cuanto);
}

/** Mueve un tono dentro de su escala: "suave" lo apaga y aclara, "intensa" lo satura y oscurece. */
export function conIntensidad(hex: string, intensidad: Intensidad): string {
  if (intensidad === 'normal') return hex;
  const [h, s, l] = aHsl(hex);
  return intensidad === 'suave' ? deHsl(h, s * 0.7, l + 0.05) : deHsl(h, s * 1.3, l - 0.025);
}

/**
 * El mismo tono, oscurecido o aclarado lo necesario para llegar al contraste pedido contra todos los fondos.
 * Hacia dónde va depende de los fondos: claros, se oscurece; oscuros, se aclara.
 */
export function ajustar(hex: string, fondos: string[], minimo: number): string {
  const llega = (c: string) => fondos.every((f) => contraste(c, f) >= minimo);
  const paso = luminancia(fondos[0]) > 0.18 ? -0.01 : 0.01;
  const [h, s, l] = aHsl(hex);
  let color = hex;
  for (let n = 1; !llega(color) && n <= 100; n++) color = deHsl(h, s, l + paso * n);
  return color;
}

type Avisar = (nombre: string, antes: string, despues: string) => void;

function controlar(avisos: string[], donde: string): Avisar {
  return (nombre, antes, despues) => {
    if (antes !== despues) avisos.push(`${donde}: ${nombre} ${antes} no se leía bien, se usa ${despues}.`);
  };
}

/**
 * Las variables CSS de una paleta. `avisos` lista los tonos que hubo que corregir por contraste.
 * --vino, --vino-oscuro y --dorado son los nombres de siempre del acento y el detalle.
 */
export function variablesDePaleta(id: IdDePaleta, intensidad: Intensidad) {
  const p: Paleta = PALETAS[id];
  const avisos: string[] = [];
  const avisar = controlar(avisos, `${p.nombre} (${intensidad})`);
  const corregido = (nombre: string, color: string, fondos: string[]) => {
    const nuevo = ajustar(color, fondos, MINIMO_TEXTO);
    avisar(nombre, color, nuevo);
    return nuevo;
  };

  const claros = [p.papel, p.tarjeta, p.relleno];
  const texto = corregido('el texto', p.texto, claros);
  const textoSuave = corregido('el texto suave', p.textoSuave, claros);
  // El acento es texto sobre claro y fondo de botones con letra clara: la misma cuenta sirve para las dos.
  const acento = corregido('el acento', conIntensidad(p.acento, intensidad), claros);
  const acentoOscuro = aclarar(acento, -0.08);
  const detalle = corregido('el detalle', p.detalle, [p.pizarron, p.pizarronClaro]);
  const detalleOscuro = corregido('el detalle oscuro', p.detalleOscuro, claros);
  // Versiones para el otro fondo: no son un error de la paleta, así que no avisan.
  const acentoClaro = ajustar(acento, [p.pizarron], MINIMO_TEXTO);
  const detalleSobreAcento = ajustar(p.detalle, [acento, acentoOscuro], MINIMO_TEXTO);

  const clara = p.seccionClara;
  const alt = clara
    ? {
        fondo: clara,
        tinta: canales(texto),
        texto,
        textoSuave: ajustar(textoSuave, [clara], MINIMO_TEXTO),
        muestra: `rgb(${canales(texto)} / 0.72)`,
        acento: ajustar(acento, [clara, p.tarjeta], MINIMO_TEXTO),
        acentoHover: acentoOscuro,
        oro: ajustar(detalleOscuro, [clara, p.tarjeta], MINIMO_TEXTO),
        superficie: p.tarjeta,
      }
    : {
        fondo: p.pizarron,
        tinta: canales(p.papel),
        texto: p.papel,
        textoSuave: `rgb(${canales(p.papel)} / 0.75)`,
        muestra: `rgb(${canales(p.papel)} / 0.55)`,
        acento: detalle,
        acentoHover: p.papel,
        oro: detalle,
        superficie: `rgb(${canales(p.papel)} / 0.04)`,
      };

  const variables: Record<string, string> = {
    '--pizarron': p.pizarron,
    '--pizarron-canales': canales(p.pizarron),
    '--pizarron-claro': p.pizarronClaro,
    '--pizarron-hover': p.pizarronHover,
    '--papel': p.papel,
    '--papel-canales': canales(p.papel),
    '--tarjeta': p.tarjeta,
    '--texto': texto,
    '--texto-canales': canales(texto),
    '--texto-suave': textoSuave,
    '--texto-suave-base': textoSuave,
    '--acento': acento,
    '--acento-oscuro': acentoOscuro,
    '--acento-claro': acentoClaro,
    '--vino': acento,
    '--vino-oscuro': acentoOscuro,
    '--detalle': detalle,
    '--detalle-canales': canales(detalle),
    '--detalle-oscuro': detalleOscuro,
    '--detalle-oscuro-canales': canales(detalleOscuro),
    '--detalle-sobre-acento': detalleSobreAcento,
    '--dorado': detalle,
    '--borde': p.borde,
    '--borde-fuerte': p.bordeFuerte,
    '--relleno': p.relleno,
    '--relleno-fuerte': p.rellenoFuerte,
    '--guia': p.guia,
    '--alt-fondo': alt.fondo,
    '--alt-tinta': alt.tinta,
    '--alt-texto': alt.texto,
    '--alt-texto-suave': alt.textoSuave,
    '--alt-texto-muestra': alt.muestra,
    '--alt-acento': alt.acento,
    '--alt-acento-hover': alt.acentoHover,
    '--alt-oro': alt.oro,
    '--alt-superficie': alt.superficie,
  };
  return { variables, avisos };
}

/** Los colores de un local según su tono, dentro de la paleta elegida. */
export function coloresDeTono(tono: IdDeTono, id: IdDePaleta, intensidad: Intensidad) {
  const p: Paleta = PALETAS[id];
  const avisos: string[] = [];
  const base = conIntensidad(TONOS[tono], intensidad);
  // Texto sobre claro y fondo de botones con letra clara.
  const color = ajustar(base, [p.papel, p.tarjeta, p.relleno], MINIMO_TEXTO);
  controlar(avisos, `${p.nombre} (${intensidad})`)(`el color "${tono}"`, base, color);
  return {
    color,
    oscuro: aclarar(color, -0.08),
    /** Franja sobre pizarrón. */
    claro: ajustar(color, [p.pizarron], MINIMO_GRANDE),
    /** Franja sobre las secciones "oscuras" (claras en la paleta Nieve). */
    alt: ajustar(color, [p.seccionClara ?? p.pizarron], MINIMO_GRANDE),
    avisos,
  };
}

/** Bloque CSS con las variables. */
export function cssDeVariables(variables: Record<string, string>): string {
  return `:root{${Object.entries(variables).map(([k, v]) => `${k}:${v}`).join(';')}}`;
}
