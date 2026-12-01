Estado: hecho (2026-12-01, commit 75573cd)

# 22 · Portada con video y temas de temporada

## Objetivo
Dos personalizaciones más para la CM, después del prompt 21 (paletas):
1. **Video corto en la portada** en vez de la foto, liviano y respetuoso con quien usa datos móviles.
2. **Temas de temporada** con fecha de inicio y fin (invierno, Navidad, verano, Semana Santa…), que se prenden y
   apagan solos con la publicación diaria de las 06:00.
Requiere el prompt 21 hecho (`src/contenido/apariencia.json` y `src/lib/apariencia.ts`).

## Skills y agentes
- Skill/plugin: `frontend-design`, `seo-local`, `typescript-lsp`.
- Agentes: `contenido` (campos en los dos paneles), `maquetador`, `verificador`.

## 1 · Video en la portada
- Campos nuevos en `inicio.portada`: `video` (archivo `.mp4`), `videoWebm` (opcional, `.webm`), y la `foto` actual
  pasa a ser también el póster (la imagen que se ve mientras carga o si no se reproduce).
  Carpeta de medios nueva `public/videos/` en `.pages.yml` (`media` con nombre) y en Sveltia.
- Ayuda en el panel: "10 a 20 segundos, sin sonido, horizontal, menos de 8 MB. Se repite solo."
- En el build: si el video pesa más de 10 MB, aviso en la consola; si pesa más de 25 MB, no se usa (queda la foto) y aviso.
  GitHub no acepta archivos de más de 100 MB: decirlo en la ayuda.
- Comportamiento:
  - Se ve la foto (precargada como hoy, así no empeora la carga). El video se agrega con JS **después** de que carga la página.
  - `muted`, `loop`, `playsinline`, `preload="none"`, `aria-hidden="true"` (es decorativo; el título de la portada sigue siendo texto).
  - **No se reproduce** (queda la foto) si: `prefers-reduced-motion: reduce`, `navigator.connection.saveData`,
    conexión `slow-2g`/`2g`/`3g` (donde exista la API), o la pestaña no está visible.
  - Botón chico de pausa/reproducir, visible y accesible con teclado (los videos de más de 5 s tienen que poder pausarse).
  - El velo oscuro sobre el video es el mismo de la foto, para que el título se siga leyendo.
- SEO: nada cambia (el H1 y la foto siguen igual; el video no va al JSON-LD).

## 2 · Temas de temporada
- En `apariencia.json`, lista `temporadas` de {`nombre`, `desde`, `hasta` (fechas `yyyy-MM-dd`; si `hasta` es antes que
  `desde`, cruza el año, ej. 15/12 al 06/01), `paleta` (opcional, alguna de las del 21), `detalle`, `frase`
  (opcional: reemplaza la frase manuscrita de la portada), `foto` y `video` (opcionales: reemplazan los de la portada)}.
- `detalle`: select de adornos sutiles dibujados en SVG, con la paleta: "Ninguno", "Copos de nieve", "Guirnalda de luces",
  "Hojas de otoño", "Sol de verano". Van en la portada y en el borde del encabezado. Si animan, que sea muy lento y
  nunca con `prefers-reduced-motion`. No tapan el título ni los botones.
- Se aplica la temporada cuya fecha incluya la fecha del build (hora de Argentina). Si se superponen, gana la primera de la lista.
  Con "Republicar la web" a las 06:00 se prende y se apaga sola el día justo. Explicarlo en la ayuda del panel.
- Precargar dos de ejemplo, apagadas por fecha pasada o con `[` en el nombre para que no se publiquen: "Invierno" (julio)
  y "Fiestas" (15/12 al 06/01).
- El aviso destacado (prompt 17) sigue siendo independiente.

## Pasos
1. `git switch dev && git pull`, después `git fetch origin && git merge origin/main` y `git switch -c video-y-temporadas dev`.
2. `contenido`: campos y carpetas de medios en los dos paneles. `maquetador`: video y temporadas.
3. Probar: `npm run check`, `npm run build && npm run preview` a 360 px y en escritorio.
   - Portada con video, sin video, con video muy pesado, con "reducir movimiento" activado y con Save-Data emulado.
   - Lighthouse en celu de `/` con video: Rendimiento ≥ 90 (el video no puede empeorar el LCP).
   - Temporadas: fecha dentro, fuera, cruzando el año y dos superpuestas (con una variable para simular la fecha del build,
     ej. `FECHA_BUILD=2026-12-20 npm run build`).
4. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide (antes, `git pull`).
5. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] La CM sube un video desde el panel y se ve en la portada sin empeorar la carga; con datos ahorrados o "reducir movimiento" se ve la foto.
- [ ] El video se puede pausar.
- [ ] Las temporadas se prenden y apagan solas por fecha, con su paleta, adorno, frase y foto/video.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
