Estado: hecho (2026-12-01, commit b61dfdd)

# 15 · Probar Sveltia CMS en `/admin` (en paralelo con Pages CMS)

## Objetivo
Sumar un panel Sveltia CMS en `/admin` que edite **los mismos archivos** que Pages CMS
(`src/contenido/*.json`, `src/contenido/paginas/*.md`, `src/contenido/blog/*.md`, fotos en `public/fotos/`),
para mostrárselo a la CM del cliente en la vista previa de `dev`. Pages CMS queda como está hasta que
decidan. No se cambia ningún JSON ni el código de la web.

## Skills y agentes
- Skill/plugin: `seo-local` (que `/admin` no se indexe), `typescript-lsp`.
- Agentes: `contenido` (config del panel), `verificador` (al final).

## Archivos
- Nuevo: `public/admin/index.html`: carga Sveltia CMS desde su CDN, con versión fija
  (revisar en la documentación de Sveltia, github.com/sveltia/sveltia-cms, la URL y la versión estable actual).
  `<meta name="robots" content="noindex">` y título "Panel · Familia El Abasto".
- Nuevo: `public/admin/config.yml`: la configuración del panel.
- `public/_headers`: `X-Robots-Tag: noindex` para `/admin/*`.
- `src/pages/robots.txt.ts`: `Disallow: /admin`. Revisar que el sitemap no la incluya.
- `README.md`: sección "Panel Sveltia (prueba)".

## Configuración (`config.yml`)
- `backend`: `name: github`, `repo: familiaelabasto/familia-el-abasto`, **`branch: dev`** (para que la prueba
  no publique en producción; al pasar a `main` se cambia a `main`, dejarlo anotado con un comentario).
- `media_folder: public/fotos`, `public_folder: /fotos`.
- `site_url` y `display_url`: el dominio. `logo_url`: el logo de `public/fotos/`.
- `locale: es` si Sveltia lo soporta (revisar en la documentación).
- **Colecciones**, una por cada entrada de `.pages.yml`, con los **mismos nombres de campo, labels y ayudas**
  (`hint` en Sveltia), en el mismo orden y agrupadas igual:
  - Carpetas: `paginas` y `blog` (`folder`, `extension: md`, `format: frontmatter`, `create: true`,
    `slug` desde el título, `sortable_fields`, `summary`). El cuerpo como `widget: markdown`.
  - Archivos: `inicio`, `sitio`, `cartas` como colecciones de tipo `files` apuntando a cada JSON.
  - Equivalencias: string→`string`, text→`text`, rich-text→`markdown`, image→`image`, boolean→`boolean`,
    number→`number`, date→`datetime` (con el mismo formato `yyyy-MM-dd`, sin hora), select→`select`,
    object→`object`, `list: true`→`widget: list` con `fields` (o `field` si es una lista simple).
  - Mantener los `required`, `default` y `maxlength` (`pattern` si hace falta).
- Si algo de `.pages.yml` no tiene equivalente, anotarlo en el README y dejar el campo editable como texto.

## Pasos
1. `git switch dev && git pull && git fetch origin && git merge origin/main`, después `git switch -c panel-sveltia dev`.
2. Crear `public/admin/` y la config. Validar el YAML.
3. Probar en local: `npm run dev` y abrir `http://localhost:4321/admin`. Sveltia permite trabajar sobre la carpeta
   local ("Work with Local Repository") desde Chrome/Edge: abrir cada colección y cada archivo, y comprobar que
   **guardar sin cambiar nada no modifica los JSON** (`git diff` vacío o solo de formato). Si cambia el formato
   (orden de claves, saltos de línea), anotarlo.
4. Cambiar un texto de la principal y una foto desde el panel local y comprobar que `npm run build` lo muestra.
   Después descartar esos cambios.
5. `npm run check` y `npm run build`: `/admin` está en `dist/admin/`, con noindex, fuera del sitemap y con `Disallow` en robots.
6. Commits en español, verificador ✅, merge a `dev`, borrar la rama. **Push de `dev` solo si Herni lo pide**
   (lo va a pedir para la demo).
7. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Después del prompt (lo hace Herni)
- **Demo:** en GitHub → Settings → Developer settings → Fine-grained tokens, crear un token solo para
  `familiaelabasto/familia-el-abasto`, con permiso Contents: Read and write, que venza en 7 días. Entrar a
  `https://dev-familia-el-abasto.familiaelabasto.workers.dev/admin` y elegir "Sign in with Token".
  No compartir el token con nadie.
- **Login definitivo (si eligen Sveltia):** publicar el Worker `sveltia-cms-auth` (botón "Deploy to Cloudflare"
  en su repo), crear una OAuth App en GitHub con el callback que indica su README, cargar las variables y sumar
  `base_url` del Worker al `backend` de `config.yml`. Después sacar Pages CMS (`.pages.yml`) en otro prompt.

## Terminado cuando
- [ ] `/admin` abre Sveltia con el logo, y todas las secciones de Pages CMS están, con los mismos campos.
- [ ] Guardar desde el panel no rompe ni reordena los JSON; la web se arma igual.
- [ ] `/admin` no se indexa (noindex, robots, fuera del sitemap).
- [ ] El panel guarda en `dev`, no en `main`.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `.pages.yml` (Pages CMS sigue andando en paralelo).
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
