Estado: hecho (15/12/2026, c3795a5)

# 23 · Login de Sveltia para la CM (usuario y contraseña de GitHub)

## Objetivo
Que la CM entre a `/admin` con **su propia cuenta de GitHub** (usuario y contraseña), con el botón "Iniciar sesión con GitHub", sin tokens. Para eso se publica el Worker `sveltia-cms-auth` y se suma `base_url` al `backend` de `public/admin/config.yml`. Por ahora el panel sigue guardando en `dev` (decisión de Herni, 15/12/2026): la CM carga contenido en la vista previa y Herni pasa a `main`.

## Skills y agentes
- Skill/plugin: `typescript-lsp` (no hay código TS nuevo; solo por si el build se queja).
- Agentes: `contenido` (config del panel y README), `verificador` (al final).

## Antes del prompt (lo hace Herni, fuera del repo)
1. **Worker de login.** En github.com/sveltia/sveltia-cms-auth, botón "Deploy to Cloudflare Workers", en la cuenta de Cloudflare donde está `familia-el-abasto`. Anotar la URL: `https://sveltia-cms-auth.<subdominio>.workers.dev`.
2. **OAuth App en GitHub**, desde la cuenta `familiaelabasto` (Settings → Developer settings → OAuth Apps → New): Nombre `Panel Familia El Abasto`; Homepage URL `https://elabastorestaurant.com.ar`; Authorization callback URL `<URL del Worker>/callback`. Generar el Client secret y anotar Client ID y secret.
3. **Variables del Worker**: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (Secret), `ALLOWED_DOMAINS` = `elabastorestaurant.com.ar, *.elabastorestaurant.com.ar, dev-familia-el-abasto.familiaelabasto.workers.dev`.
4. **Cuenta de la CM.** Ella crea su cuenta gratis en github.com. Desde `familiaelabasto`: repo → Settings → Collaborators → Add people → su usuario, con permiso **Write**. Ella acepta la invitación por mail.

## Archivos
- `public/admin/config.yml`: en `backend`, sumar `base_url: <URL del Worker>` y en `auth_methods` dejar `oauth` primero y `token` después (Herni sigue pudiendo entrar con token). Revisar en la documentación/schema de Sveltia 5.1.0 el nombre exacto de los valores de `auth_methods`. Actualizar el comentario de arriba.
- `README.md`, sección "Panel Sveltia (prueba)": cómo se entra ahora, dónde está el Worker, qué variables tiene y cómo sumar o sacar a una persona (Collaborators del repo).
- No tocar `.pages.yml`, `/cartas`, `wrangler.jsonc`, `astro.config.mjs` ni `.github/workflows/`.

## Pasos
1. `git switch dev && git pull && git fetch origin && git merge origin/main`, después `git switch -c login-sveltia dev`.
2. Cambios en `config.yml` y README. Validar el YAML contra el schema de la primera línea.
3. `npm run check` y `npm run build`.
4. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide.
5. Prueba real, con Herni: en la vista previa `/admin`, "Iniciar sesión con GitHub" con una cuenta colaboradora. Cambiar un texto, guardar y ver el commit en `dev`. Después revertirlo.
6. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [x] `/admin` muestra "Iniciar sesión con GitHub" y entra con una cuenta colaboradora del repo.
- [ ] Una cuenta que no es colaboradora no puede guardar.
- [x] El panel sigue guardando en `dev`.
- [ ] El token sigue funcionando para Herni.
- [x] README actualizado. Agente verificador: ✅
