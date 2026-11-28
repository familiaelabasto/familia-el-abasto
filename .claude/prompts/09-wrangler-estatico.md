Estado: hecho (2026-11-28, commit b53db6a)

# 09 · Publicar como Worker con assets estáticos (`wrangler.jsonc`)

Arreglo urgente de publicación. Agente: `verificador`. Rama `wrangler-estatico` desde `dev`.
Merge a `dev`, sin push.

## Problema

Cloudflare publica con `npx wrangler deploy`. Sin config, wrangler se autoconfigura, agrega
`@astrojs/cloudflare` y el prerender falla porque `sharp` no existe en workerd.

## Pasos

1. Crear `wrangler.jsonc` en la raíz:
   ```jsonc
   {
     "name": "familia-el-abasto",
     "compatibility_date": "2026-11-01",
     "assets": { "directory": "./dist", "not_found_handling": "404-page", "html_handling": "drop-trailing-slash" }
   }
   ```
   Sin `"main"` (no hay Worker, solo archivos estáticos). No agregar `@astrojs/cloudflare`.
2. Sumar `wrangler` como devDependency (versión fija) para que Cloudflare no lo baje cada vez.
3. Probar local: `npm run build && npx wrangler deploy --dry-run`. Tiene que pasar sin autoconfig y listar los assets.
4. Comprobar con `npx wrangler dev`: `/cartas` (200), `/menus` → `/cartas` (301),
   `/barricas` → `/las-barricas-del-abasto` (301), una ruta inexistente → `404.html`.
5. README: documentar que se publica como Worker con assets estáticos (`wrangler.jsonc`) y que no se
   debe agregar el adaptador de Cloudflare.

## Terminado cuando

- `--dry-run` pasa sin tocar `astro.config.mjs` ni agregar dependencias de Cloudflare.
- Las cuatro comprobaciones de `wrangler dev` dan lo esperado.
- `verificador` da ✅ y la rama está mergeada a `dev` (sin push).
