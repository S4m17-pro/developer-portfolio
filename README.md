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

- `src/data/site.ts`: nombre visible, rol, enlace de GitHub, disponibilidad, contacto, nombre de Cloudinary y grupos de tecnologías.
- `src/data/projects.ts`: todos los proyectos, con resumen, alcance, etiquetas, enlaces y medios en ambos idiomas.
- `src/i18n/translations.ts`: todo el texto de la interfaz, títulos y metadatos.
- `src/components/`: componentes de la interfaz. El contenido no vive dentro de los componentes.

Los campos de contacto (correo, LinkedIn, CV y ubicación) están vacíos a propósito. El indicador de disponibilidad es `null` y no se muestra hasta que lo configures. No se publica información personal sin confirmación.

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
3. Abre `src/data/projects.ts` y, en el proyecto correspondiente, cambia `media.kind` a `'image'` o `'video'` y pega la URL en `media.src`. Para el video, pega una imagen de portada en `media.poster`. Si prefieres usar `public_id`, define `site.cloudinary.cloudName` en `src/data/site.ts`.
4. Ajusta `media.alt` en español e inglés con una descripción real de la captura.

`src/lib/cloudinary.ts` añade automáticamente `f_auto,q_auto` y `c_limit,w_` con `srcset` de 480, 800 y 1200 px. Las imágenes fuera de pantalla usan `loading="lazy"` y `decoding="async"`. El video usa `controls`, `poster`, `preload="metadata"` y un enlace alternativo; no se reproduce automáticamente.

Seguridad: el **cloud name** y las URL públicas de entrega son datos públicos. El **API Secret**, los tokens de subida firmada y cualquier clave privada son secretos: nunca los pongas en el código, en variables `VITE_*`, en `.env`, en el historial de Git ni en este README. Si algún día se necesita subir medios desde una aplicación, hazlo desde un backend seguro que firme la petición.

Mientras no entregues los archivos, se muestran paneles de marcador de posición etiquetados como tales. No se usan imágenes aleatorias.

## Publicar en GitHub Pages

El repositorio tiene desactivado Pages y no se pudo activar mediante la API pública sin autenticación. Haz esto una vez:

1. Entra en **Settings → Pages** del repositorio.
2. En **Build and deployment**, cambia **Source** a **GitHub Actions**.
3. Guarda y confirma que el workflow `.github/workflows/deploy.yml` aparece en la pestaña **Actions**.

Cada push a `main` ejecuta `npm ci`, `npm run build` y despliega `dist`. La URL objetivo es `https://S4m17-pro.github.io/developer-portfolio/`. No consideres el despliegue correcto hasta que el workflow termine en verde y la URL responda con el sitio.
