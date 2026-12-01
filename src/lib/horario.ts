// Interpreta el horario en formato schema.org de cada local ("Mo-Su 11:00-02:00") y dice si está
// abierto en un momento dado, con la hora de Argentina (no la del celular de quien mira).
// Lógica pura, sin DOM ni contenido: la usan el build y los scripts del navegador.

const ZONA = 'America/Argentina/Buenos_Aires';

// Formato: "Mo-Su 11:00-24:00", "Mo,We 09:00-13:00". Varios grupos se separan con coma:
// "Mo-Fr 12:00-16:00, Sa-Su 12:00-24:00".
const DIA = '(?:Mo|Tu|We|Th|Fr|Sa|Su)';
const DIAS = `${DIA}(?:-${DIA})?(?:,${DIA}(?:-${DIA})?)*`;
const HORA = '(?:(?:[01]\\d|2[0-3]):[0-5]\\d|24:00)';
const GRUPO = `${DIAS} ${HORA}-${HORA}`;
const HORARIO = new RegExp(`^${GRUPO}(?:\\s*,\\s*${GRUPO})*$`);
const GRUPO_GLOBAL = new RegExp(GRUPO, 'g');

const CODIGOS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const CODIGOS_INTL = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const NOMBRES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const DIA_EN_MINUTOS = 24 * 60;
const SEMANA = 7 * DIA_EN_MINUTOS;

/** Minutos desde el lunes a las 00:00. El fin puede pasar de la semana (domingo a la madrugada del lunes). */
type Tramo = [desde: number, hasta: number];

/** Cuándo abre o cierra, visto desde "ahora". */
export interface Momento {
  /** Hora del día, en minutos desde las 00:00. */
  minutos: number;
  /** 0 = lunes ... 6 = domingo. */
  dia: number;
  /** 0 = hoy, 1 = mañana... */
  enDias: number;
  /** Cuántos minutos faltan. */
  faltan: number;
}

export type Estado =
  /** `cierra` es null si no cierra nunca (abierto las 24 horas, todos los días). */
  | { abierto: true; cierra: Momento | null }
  | { abierto: false; abre: Momento };

/** Los grupos de un horario bien escrito ("Mo-Fr 12:00-16:00"), o undefined si no respeta el formato. */
export function gruposDeHorario(horario: string | undefined): string[] | undefined {
  const texto = horario?.trim().replace(/\s+/g, ' ');
  if (!texto || !HORARIO.test(texto)) return undefined;
  return texto.match(GRUPO_GLOBAL) ?? undefined;
}

const enMinutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));

/** "Mo,Fr-Su" -> [0, 4, 5, 6]. Un rango puede dar la vuelta a la semana ("Sa-Mo"). */
function diasDe(texto: string): number[] {
  return texto.split(',').flatMap((parte) => {
    const [primero, ultimo = primero] = parte.split('-').map((codigo) => CODIGOS.indexOf(codigo));
    const cantidad = ((ultimo - primero + 7) % 7) + 1;
    return Array.from({ length: cantidad }, (_, i) => (primero + i) % 7);
  });
}

/** Los ratos de la semana en que está abierto, ya unidos. null si el horario no se entiende. */
export function tramosDeHorario(horario: string | undefined): Tramo[] | null {
  const grupos = gruposDeHorario(horario);
  if (!grupos) return null;

  const sueltos: Tramo[] = [];
  for (const grupo of grupos) {
    const [dias, horas] = grupo.split(' ');
    const [abre, cierra] = horas.split('-').map(enMinutos);
    // Abrir y cerrar a la misma hora, o abrir a las 24, no se sabe qué quiere decir.
    if (abre === cierra || abre === DIA_EN_MINUTOS) return null;
    // Cerrar "antes" de abrir es cerrar al día siguiente.
    const duracion = (cierra > abre ? cierra : cierra + DIA_EN_MINUTOS) - abre;
    for (const dia of diasDe(dias)) {
      const desde = dia * DIA_EN_MINUTOS + abre;
      const hasta = desde + duracion;
      sueltos.push([desde, Math.min(hasta, SEMANA)]);
      // Lo que se pasa del domingo a la noche es la madrugada del lunes.
      if (hasta > SEMANA) sueltos.push([0, hasta - SEMANA]);
    }
  }

  const unidos: Tramo[] = [];
  for (const [desde, hasta] of sueltos.sort((a, b) => a[0] - b[0])) {
    const ultimo = unidos.at(-1);
    if (ultimo && desde <= ultimo[1]) ultimo[1] = Math.max(ultimo[1], hasta);
    else unidos.push([desde, hasta]);
  }
  // Si llega hasta el domingo a las 24 y sigue el lunes a las 00, es un solo rato.
  const primero = unidos[0];
  const ultimo = unidos[unidos.length - 1];
  if (unidos.length > 1 && primero[0] === 0 && ultimo[1] === SEMANA) {
    ultimo[1] = SEMANA + primero[1];
    unidos.shift();
  }
  return unidos;
}

/** Minuto de la semana en Argentina. */
function minutoDeLaSemana(fecha: Date): number {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(fecha);
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((p) => p.type === tipo)?.value ?? '';
  return CODIGOS_INTL.indexOf(parte('weekday')) * DIA_EN_MINUTOS + Number(parte('hour')) * 60 + Number(parte('minute'));
}

function momento(ahora: number, faltan: number): Momento {
  const cuando = ahora + faltan;
  return {
    minutos: cuando % DIA_EN_MINUTOS,
    dia: Math.floor(cuando / DIA_EN_MINUTOS) % 7,
    enDias: Math.floor(cuando / DIA_EN_MINUTOS) - Math.floor(ahora / DIA_EN_MINUTOS),
    faltan,
  };
}

/** Si está abierto o cerrado en ese instante. null si el horario no se entiende. */
export function estadoDeHorario(horario: string | undefined, fecha: Date = new Date()): Estado | null {
  const tramos = tramosDeHorario(horario);
  if (!tramos?.length) return null;
  const ahora = minutoDeLaSemana(fecha);
  if (tramos[0][0] === 0 && tramos[0][1] === SEMANA) return { abierto: true, cierra: null };

  for (const [desde, hasta] of tramos) {
    // El segundo caso es la madrugada del lunes de un rato que empezó el domingo.
    for (const minuto of [ahora, ahora + SEMANA]) {
      if (minuto >= desde && minuto < hasta) return { abierto: true, cierra: momento(ahora, hasta - minuto) };
    }
  }
  const faltan = Math.min(...tramos.map(([desde]) => (desde - ahora + SEMANA) % SEMANA));
  return { abierto: false, abre: momento(ahora, faltan) };
}

/** "a las 00 h", "a las 11:30 h", "a la 1 h". */
function aLas(minutos: number): string {
  const hora = Math.floor(minutos / 60);
  const resto = minutos % 60;
  const numero = hora === 0 ? '00' : String(hora);
  const reloj = resto ? `${numero}:${String(resto).padStart(2, '0')}` : numero;
  return `${hora === 1 ? 'a la' : 'a las'} ${reloj} h`;
}

/** "Abierto ahora · cierra a las 00 h", "Cerrado · abre mañana a las 11 h". */
export function textoDeEstado(estado: Estado): string {
  if (estado.abierto) {
    const { cierra } = estado;
    if (!cierra) return 'Abierto ahora · las 24 h';
    // Solo se nombra el día si falta más de un día para cerrar.
    const dia = cierra.faltan > DIA_EN_MINUTOS ? `el ${NOMBRES[cierra.dia]} ` : '';
    return `Abierto ahora · cierra ${dia}${aLas(cierra.minutos)}`;
  }
  const { abre } = estado;
  const dia = abre.enDias === 0 ? '' : abre.enDias === 1 ? 'mañana ' : `el ${NOMBRES[abre.dia]} `;
  return `Cerrado · abre ${dia}${aLas(abre.minutos)}`;
}
