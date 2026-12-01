// La temporada que está en fecha al compilar (hora de Argentina) y la portada que resulta.
// Con "Republicar la web" a las 06:00 se prende y se apaga sola.
// Para probar otra fecha: FECHA_BUILD=2026-12-20 npm run build
import { apariencia, inicio, mostrar } from './contenido';
import { esFecha, hoyEnArgentina, temporadaVigente } from './vigencia';
import { variable } from './entorno';

const simulada = variable('FECHA_BUILD');
const hoy = esFecha(simulada) ? simulada : hoyEnArgentina();

export const temporada = temporadaVigente(apariencia.temporadas, hoy);
if (temporada) console.log(`[temporada] ${hoy}: se usa "${temporada.nombre}".`);

const DETALLES = ['copos', 'guirnalda', 'hojas', 'sol'] as const;
export type Detalle = (typeof DETALLES)[number];
/** El adorno de la temporada, o undefined. */
export const detalle: Detalle | undefined = DETALLES.find((d) => d === temporada?.detalle);

/**
 * Frase, foto y video de la portada. La temporada reemplaza lo que traiga. Si trae foto o video propios,
 * no se usa el video de siempre (taparía su foto).
 */
export function portadaDeHoy() {
  const base = inicio.portada;
  const fotoPropia = mostrar(temporada?.foto);
  const videoPropio = mostrar(temporada?.video);
  const propio = !!(fotoPropia || videoPropio);
  return {
    frase: mostrar(temporada?.frase) || mostrar(base.frase),
    foto: fotoPropia || mostrar(base.foto),
    fotoAlt: fotoPropia ? mostrar(temporada?.fotoAlt) : mostrar(base.fotoAlt),
    video: propio ? videoPropio : mostrar(base.video),
    videoWebm: propio ? '' : mostrar(base.videoWebm),
  };
}
