// Todas las combinaciones paleta × intensidad × tono de local se tienen que leer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PALETAS, TONOS, INTENSIDADES, MINIMO_TEXTO, MINIMO_GRANDE, contraste, variablesDePaleta, coloresDeTono,
  idDePaleta, idDeTono, idDeIntensidad, type IdDePaleta, type IdDeTono,
} from '../src/lib/apariencia.ts';

const paletas = Object.keys(PALETAS) as IdDePaleta[];
const tonos = Object.keys(TONOS) as IdDeTono[];

function seLee(texto: string, fondo: string, minimo: number, que: string) {
  const c = contraste(texto, fondo);
  assert.ok(c >= minimo, `${que}: ${texto} sobre ${fondo} da ${c.toFixed(2)} (mínimo ${minimo})`);
}

test('la cuenta de contraste', () => {
  assert.equal(Math.round(contraste('#000000', '#ffffff')), 21);
  assert.equal(contraste('#7d2a33', '#7d2a33'), 1);
});

test('un valor vacío o desconocido cae en el diseño original', () => {
  assert.equal(idDePaleta(''), 'pizarron-vino');
  assert.equal(idDePaleta('toString'), 'pizarron-vino');
  assert.equal(idDeTono(undefined), 'vino');
  assert.equal(idDeIntensidad('fuerte'), 'normal');
});

test('la paleta original no cambia', () => {
  const { variables, avisos } = variablesDePaleta('pizarron-vino', 'normal');
  assert.deepEqual(avisos, []);
  assert.equal(variables['--pizarron'], '#1c211e');
  assert.equal(variables['--vino'], '#7d2a33');
  assert.equal(variables['--dorado'], '#e3b766');
});

for (const paleta of paletas) {
  for (const intensidad of INTENSIDADES) {
    test(`${paleta} · ${intensidad}`, () => {
      const { variables: v } = variablesDePaleta(paleta, intensidad);
      const texto = (a: string, b: string) => seLee(v[a], v[b], MINIMO_TEXTO, `${a} / ${b}`);
      for (const fondo of ['--papel', '--tarjeta', '--relleno']) {
        for (const color of ['--texto', '--texto-suave', '--acento', '--detalle-oscuro']) texto(color, fondo);
      }
      // Botones: letra clara sobre el acento, y letra oscura sobre papel.
      for (const fondo of ['--acento', '--acento-oscuro']) {
        texto('--papel', fondo);
        texto('--detalle-sobre-acento', fondo);
      }
      for (const color of ['--papel', '--detalle', '--acento-claro']) texto(color, '--pizarron');
      texto('--papel', '--pizarron-hover');
      for (const color of ['--alt-texto', '--alt-acento', '--alt-oro']) texto(color, '--alt-fondo');

      for (const tono of tonos) {
        const c = coloresDeTono(tono, paleta, intensidad);
        for (const fondo of [v['--papel'], v['--tarjeta'], v['--relleno']]) {
          seLee(c.color, fondo, MINIMO_TEXTO, `${tono} sobre claro`);
        }
        seLee(v['--papel'], c.color, MINIMO_TEXTO, `botón ${tono}`);
        seLee(v['--papel'], c.oscuro, MINIMO_TEXTO, `botón ${tono} (mouse encima)`);
        seLee(c.claro, v['--pizarron'], MINIMO_GRANDE, `${tono} sobre pizarrón`);
        seLee(c.alt, v['--alt-fondo'], MINIMO_GRANDE, `${tono} sobre sección`);
      }
    });
  }
}
