Estado: hecho (2026-12-01, commit 0bbcbbd)

# 21 · Colores desde el panel: paletas armadas y un color por local

## Objetivo
Que la CM pueda cambiar los colores de la web desde el panel **sin poder romperla**. Elige una paleta entre
varias probadas, un acento propio para cada local de una escala cerrada y la intensidad del acento.
Un control automático en el build garantiza que todo se siga leyendo. `/cartas` también toma la paleta,
pero su estructura y su ruta no cambian.

## Skills y agentes
- Skill/plugin: `frontend-design` (paletas y escala), `typescript-lsp`.
- Agentes: `contenido` (campos en los dos paneles), `maquetador` (variables CSS y componentes), `verificador`.

## Base actual
Las variables están en `src/layouts/Base.astro`: `--pizarron #1c211e`, `--papel #f4eee3`, `--tarjeta #fffaf2`,
`--vino #7d2a33`, `--vino-oscuro #5f1f27`, `--dorado #e3b766`, `--texto-suave #4a4f4b`.
Primero buscar en todo `src/` los colores escritos a mano (hex, `rgb()`) y pasarlos a variables, así la paleta
llega a todos lados. No se agregan colores sueltos nuevos.

## Modelo de contenido
- Nuevo archivo `src/contenido/apariencia.json`, leído solo vía `src/lib/contenido.ts`, en `.pages.yml`
  (grupo nuevo "Apariencia", con ícono) y en `public/admin/config.yml`:
  - `paleta`: select con nombre amigable y una descripción corta de cada una:
    - `pizarron-vino`: "Pizarrón y vino" (la actual, por defecto).
    - `bosque`: "Bosque patagónico" (verde muy oscuro, papel cálido, acento verde musgo, dorado).
    - `lago`: "Lago Lácar" (azul petróleo oscuro, papel frío, acento azul profundo, arena).
    - `otono`: "Otoño en la cordillera" (marrón tostado, papel crema, acento terracota, mostaza).
    - `nieve`: "Nieve" (versión clara: fondos claros en casi todo, pizarrón solo en encabezado y pie).
  - `intensidad`: "Suave" | "Normal" | "Intensa": mueve el acento dentro de su escala.
- En cada local de `sitio.json`: `color`, select de una **escala cerrada de 8 tonos** que combinen con todas las
  paletas (vino, terracota, mostaza, musgo, bosque, petróleo, ciruela, grafito), con nombre amigable en el panel.
  Por defecto: El Abasto vino, Luisa terracota, Las Barricas ciruela (Herni lo puede cambiar).
- En Sveltia, si el widget `select` permite mostrar una muestra de color, usarla; si no, el nombre alcanza.

## Implementación
- `src/lib/apariencia.ts`: define las paletas y la escala de tonos **en código** (no en el JSON) con todos sus valores
  (`--pizarron`, `--papel`, `--tarjeta`, `--acento`, `--acento-oscuro`, `--detalle`, `--texto`, `--texto-suave`),
  y arma el bloque de variables CSS según lo elegido. Mantener `--vino` como alias de `--acento` para no romper estilos.
- **Control de contraste en el build**: calcular la relación de contraste (WCAG) de texto sobre fondo, botón sobre
  su texto, acento sobre papel y sobre pizarrón. Mínimo 4.5:1 para texto y 3:1 para elementos grandes.
  Si no llega, oscurecer o aclarar el tono hasta que llegue, y dejar un aviso en la consola del build. Nunca falla el build.
  Sumar un test chico (`node --test`) que pruebe todas las combinaciones paleta × intensidad × tono de local.
- `Base.astro` inyecta las variables; `theme-color` toma el pizarrón de la paleta.
- **Color de cada local**: borde o franja de su tarjeta en "Tres casas", su pin en el mapa, sus botones y detalles en
  su carta (`CartaLocal.astro`) y su chip en `/cartas`. El resto de la web usa el acento general.
- Las imágenes para compartir (`src/pages/og/`) toman los colores de la paleta.

## Pasos
1. `git switch dev && git pull`, después `git fetch origin && git merge origin/main` y `git switch -c colores dev`.
2. Pasar colores sueltos a variables. Después paletas, escala, contraste y campos.
3. Probar: `npm run check`, el test de contraste y `npm run build && npm run preview`. Mirar las 5 paletas con las
   3 intensidades en `/`, `/blog`, una nota, `/cartas` y `/las-barricas-del-abasto`, a 360 px y en escritorio.
   Lighthouse de accesibilidad ≥ 95 con la paleta más clara y la más oscura.
4. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide (antes, `git pull`).
5. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] La CM cambia paleta, intensidad y color de cada local desde los dos paneles.
- [ ] Ninguna combinación queda con textos ilegibles (test de contraste en verde).
- [ ] No quedan colores escritos a mano fuera de `apariencia.ts`.
- [ ] `/cartas` y sus redirecciones funcionan igual; solo cambian sus colores.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones (solo colores).
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
