// Los colores elegidos en el panel, listos para usar en las páginas.
// Los valores están en apariencia.ts; la elección, en src/contenido/ (vía contenido.ts).
import { apariencia, sitio, type Local } from './contenido';
import {
  variablesDePaleta, coloresDeTono, cssDeVariables, idDePaleta, idDeIntensidad, idDeTono,
} from './apariencia';
import { temporada } from './temporada';

// La temporada puede traer su propia paleta.
const paleta = idDePaleta(temporada?.paleta || apariencia.paleta);
const intensidad = idDeIntensidad(apariencia.intensidad);
const { variables, avisos } = variablesDePaleta(paleta, intensidad);

export const coloresDeLocal = (local: Local) => coloresDeTono(idDeTono(local.color), paleta, intensidad);

export const colores = variables;
/** El <style> con las variables, para el <head> de cada página. */
export const cssDelTema = cssDeVariables(variables);

/** Variables del local, para el atributo style de su tarjeta. */
export function estiloDeLocal(local: Local): string {
  const c = coloresDeLocal(local);
  return `--local:${c.color};--local-oscuro:${c.oscuro};--local-claro:${c.claro};--local-alt:${c.alt}`;
}

/** En la carta de un local, su color reemplaza al acento en toda la página. */
export function cssDeCartaDeLocal(local: Local): string {
  const c = coloresDeLocal(local);
  return cssDeVariables({
    '--vino': c.color, '--vino-oscuro': c.oscuro, '--acento': c.color, '--acento-oscuro': c.oscuro,
    '--local-claro': c.claro,
  });
}

// El control de contraste nunca frena el build: avisa en la consola, una sola vez.
for (const aviso of new Set([...avisos, ...sitio.locales.flatMap((l) => coloresDeLocal(l).avisos)])) {
  console.warn(`[colores] ${aviso}`);
}
