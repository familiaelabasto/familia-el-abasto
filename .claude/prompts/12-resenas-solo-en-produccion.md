Estado: hecho (2026-11-28, commit 33abb06)

# 12 · Traer reseñas e Instagram solo al publicar en producción

## Objetivo
Hoy `src/lib/resenas.ts` e `src/lib/instagram.ts` consultan Google y Behold en **cualquier** build o
`npm run dev` donde estén las variables. Cada consulta a Google cuenta para las 1.000 gratis del mes y
cada lectura del feed para las 1.200 de Behold. Que solo consulten en el build de producción (`main`);
en local y en las vistas previas de `dev` se usan las manuales.

## Skills y agentes
- Skill/plugin: `typescript-lsp`.
- Agentes: `verificador` (al final). El cambio es chico: lo hace Claude directo.

## Archivos
- `src/lib/entorno.ts`: función nueva `traerExternos(): boolean`.
- `src/lib/resenas.ts` y `src/lib/instagram.ts`: usarla antes de consultar.
- `README.md` y `.claude/prompts/11-…` (nota al pie): explicar la regla.

## Pasos
1. `git switch dev && git fetch origin && git merge origin/main`, después `git switch -c externos-produccion dev`.
2. `traerExternos()` devuelve `true` solo si:
   - `WORKERS_CI_BRANCH` es `main` (la pone Cloudflare Workers Builds; revisar el nombre exacto en la
     documentación de Workers Builds, "build environment variables"), **o**
   - `TRAER_EXTERNOS=1` (para probar a mano en local: `TRAER_EXTERNOS=1 npm run build`).
   En cualquier otro caso devuelve `false`, aunque estén la clave y la URL del feed.
3. En `traerResenas()` y `traerPublicaciones()`: si `traerExternos()` es `false`, devolver las manuales sin
   llamar a la red, con un solo aviso en la consola ("[reseñas] Vista previa/local: se usan las manuales").
4. Probar:
   - `npm run build` con `.env` cargado: no hay pedidos a `places.googleapis.com` ni a `feeds.behold.so`
     (agregar un `console.info` temporal o mirar los avisos) y se ven las manuales.
   - `TRAER_EXTERNOS=1 npm run build`: aparecen las reseñas y los posteos reales (si ya están las claves).
   - `WORKERS_CI_BRANCH=main npm run build`: igual que el anterior.
   - `npm run check` sin errores.
5. Commit en español, verificador ✅, merge a `dev`, borrar la rama, **sin push**.
6. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] En local y en la vista previa de `dev` nunca se consulta a Google ni a Behold.
- [ ] En el build de `main` (o con `TRAER_EXTERNOS=1`) sí se consulta, una vez por local y una vez el feed.
- [ ] El build nunca falla por esto.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
