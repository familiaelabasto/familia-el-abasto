Estado: hecho (2026-11-28, commit c2974aa)

# 07 · Limpiar la publicación (el sitio ya está en Cloudflare Pages)

## Objetivo

GitHub Pages ya no se usa: Cloudflare Pages publica cada push a `main`. Sacar lo viejo y sumar
un workflow para republicar (y así traer los precios nuevos de smaalacarta) sin hacer un commit.

## Tareas

1. Borrar `.github/workflows/github-pages.yml` y `public/CNAME`.
2. Nuevo `.github/workflows/republicar.yml`:
   - Dispara el deploy hook de Cloudflare: `curl -fsS -X POST "$CF_DEPLOY_HOOK"`
     (secreto `CF_DEPLOY_HOOK`, ya cargado en GitHub).
   - Se ejecuta a mano (`workflow_dispatch`, nombre "Republicar la web (traer precios de smaalacarta)")
     y todos los días a las 06:00 de Argentina (cron `0 9 * * *`).
   - Si el secreto no está, falla con un mensaje claro.
3. README: sacar "Publicación provisoria en GitHub Pages" y la tabla de DNS de GitHub. Explicar que
   publica Cloudflare Pages (`main` = producción) y cómo republicar después de cambiar precios en
   smaalacarta: GitHub → Actions → "Republicar la web" → Run workflow (o esperar la corrida diaria).
   Sumar `CARTAS_API` a la configuración de build de Cloudflare como opcional.
4. CLAUDE.md: en la tabla de ramas, aclarar que `main` se publica en Cloudflare Pages. Sumar el workflow de republicar.

## No tocar

- `/cartas` ni las redirecciones (`public/_redirects` y las páginas `src/pages/menu.astro`, etc.).

## Agente

- `verificador` antes de mergear.

## Git

Rama `limpiar-publicacion` desde `dev`. Al terminar: merge a `dev`, borrar la rama, sin push.

## Terminado cuando

- No queda rastro de GitHub Pages (workflow, CNAME, README).
- `republicar.yml` es YAML válido y falla claro sin el secreto.
- `npm run build` anda y el verificador da ✅.
