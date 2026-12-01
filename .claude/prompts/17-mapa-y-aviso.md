Estado: pendiente (código en dev, commit c0181b7; falta que Herni confirme las coordenadas)

# 17 · Mapa de los tres locales y aviso destacado en la principal

## Objetivo
Dos secciones nuevas en `/`, editables desde el panel (Pages CMS y, si ya está el 15, Sveltia):
1. **Mapa** con los tres locales, liviano y que no frene la carga de la página.
2. **Aviso destacado**: una franja que el cliente prende y apaga (promo, evento, "Próximamente en Buenos Aires"),
   con fechas para que se apague sola.
Requiere el prompt 16 hecho.

## Skills y agentes
- Skill/plugin: `frontend-design`, `seo-local`, `typescript-lsp`.
- Agentes: `contenido`, `maquetador`, `verificador`.

## Archivos
- `src/contenido/sitio.json` (coordenadas de cada local), `src/contenido/inicio.json`, `src/lib/contenido.ts`,
  `.pages.yml` y, si existe, `public/admin/config.yml`.
- Nuevos `src/componentes/inicio/Mapa.astro` y `Aviso.astro`; `src/pages/index.astro`; `src/lib/seo.ts`.

## 1 · Mapa
- Campos nuevos en cada local: `latitud` y `longitud` (número), al final con los técnicos, con la ayuda
  "En Google Maps, clic derecho sobre el local → el primer renglón son los dos números. Ej. -40.1572, -71.3523".
  Cargar las de los tres locales buscándolas por dirección y **pedirle a Herni que las confirme** antes de dar el prompt por hecho.
- Sección `mapa` en `inicio.json`: `mostrar`, `titulo` ("Dónde estamos"), `bajada` opcional.
- Mapa con Leaflet (paquete npm, versión fija) y teselas de OpenStreetMap con su atribución visible.
  Se carga **recién cuando la sección entra en pantalla** (`IntersectionObserver` + `import()` dinámico);
  antes se ve un fondo con el mismo tamaño para que la página no salte.
- Tres pines con el color de la marca; al tocar, un globito con nombre, dirección, "Abierto ahora" (reusar
  `horario.ts` del 16) y "Cómo llegar" (usa `linkMapa` de `contenido.ts`). El zoom encuadra los tres.
- Sin JS o si no carga: una lista de los tres locales con su link "Cómo llegar".
- Desplazar el mapa con un dedo no debe atrapar el scroll de la página en el celu (`dragging` solo con dos dedos
  o un botón "Mover el mapa").
- SEO: sumar `geo` (`GeoCoordinates`) a cada `Restaurant` del JSON-LD cuando haya coordenadas.
- Un local sin coordenadas no aparece en el mapa; si ninguno tiene, la sección no se muestra.

## 2 · Aviso destacado
- Sección `aviso` en `inicio.json`: `mostrar` (por defecto `false`), `etiqueta` (ej. "Novedad"), `titulo`,
  `texto`, `boton` {`texto`, `link`}, `foto` opcional, `desde` y `hasta` (fechas opcionales, `yyyy-MM-dd`).
- Va entre la portada y "Nuestra historia", en vino o dorado sobre pizarrón, en una franja que no compite con la portada.
- Se muestra si `mostrar` está prendido **y** la fecha del build (hora de Argentina) cae entre `desde` y `hasta`.
  Como "Republicar la web" corre todos los días a las 06:00, se prende y apaga solo en la fecha justa.
  Dejarlo explicado en la ayuda del panel.
- Links externos con `target="_blank" rel="noopener"`.

## Pasos
1. `git switch dev && git pull`, después `git fetch origin && git merge origin/main` y `git switch -c mapa-y-aviso dev`.
2. `contenido`: campos y paneles. `maquetador`: las dos secciones.
3. Probar: `npm run check`, `npm run build && npm run preview` a 360 px y en escritorio. Revisar que Leaflet no se
   descargue hasta bajar al mapa (pestaña Red), que el scroll en el celu no se trabe, y el aviso con fechas pasadas,
   futuras y vacías.
4. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide
   (antes, `git pull` en `dev`).
5. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] El mapa muestra los tres locales con coordenadas confirmadas por Herni y no frena la carga de la página.
- [ ] El aviso se prende y apaga desde el panel y respeta las fechas.
- [ ] JSON-LD válido con `geo`; ningún `[` publicado.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
