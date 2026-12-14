# NAIO Admin — configuración segura

Esta rama contiene el panel de administración y una API de Cloudflare Pages Functions. El panel guarda cambios en `content/site.json` dentro de la rama `setup/naio-admin`. La página pública lee ese JSON para mostrar textos, servicios y datos de contacto.

## Antes de publicar

No conectes todavía el dominio principal. Primero crea un proyecto de prueba en Cloudflare Pages conectado a este repositorio y a la rama `setup/naio-admin`.

## 1. Crear el proyecto de prueba en Cloudflare Pages

1. En Cloudflare, entra a **Workers & Pages → Create → Pages → Connect to Git**.
2. Selecciona el repositorio `ibrahimosorto-blip/NAIO-`.
3. Selecciona la rama `setup/naio-admin`.
4. Framework preset: **None**.
5. Build command: déjalo vacío.
6. Build output directory: `.` (raíz del repositorio).
7. Crea el proyecto y espera el primer deployment.

Comprueba que la página de prueba carga y que `/content/site.json` devuelve el JSON del contenido.

## 2. Crear un token de GitHub

Crea un **Fine-grained personal access token** en GitHub:
- Repository access: Only select repositories → `NAIO-`.
- Repository permissions: **Contents: Read and write**.
- Metadata: Read-only (obligatorio por GitHub).
- No concedas permisos de Actions, Administration, Issues ni otros que no sean necesarios.

Copia el token una sola vez y guárdalo de forma privada. No lo escribas en archivos del repositorio ni lo compartas en chats.

## 3. Configurar variables en Cloudflare Pages

En el proyecto de prueba, abre **Settings → Variables and Secrets** y añade en Production (y Preview solo si vas a probar también previews):

- `GITHUB_TOKEN`: el token anterior, guardado como **Secret**.
- `GITHUB_REPO`: `ibrahimosorto-blip/NAIO-`.
- `GITHUB_BRANCH`: `setup/naio-admin`.

Guarda y vuelve a desplegar para que la Function reciba las variables.

## 4. Proteger el panel y la API con Cloudflare Access

Antes de usar el administrador, crea aplicaciones Self-hosted en **Zero Trust → Access → Applications** y protege las dos rutas del dominio de prueba:

- `/admin*`
- `/api*`

En ambas aplicaciones crea una política **Allow** que incluya únicamente tu dirección de correo electrónico (y la de otra persona solo si realmente necesita administrar el sitio). No crees una política pública o “Everyone”.

Protege ambas rutas: la página de administración y la API que modifica GitHub. Si solo proteges `/admin`, alguien podría intentar llamar a la API directamente.

## 5. Probar

1. Abre `https://TU-PROYECTO.pages.dev/admin/`.
2. Inicia sesión con el correo autorizado por Access.
3. Comprueba que el estado indique **Conectado**.
4. Cambia un texto de prueba y pulsa **Guardar cambios**.
5. Comprueba que GitHub registre un commit en `setup/naio-admin`.
6. Espera el nuevo deployment y verifica el cambio en la página de prueba.

## 6. Conectar el dominio principal

Solo después de validar la web, el panel, el guardado y el acceso privado, se puede planificar el cambio de `naiophotography.com` al nuevo proyecto. No elimines ni desconectes el proyecto actual antes de comprobar el nuevo.

## Alcance actual del panel

El primer panel permite editar:
- Título y descripción de portada.
- Título y párrafos de “Quiénes somos”.
- Nombres y biografías del equipo fundador.
- Nombres y descripciones de los servicios.
- WhatsApp, Instagram y Facebook.

La edición/subida de fotografías de la galería, imágenes de perfil, paquetes y promociones aún no está incluida en esta primera versión. Se puede añadir después de probar el flujo seguro de acceso y publicación.

## Seguridad

- El token de GitHub solo vive como Secret de Cloudflare Pages Functions.
- El token nunca debe ir en `admin.js`, `index.html`, `content/site.json` ni en commits.
- Cloudflare Access debe proteger tanto `/admin*` como `/api*`.
- Esta rama es de pruebas; no la conectes al dominio público principal hasta terminar la validación.
