# Developer portfolio

Portafolio bilingüe (español e inglés) para `S4m17-pro`. Es un sitio estático construido con Vite, React, TypeScript, Tailwind CSS, Framer Motion y Lucide React. La ruta base de Vite es `/developer-portfolio/` para que los recursos funcionen en GitHub Pages.

## Ejecutar en local

```bash
npm install
npm run dev
```

Verificación antes de publicar:

```bash
npm run typecheck
npm run build
```

Para previsualizar el build exacto que se despliega:

```bash
npm run preview
```

## Dónde editar el contenido

Todo el contenido editable vive en un solo archivo: `src/content/content.json`.

- `site`: nombre visible, rol, GitHub, disponibilidad, contacto, Cloudinary y tecnologías.
- `projects`: los 10 proyectos, con resumen, alcance, etiquetas, enlaces y medios en ambos idiomas.
- `translations`: textos de la interfaz, títulos y metadatos SEO en español e inglés.

Los módulos `src/data/site.ts`, `src/data/projects.ts` y `src/i18n/translations.ts` solo reexportan ese JSON. Los componentes de `src/components/` no contienen contenido editorial.

Los campos de contacto (correo, LinkedIn, CV y ubicación) están vacíos a propósito. El indicador de disponibilidad es `null` y no se muestra hasta que lo configures. No se publica información personal sin confirmación.

## Panel de edición

El editor está oculto y solo se monta con `?admin=1`:

`https://S4m17-pro.github.io/developer-portfolio/?admin=1`

Guarda directamente un commit en `main` modificando `src/content/content.json`. No usa PAT: la sesión se crea con OAuth de una GitHub App. El `state` de OAuth va firmado con `SESSION_SECRET` (no depende de cookies, así funciona también desde otros dispositivos) y la sesión firmada se entrega al panel por el fragmento de la URL y se guarda en `localStorage` (persiste al cerrar la pestaña o el navegador en el mismo dispositivo); además se deja una cookie `HttpOnly` como respaldo. El botón **Cerrar sesión** elimina la sesión local, borra la cookie y revoca el token de GitHub.

### 1. Crear la GitHub App

1. Crea una GitHub App en la cuenta/organización con permiso **Contents: read and write**.
2. Instálala solo en `S4m17-pro/developer-portfolio`.
3. En **Homepage URL**, usa `https://S4m17-pro.github.io/developer-portfolio/`.
4. En **Callback URL**, añade:
   - `https://<tu-worker>.workers.dev/callback` para producción.
   - `http://localhost:8787/callback` para desarrollo local.
5. Copia el **Client ID** y genera un **Client secret**.

### 2. Configurar el Worker

Los valores públicos ya están en `worker/wrangler.toml` (`OWNER`, `REPO`, `BRANCH`, `CONTENT_PATH`, `ALLOWED_ORIGIN` y `PORTFOLIO_URL`). Ajusta `ALLOWED_ORIGIN` y `PORTFOLIO_URL` si usas otro dominio.

Configura los secretos, sin escribirlos en archivos:

```bash
npx wrangler secret put GITHUB_APP_CLIENT_ID --config worker/wrangler.toml
npx wrangler secret put GITHUB_APP_CLIENT_SECRET --config worker/wrangler.toml
npx wrangler secret put SESSION_SECRET --config worker/wrangler.toml
npx wrangler secret put ADMIN_GITHUB_LOGIN --config worker/wrangler.toml
```

`ADMIN_GITHUB_LOGIN` debe ser el login exacto de la única cuenta autorizada.

Despliega el Worker:

```bash
npm run deploy:worker
```

Para probarlo en local:

```bash
npm run dev:worker
```

En local, crea `.env.local` con la URL del Worker (esta URL no es un secreto):

```text
VITE_ADMIN_WORKER_URL=http://localhost:8787
```

En producción, crea la variable de repositorio `VITE_ADMIN_WORKER_URL` con la URL pública del Worker. El workflow `deploy.yml` la inyecta durante `npm run build`.

### 3. Usar el editor

1. Abre la URL con `?admin=1` y pulsa **Entrar con GitHub** en la barra inferior.
2. La barra de administración permite alternar **Editando / Previsualizar**, cambiar el idioma de edición, guardar, descartar, recargar y cerrar sesión.
3. En modo edición, haz clic sobre cualquier texto visible (títulos, párrafos, etiquetas) para abrir un editor emergente con las versiones **ES/EN**. Aplica con **Ctrl/⌘ + Enter**.
4. Usa **Panel** para abrir el cajón lateral con proyectos, eventos, liderazgo, ajustes de perfil/contacto/tecnologías y textos del sistema (SEO, navegación y estados).
5. Pulsa **Guardar** para publicar un único commit. Si te equivocas, usa **Descartar**.
6. El Worker valida la estructura, obtiene el SHA actual y crea el commit. GitHub Pages se actualizará en el siguiente despliegue.

El endpoint `/api/session` comprueba la sesión, `/api/config` lee el JSON desde GitHub, `/api/save` valida y publica el cambio, y `/api/logout` cierra la sesión y revoca el token.

## GitHub MCP en opencode

La configuración global quedó en `C:\Users\leons\.config\opencode\opencode.jsonc` con el endpoint remoto read-only `https://api.githubcopilot.com/mcp/readonly`. GitHub no admite Dynamic Client Registration para ese servidor, así que necesitas una OAuth App pre-registrada.

1. Crea una OAuth App con callback `http://127.0.0.1:19876/callback`.
2. Exporta `GITHUB_MCP_CLIENT_ID` y `GITHUB_MCP_CLIENT_SECRET` en la sesión antes de abrir opencode.
3. Reinicia opencode; la configuración no se recarga en caliente.
4. Ejecuta:

```bash
opencode mcp auth github
opencode mcp list
```

No pegues PATs en el chat ni en archivos de configuración.

## Datos verificados y pendientes

Los resúmenes se basan en READMEs y metadatos públicos revisados en GitHub. Se conservan estas advertencias:

- `OptimoPerfumeria` y `BuscaminasProject` devolvieron 404 al verificarlos. Por eso no se enlaza el primer repositorio y Buscaminas se muestra sin enlace.
- APP_REST enlaza explícitamente al repositorio del backend; el frontend aparecerá solo en las capturas.
- Maternity AI se presenta únicamente como contribución al frontend.
- Óptimo Perfumería se presenta como colaboración, sin atribuir autoría total.
- Los proyectos sin README o sin información suficiente marcan su rol como pendiente de confirmar.
- El README de `vct-project-db` contiene credenciales de desarrollo que deliberadamente no se reproducen aquí.

## Cloudinary

El sitio es estático: **solo usa URL públicas de entrega**. No hay subida desde el navegador.

1. Sube tus capturas y tu video a Cloudinary desde la consola web o desde un backend seguro.
2. Copia la URL pública de entrega, por ejemplo `https://res.cloudinary.com/<cloud>/image/upload/v123/portfolio/unifind-home.png`, o copia solo el `public_id` (`portfolio/unifind-home`).
3. Edita `src/content/content.json` (o usa el panel con `?admin=1`) y, en el proyecto correspondiente, cambia `media.kind` a `'image'` o `'video'` y pega la URL en `media.src`. Para el video, pega una imagen de portada en `media.poster`. Si prefieres usar `public_id`, define `site.cloudinary.cloudName`.
4. Ajusta `media.alt` en español e inglés con una descripción real de la captura.

`src/lib/cloudinary.ts` añade automáticamente `f_auto,q_auto` y `c_limit,w_` con `srcset` de 480, 800 y 1200 px. Las imágenes fuera de pantalla usan `loading="lazy"` y `decoding="async"`. El video usa `controls`, `poster`, `preload="metadata"` y un enlace alternativo; no se reproduce automáticamente.

Seguridad: el **cloud name** y las URL públicas de entrega son datos públicos. El **API Secret**, los tokens de subida firmada y cualquier clave privada son secretos: nunca los pongas en el código, en variables `VITE_*`, en `.env`, en el historial de Git ni en este README. Si algún día se necesita subir medios desde una aplicación, hazlo desde un backend seguro que firme la petición.

Mientras no entregues los archivos, se muestran paneles de marcador de posición etiquetados como tales. No se usan imágenes aleatorias.

## Publicar en GitHub Pages

El repositorio tiene desactivado Pages. Haz esto una vez:

1. Entra en **Settings → Pages** del repositorio.
2. En **Build and deployment**, cambia **Source** a **GitHub Actions**.
3. Crea la variable de repositorio `VITE_ADMIN_WORKER_URL` con la URL pública del Worker.
4. Guarda y confirma que el workflow `.github/workflows/deploy.yml` aparece en la pestaña **Actions**.

Cada push a `main` ejecuta `npm ci`, `npm run build` y despliega `dist`. La URL objetivo es `https://S4m17-pro.github.io/developer-portfolio/`. No consideres el despliegue correcto hasta que el workflow termine en verde y la URL responda con el sitio.
