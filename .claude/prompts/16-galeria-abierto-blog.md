Estado: hecho (2026-12-01, commit 41e0d5a)

# 16 · Galería en Nuestra historia, "Abierto ahora" en los locales y últimas notas del blog

## Objetivo
Tres mejoras en la principal, todas editables desde el panel (Pages CMS y, si ya está el 15, Sveltia):
1. **Galería** en "Nuestra historia": el cliente carga todas las fotos que quiera; se ven 3 y al tocar se abre
   una galería a pantalla completa.
2. **"Abierto ahora"** en la tarjeta de cada local, calculado en el navegador con el horario que ya está cargado.
3. **Últimas notas del blog** en la principal, solas, para que cada nota nueva tenga un link desde `/`.

## Skills y agentes
- Skill/plugin: `frontend-design`, `seo-local`, `typescript-lsp`.
- Agentes: `contenido` (campos y paneles), `maquetador` (componentes), `verificador` (al final).

## Archivos
- `src/contenido/inicio.json`, `src/lib/contenido.ts`, `.pages.yml` y, si existe, `public/admin/config.yml`.
- `src/componentes/inicio/Historia.astro` y nuevo `src/componentes/inicio/Galeria.astro`.
- `src/componentes/inicio/Locales.astro` y nuevo `src/lib/horario.ts`.
- Nuevo `src/componentes/inicio/Notas.astro`, `src/pages/index.astro`.

## 1 · Galería
- `historia.fotos` deja de tener tope de 3: lista sin límite de {`foto`, `fotoAlt`}, en el panel con la ayuda
  "La primera es la grande. Se ven las 3 primeras; el resto, en la galería". No cambiar el nombre del campo.
- En la sección: las 3 primeras como en el diseño; si hay más de 3, la tercera lleva encima "+N" y hay un botón
  "Ver las N fotos".
- Galería con `<dialog>` nativo y poco JS propio (sin librerías pesadas): foto grande con `alt`, contador
  "3 / 12", flechas, cerrar con Esc, deslizar con el dedo en el celu, foco atrapado dentro mientras está abierta
  y devuelto al cerrar. Sin JS, cada miniatura es un link a la foto (sigue funcionando).
- Fotos en carga diferida; las de la galería se cargan recién al abrirla. Respetar `prefers-reduced-motion`.

## 2 · "Abierto ahora"
- `src/lib/horario.ts`: interpretar `horarioSchema` ("Mo-Su 11:00-02:00", con varios tramos separados por coma
  y cierres después de medianoche). Si no se puede interpretar, no mostrar nada.
- En cada tarjeta: un `data-horario` con el horario y un script chico que, con la hora de Argentina
  (`America/Argentina/Buenos_Aires`, no la del celu), muestre "Abierto ahora · cierra a las 00 h" o
  "Cerrado · abre a las 11 h". Se actualiza cada minuto. Sin JS no se muestra nada (el horario escrito ya está).
- Un interruptor en el panel: `locales.mostrarAbierto` (por defecto `true`).
- Probar con horarios que cruzan la medianoche (Luisa cierra a las 2 h) y con un horario mal cargado.

## 3 · Últimas notas del blog
- Sección nueva antes de las preguntas frecuentes: `notas` en `inicio.json` con `mostrar`, `titulo`
  ("Novedades de la casa") y `cantidad` (por defecto 3).
- Toma las notas publicadas (sin borradores) más nuevas, con la misma función que usa `/blog`. Tarjeta con
  foto, fecha, título y resumen, más un botón "Ver todas" a `/blog`. Si no hay notas, la sección no aparece.
- Revisar que la nota de ejemplo (`primera-nota-de-ejemplo.md`) esté como borrador o se borre, para que no
  salga en la principal.

## Pasos
1. `git switch dev && git pull`, después `git fetch origin && git merge origin/main` y `git switch -c galeria-y-mas dev`.
2. `contenido`: campos y paneles. `maquetador`: las tres partes.
3. Probar: `npm run check`, `npm run build && npm run preview`, a 360 px y en escritorio. Galería con teclado
   y con el dedo (emulación móvil), "abierto/cerrado" cambiando la hora del sistema o con un test de `horario.ts`,
   y la sección de notas con 0, 1 y 4 notas.
4. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide
   (antes, `git pull` en `dev` por si el cliente guardó algo desde el panel).
5. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [x] El cliente puede cargar más de 3 fotos y la galería anda con mouse, teclado y dedo.
- [x] Cada local muestra si está abierto con la hora de Argentina, también cuando cierra después de medianoche.
- [x] Las últimas notas aparecen solas en la principal y la sección se oculta si no hay.
- [x] Todo se puede apagar desde el panel; ningún `[` publicado.
- [x] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
