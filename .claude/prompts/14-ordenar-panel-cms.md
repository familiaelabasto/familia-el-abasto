Estado: hecho (2026-11-30, commit f02b89e)

# 14 · Ordenar el panel de Pages CMS y sumar opciones de diseño por sección

## Objetivo
Que el panel le resulte claro al dueño: entradas agrupadas y con ícono, nombres y ayudas en criollo y
los campos técnicos al final. Además, que desde el panel pueda elegir el fondo de cada sección de la
principal y de qué lado va la foto de la historia. El aspecto del panel en sí (colores, logo) no se puede
cambiar en Pages CMS. No se cambia la estructura de los JSON salvo los campos nuevos de diseño.

## Skills y agentes
- Skill/plugin: `frontend-design` (variantes de sección), `typescript-lsp`.
- Agentes: `contenido` (`.pages.yml` y JSON), `maquetador` (variantes en los componentes), `verificador`.

## Archivos
- `.pages.yml`: lo principal de este prompt.
- `src/contenido/inicio.json` y `src/lib/contenido.ts`: campos nuevos `fondo` y `fotoLado` (ver abajo).
- `src/componentes/inicio/*.astro`: aplicar las variantes.

## Referencia de Pages CMS (docs en pagescms.org/docs/configuration)
- Entradas de `content`: `label`, `icon` (nombre de Hugeicons, ej. `News01`; si no existe usa el ícono por
  defecto, así que **verificar cada nombre en hugeicons.com**), `create.label` en colecciones.
- Grupos: `{ name, type: group, label, icon, items: [...] }`. El orden del panel es el orden en `content`.
- Colecciones: `view` (`fields`, `primary`, `sort`, `search`, `default`).
- Campos: `label`, `description`, `required`, `hidden`, `readonly`, `default`, `list`, `options`.
- `select` con `options.values` para las opciones de diseño.

## Pasos
1. `git switch dev && git fetch origin && git merge origin/main`, después `git switch -c panel-cms dev`.
2. **Grupos y orden del panel** (con ícono cada uno):
   1. "Página principal": la entrada `inicio`.
   2. "Locales": `sitio`, renombrada "Datos de los locales y del grupo".
   3. "Cartas (página del QR)": `cartas`.
   4. "Blog y páginas": `blog` (con `create.label: Nueva nota`) y `paginas` (`create.label: Nueva página`).
   Revisar que los `name` de las entradas no cambien: Pages CMS los usa como identificador.
3. **Nombres y ayudas**: recorrer todos los campos. El `label` corto y en criollo, y la `description` con un
   ejemplo real ("Ej. …"). Que ninguna ayuda hable de JSON, slug, schema ni código. Los textos para Google
   empiezan con "Para Google:".
4. **Campos técnicos al final** de cada local, en este orden y sin cambiar el JSON: `horarioSchema`, `googlePlaceId`,
   `cartaSlug`, `codigoPostal`, `provincia`. `dominio` del grupo pasa a `readonly: true`.
5. **Listas**: en el blog, columnas `titulo`, `fecha` y `borrador`, búsqueda por título y orden por fecha
   (más nuevas primero). En páginas, `titulo`, `enMenu` y `borrador`. Locales y secciones colapsadas con el
   nombre como resumen (ya está en locales; sumarlo en las listas de la principal: platos, preguntas, reseñas manuales).
6. **Opciones de diseño por sección** (en `inicio.json`, `.pages.yml` como `select`, tipadas en `contenido.ts`):
   - `fondo`: "Oscuro (pizarrón)" | "Claro (papel)" en historia, cocina, locales, reseñas, instagram y preguntas.
     Por defecto, el del diseño. Valores guardados: `pizarron` / `papel`.
   - `fotoLado` en historia: "Fotos a la derecha" | "Fotos a la izquierda" (`derecha` por defecto). En el celu siempre van abajo del texto.
   - El `maquetador` aplica las variantes con las clases que ya existen (`seccion--pizarron` / `seccion--papel`),
     revisando contraste de textos, botones y estrellas en los dos fondos. Si dos secciones seguidas quedan con
     el mismo fondo, sumar un separador sutil para que no se peguen.
7. Probar: `npm run check` y `npm run build`. Cambiar cada `fondo` y `fotoLado` en `inicio.json` y mirar `/` a 360 px y en escritorio.
   Validar `.pages.yml` (YAML válido) y, si Herni puede, abrir la rama en app.pagescms.org para ver el panel.
8. Commits en español, verificador ✅, merge a `dev`, borrar la rama, **sin push**.
9. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] El panel muestra 4 grupos con ícono, en ese orden, con nombres y ayudas claras.
- [ ] Los campos técnicos de cada local están al final; ningún dato existente se perdió ni cambió de lugar en el JSON.
- [ ] Fondo y lado de la foto se cambian desde el panel y la página se ve bien en todas las combinaciones.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- Los `name` de las entradas y campos existentes de `.pages.yml` (romperían lo que el cliente ya cargó).
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
