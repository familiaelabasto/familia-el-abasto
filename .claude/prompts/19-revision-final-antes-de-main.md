Estado: hecho (2026-12-01, commit 6acc2f5)

# 19 · Revisión final antes de pasar a producción

## Objetivo
Dejar `dev` listo para pasar a `main`: rápido, accesible, sin datos pendientes publicados, con el SEO completo
y con el panel guardando donde corresponde. **El merge a `main` y el push los hace Claude solo con el OK
explícito de Herni**, al final y por separado.

## Skills y agentes
- Skill/plugin: `seo-local`, `frontend-design`, `typescript-lsp`.
- Agentes: `verificador` (principal), `maquetador` y `contenido` para los arreglos que salgan.

## Pasos
1. `git switch dev && git pull`, después `git fetch origin && git merge origin/main` y `git switch -c revision-final dev`.
2. **Fotos que sube el cliente.** Las del panel llegan tal cual (ej. `public/fotos/elabasto.jpeg`, sin achicar).
   Sumar un paso de build que genere versiones `.webp` de varios anchos para todo `public/fotos/` (con `sharp`,
   que ya viene con Astro) y que los componentes usen `srcset`. El original no se toca, así el panel sigue igual.
   Si una foto pesa más de 2 MB, aviso en la consola del build.
3. **Velocidad y accesibilidad.** Lighthouse en modo celu sobre `/`, `/blog`, una nota y `/cartas`:
   Rendimiento ≥ 90, Accesibilidad ≥ 95, Buenas prácticas ≥ 95, SEO 100. Arreglar lo que baje de eso.
   Revisar contraste en las dos variantes de fondo, foco visible, `alt` en todas las fotos y que todo se pueda usar con teclado.
4. **Datos pendientes.** Buscar `[` en todo `dist/` y en los JSON: armar en el README una lista "Datos pendientes"
   con lo que falta cargar (ej. textos entre corchetes, coordenadas sin confirmar, `googlePlaceId` vacío).
5. **SEO.** Validar el JSON-LD de `/`, una nota y la carta de Las Barricas (sin errores en el validador de schema.org).
   Title y description únicos por página, canonical, `og:image` en cada una, sitemap y `robots.txt`
   (con `/admin` bloqueado), `llms.txt` y `llms-full.txt` al día.
6. **Rutas que no se pueden romper.** `/cartas` (200), `/menus`, `/menu`, `/qr`, `/carta` → `/cartas` (301),
   `/barricas` → `/las-barricas-del-abasto` (301), una ruta inexistente → 404. Con `npx wrangler dev`.
7. **Paneles.**
   - Sveltia: dejar `branch: main` **comentado** y listo para cambiar, con la nota de que se cambia al hacer el merge.
     El cambio real a `main` lo decide Herni (si eligen Sveltia, primero va el Worker de login).
   - Pages CMS: anotar en el README que en app.pagescms.org hay que elegir la rama `main` para que lo que guarde
     el cliente se publique.
8. **Producción.** Revisar que en el build de `main` (`WORKERS_CI_BRANCH=main npm run build`) no aparezca
   "Vista previa" en `dist/` y que reseñas e Instagram se oculten si no hay claves.
9. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide.
10. Dejar en el README un resumen "Para pasar a producción" con los comandos del CLAUDE.md y lo que hay que hacer
    después (cargar el sitemap en Search Console, claves de Google y Behold, cambiar la rama de los paneles).
11. Marcar este prompt: `Estado: hecho (fecha, commit)`. **No mergear a `main`**: avisarle a Herni que está listo.

## Terminado cuando
- [ ] Lighthouse en celu con los mínimos de arriba en las cuatro páginas.
- [ ] Fotos del panel optimizadas sin que el cliente tenga que hacer nada.
- [ ] Ningún `[` publicado; lista de datos pendientes en el README.
- [ ] Rutas del QR y redirecciones intactas.
- [ ] Agente verificador: ✅ y `dev` listo para que Herni dé el OK a producción.

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc` (salvo que haga falta para las vistas previas), `astro.config.mjs` (nunca `@astrojs/cloudflare`) y `.github/workflows/`.
