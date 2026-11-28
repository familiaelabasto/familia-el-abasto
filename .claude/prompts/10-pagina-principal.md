Estado: hecho (2026-11-28, commit 4bca730)

# 10 · Página principal (`/`) según el diseño, editable desde Pages CMS

## Objetivo
Reemplazar el "en construcción" de `/` por la principal del diseño
(`referencia/diseno-principal.png`): portada, nuestra historia, nuestra cocina, los tres locales
y pie de contacto. Todo texto y foto se edita desde Pages CMS en una entrada nueva "Página principal".
Las reseñas, Instagram y las preguntas frecuentes van en el prompt 11: dejar el lugar previsto, no armarlas.

## Skills y agentes
- Skill/plugin: `frontend-design` (maquetación y estilos), `seo-local` (títulos, H1, JSON-LD), `typescript-lsp`.
- Agentes: `contenido` (JSON + `.pages.yml`), `maquetador` (página y componentes), `verificador` (al final).

## Archivos
- Nuevo: `src/contenido/inicio.json` (contenido de la principal).
- `src/lib/contenido.ts`: interfaz `Inicio` y export `inicio`. Los componentes leen solo de acá.
- `src/pages/index.astro`: la página nueva.
- Nuevos componentes en `src/componentes/inicio/` (uno por sección: `Portada`, `Historia`, `Cocina`,
  `Locales`, `Pie`), más el encabezado con el menú.
- `.pages.yml`: entrada "Página principal"; sacar la de "en construcción".
- `src/contenido/cartas.json`: cambiar `webBajada` ("La web completa, muy pronto") por algo como
  "Platos, historia y nuestros tres restaurantes".
- Borrar `src/contenido/en-construccion.json`, `src/componentes/EnConstruccion.astro` y lo suyo en
  `contenido.ts`, **solo si** `grep` confirma que nada más los usa.
- Copiar el diseño a `referencia/diseno-principal.png` (lo pasa Herni) para tenerlo de referencia.

## Modelo de contenido (`inicio.json`)
Cada sección es un objeto con `mostrar` (boolean, por defecto `true`). Si `mostrar` es `false`, o si
faltan los datos mínimos, la sección no se renderiza y su link del menú tampoco.

- `seo`: `titulo` (para Google, ej. "Dónde comer en San Martín de los Andes | Familia El Abasto"),
  `descripcion` (máx. 160), `imagen`, `imagenAlt`.
- `portada`: `mostrar`, `frase` (manuscrita, Caveat: "San Martín de los Andes, desde 2021"),
  `titulo` (el H1: "Cocina patagónica, hecha en casa todos los días"), `foto`, `fotoAlt`,
  `botonPrincipal` {`texto`, `link`} ("Ver los menús" → `/cartas`),
  `botonSecundario` {`texto`, `link`} ("Reservar mesa" → `#contacto`).
- `historia`: `mostrar`, `etiqueta` ("Nuestra historia"), `titulo`, `parrafos` (lista de textos;
  un párrafo entre corchetes no se muestra), `fotos` (lista de 1 a 3 {`foto`, `fotoAlt`}),
  `boton` {`texto`, `link`} opcional (ej. "Conocé más" → `/nuestra-historia`; si la página no existe, no se muestra).
  Arrancar con el texto de `sitio.historia` y el segundo párrafo del diseño entre corchetes.
- `cocina`: `mostrar`, `frase` ("del pizarrón"), `titulo` ("Nuestra cocina"),
  `platos` (lista de {`titulo`, `texto`, `foto`, `fotoAlt`}): Pastas caseras, Platos regionales, Bebidas y cava,
  con los textos del diseño.
- `locales`: `mostrar`, `titulo` ("Tres casas, una misma cocina"), `bajada` opcional.
  Las tarjetas salen de `sitio.locales` (no duplicar datos).
- `pie`: `mostrar`, `titulo` ("Reservá tu mesa"), `tituloRedes` ("Redes"), `tituloPedidos` ("Pedidos").
  Teléfonos, redes y links de Zapan salen de `sitio.locales`.
- `menu`: lista de {`texto`, `ancla`} para el encabezado (Historia `#historia`, Nuestra cocina `#cocina`,
  Restaurantes `#restaurantes`, Contacto `#contacto`).

En `.pages.yml`: entrada `type: file` "Página principal" con cada sección como `type: object`
(colapsable), listas con `list: true`, fotos `type: image` con su campo "Descripción de la foto",
y una `description` corta en cada campo, en el tono de las que ya existen.

## Pasos
0. Si este archivo está en `referencia/prompts/`, moverlo (junto con el 11) a `.claude/prompts/`.
1. `git switch dev && git fetch origin && git merge origin/main`, después `git switch -c pagina-principal dev`.
2. `contenido`: crear `inicio.json`, extender `contenido.ts` y declarar todo en `.pages.yml`.
3. `maquetador` con `frontend-design`: armar la página siguiendo el diseño.
   - Tema: pizarrón oscuro (`#1c211e`) en encabezado, portada, cocina y pie; papel (`#f4eee3`) en historia y locales.
     Botón principal vino. Fuentes ya instaladas: Alfa Slab One (títulos), Caveat (frases a mano), Work Sans (texto).
   - Mobile first: en el celu todo en una columna, el menú se pliega, las fotos de historia quedan una grande y dos chicas.
   - Tarjetas de locales: nombre, dirección, teléfono (link `tel:` con `linkTelefono`), horario y "Ver menú"/"Ver carta"
     con `linkDeMenu`. Usar los helpers que ya filtran datos pendientes: nunca mostrar un `[`.
   - Fotos: usar las provisorias de `public/fotos/` hasta que el cliente suba las del diseño; `.webp`, `alt`, `width`, `height`,
     carga diferida salvo la portada (precargada, `fetchpriority="high"`).
   - Anclas `id="historia"`, `cocina`, `restaurantes`, `contacto`, con desplazamiento suave y respetando `prefers-reduced-motion`.
4. SEO (`seo-local`): `<title>` y descripción desde `inicio.seo`; un solo H1 (el de la portada);
   en `/` sumar el JSON-LD de `Organization` con los tres `Restaurant` (reutilizar `src/lib/seo.ts`).
   Revisar que `llms.txt`/`llms-full.txt` y el sitemap describan la principal nueva.
5. `cartas.json`: nueva `webBajada`. Sacar "en construcción" (ver Archivos).
6. Probar: `npm run check`, `npm run build && npm run preview`. Mirar `/` a 360 px y en escritorio y compararla con el diseño.
   Apagar cada sección en `inicio.json` y comprobar que desaparecen ella y su link del menú.
7. Commits chicos en español. Verificador ✅, merge a `dev`, borrar la rama, **sin push**.
8. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] `/` se ve como el diseño en escritorio y bien en celu (360 px), sin scroll horizontal.
- [ ] Todo texto y foto de la principal se edita desde "Página principal" en Pages CMS.
- [ ] Las tarjetas y el pie toman los datos de los locales; no aparece ningún `[`.
- [ ] Cada sección se puede apagar sin romper la página.
- [ ] Un solo H1, title y description desde el CMS, JSON-LD válido.
- [ ] `/cartas` ya no dice "muy pronto"; "en construcción" no queda en el CMS.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` (salvo el texto `webBajada` de su JSON) y sus redirecciones (`/menus`, `/menu`, `/qr`, `/carta`, `/barricas`).
- `wrangler.jsonc`, `astro.config.mjs` (no agregar `@astrojs/cloudflare`) y `.github/workflows/`.
