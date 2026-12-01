// Variables de entorno de compilación y pedidos con tiempo máximo, para lo que se trae al publicar
// (reseñas de Google, Instagram). Nada de esto llega al navegador: solo corre en el build.

/**
 * Variable de entorno: primero la del sistema (Cloudflare → Settings → Build → Variables),
 * después la de `.env` (en local). '' si no está.
 */
export function variable(nombre: string): string {
  const sistema = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[nombre];
  const local = (import.meta.env as Record<string, string | undefined>)[nombre];
  return (sistema || local || '').trim();
}

/** fetch que se corta a los `ms` milisegundos. Devuelve el JSON o tira un error con el motivo. */
export async function pedirJson(url: string, opciones: RequestInit = {}, ms = 8000): Promise<unknown> {
  // setTimeout propio (no AbortSignal.timeout): ese temporizador no retiene a Node y,
  // si el pedido queda colgado, el build podría terminar sin escribir la página.
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(new DOMException('Tiempo agotado', 'TimeoutError')), ms);
  try {
    const respuesta = await fetch(url, { ...opciones, signal: control.signal });
    if (!respuesta.ok) throw new Error(`respondió ${respuesta.status}`);
    return await respuesta.json();
  } finally {
    clearTimeout(reloj);
  }
}

/** Mensaje de un error sin datos sensibles (nunca incluye la URL con claves). */
export function motivo(error: unknown): string {
  if (error instanceof Error) return error.name === 'TimeoutError' ? 'no respondió a tiempo' : error.message;
  return String(error);
}

/**
 * ¿Se consultan los servicios externos (reseñas de Google, Instagram)? Solo en el build de producción,
 * para no gastar las consultas gratis del mes en pruebas:
 * - `WORKERS_CI_BRANCH` es `main` (la pone Cloudflare Workers Builds en cada build), o
 * - `TRAER_EXTERNOS=1`, para probar a mano en local: `TRAER_EXTERNOS=1 npm run build`.
 * En local y en las vistas previas de `dev` se usan las manuales, aunque estén la clave y la URL del feed.
 */
export function traerExternos(): boolean {
  return variable('WORKERS_CI_BRANCH') === 'main' || variable('TRAER_EXTERNOS') === '1';
}

/**
 * Local, `npm run dev` y vista previa de `dev`: todo lo que no es el build de producción.
 * Acá se puede mostrar la muestra de reseñas e Instagram; en `main` nunca.
 */
export function esVistaPrevia(): boolean {
  return !traerExternos();
}
