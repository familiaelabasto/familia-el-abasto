Estado: hecho (2026-11-30, commit d27e3d1)

# 13 · Muestra de reseñas e Instagram mientras no hay claves

## Objetivo
Todavía no están las claves de Google ni el feed de Behold, y las listas manuales están vacías, así que
las secciones "Lo que dicen de nosotros" y "Seguinos en Instagram" no aparecen. Queremos verlas para
evaluar el diseño. Para eso, mostrar una **muestra ilustrada** en local y en la vista previa de `dev`,
y que en producción la sección siga oculta hasta tener datos reales.

**Regla firme:** nunca publicar reseñas inventadas ni posteos falsos en producción. La muestra no lleva
nombres de personas ni textos que parezcan reseñas reales, y está marcada como "Vista previa".

## Skills y agentes
- Skill/plugin: `frontend-design`, `typescript-lsp`.
- Agentes: `maquetador` (la muestra), `verificador` (al final).

## Archivos
- `src/lib/entorno.ts`: función nueva `esVistaPrevia(): boolean` = `!traerExternos()`
  (local, `npm run dev` y vista previa de `dev`; nunca el build de `main`).
- `src/lib/resenas.ts` e `src/lib/instagram.ts`: un campo nuevo `muestra: boolean` en el resultado.
- `src/componentes/inicio/Resenas.astro` e `Instagram.astro`: el modo muestra.
- `src/pages/index.astro`: mostrar la sección si hay datos **o** si es muestra.

## Pasos
1. `git switch dev && git fetch origin && git merge origin/main`, después `git switch -c muestra-resenas dev`.
2. En `obtenerResenas()` y `obtenerPublicaciones()`: si no hay nada real (ni de Google/Behold ni manual)
   **y** `esVistaPrevia()`, devolver `muestra: true` con la lista vacía. En producción no cambia nada:
   sin datos, la sección no se renderiza.
3. **Reseñas en muestra** (`maquetador` con `frontend-design`, en el estilo de la sección):
   - 3 tarjetas con la misma forma que las reales: estrellas en dorado tenue, 3 o 4 líneas "esqueleto"
     (barras redondeadas en el color del texto con baja opacidad) en lugar del texto, y un círculo y una
     barra corta en lugar del autor.
   - Una ilustración simple en SVG en línea (un globo de diálogo con una estrella o una mesa con dos copas,
     a trazo, en los colores de la paleta: dorado sobre pizarrón). Nada de logos de Google.
   - Un cartel visible "Vista previa · Acá van a aparecer las reseñas de Google" y, debajo, el resumen por
     local también en esqueleto ("★ —,— · — reseñas").
4. **Instagram en muestra**:
   - Grilla de 6 cuadrados con la misma medida que la real. Usar las fotos que ya están en `public/fotos/`
     (salón, cava, plato), recortadas en cuadrado, con un velo y un ícono de cámara a trazo en SVG
     (sin el logo de Instagram), o, si no alcanza, cuadrados con un degradé de la paleta y el ícono.
   - Cartel "Vista previa · Acá van a aparecer los últimos posteos de Instagram". Los cuadrados no llevan
     link a posteos; el botón "Ver más en Instagram" sí lleva al perfil real.
5. Accesibilidad: los esqueletos y la ilustración con `aria-hidden="true"`; el cartel de vista previa como
   texto real. Respetar `prefers-reduced-motion` si se suma un brillo animado a los esqueletos.
6. Probar:
   - `npm run dev` y `npm run build && npm run preview`: se ven las dos muestras con su cartel, a 360 px y en escritorio.
   - `WORKERS_CI_BRANCH=main npm run build`: las dos secciones **no** aparecen en `dist/index.html`
     (buscar "Vista previa" en `dist/`: cero resultados).
   - Cargar una reseña manual en `inicio.json` (sin commitearla): se ve la reseña real y no la muestra.
   - `npm run check` sin errores.
7. Commits en español, verificador ✅ (sumarle la búsqueda de "Vista previa" en el build de `main`),
   merge a `dev`, borrar la rama, **sin push**.
8. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] En local y en la vista previa de `dev` se ven las dos secciones con la muestra ilustrada y el cartel.
- [ ] En el build de `main` sin datos, las secciones no aparecen y no hay ningún "Vista previa" en `dist/`.
- [ ] Con datos reales (manuales o automáticos) la muestra no se ve nunca.
- [ ] La muestra no tiene nombres ni textos que parezcan reseñas reales, ni logos de Google o Instagram.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
