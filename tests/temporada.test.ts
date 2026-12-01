// Fechas de las temporadas: dentro, fuera, cruzando el año y superpuestas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estaEnTemporada, temporadaVigente } from '../src/lib/vigencia.ts';

test('dentro y fuera, con los dos extremos incluidos', () => {
  const julio = (hoy: string) => estaEnTemporada('2027-07-01', '2027-07-31', hoy);
  assert.ok(julio('2027-07-01') && julio('2027-07-31'));
  assert.ok(!julio('2027-06-30') && !julio('2027-08-01') && !julio('2028-07-15'));
});

test('cruzando el año, con el año de "hasta" bien o sin actualizar', () => {
  for (const hasta of ['2027-01-06', '2026-01-06']) {
    assert.ok(estaEnTemporada('2026-12-15', hasta, '2026-12-31'));
    assert.ok(estaEnTemporada('2026-12-15', hasta, '2027-01-06'));
    assert.ok(!estaEnTemporada('2026-12-15', hasta, '2027-01-07'));
    assert.ok(!estaEnTemporada('2026-12-15', hasta, '2026-12-14'));
  }
});

test('sin las dos fechas, o mal escritas, no se aplica', () => {
  assert.ok(!estaEnTemporada('', '2027-01-06', '2027-01-01'));
  assert.ok(!estaEnTemporada('2027-01-01', undefined, '2027-01-01'));
  assert.ok(!estaEnTemporada('2027-02-30', '2027-03-01', '2027-03-01'));
});

test('superpuestas gana la primera; entre corchetes no cuenta', () => {
  const fechas = { desde: '2026-12-01', hasta: '2026-12-31' };
  const lista = [{ nombre: '[Apagada]', ...fechas }, { nombre: 'Uno', ...fechas }, { nombre: 'Dos', ...fechas }];
  assert.equal(temporadaVigente(lista, '2026-12-20')?.nombre, 'Uno');
  assert.equal(temporadaVigente(lista, '2027-01-02'), undefined);
});
