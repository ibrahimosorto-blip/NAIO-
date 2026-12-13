# NAIO Photography Studio — Cloudflare Pages

Sitio estático creado con HTML, CSS y JavaScript. No necesita Node.js, base de datos ni comando de compilación.

## Archivos
- `index.html`: contenido y estructura.
- `style.css`: estilos, colores y diseño adaptable.
- `script.js`: menú, galería, animaciones y formulario de WhatsApp.
- `assets/naio-logo.webp`: logotipo proporcionado.
- `assets/owner-1.webp` y `assets/owner-2.webp`: retratos de los propietarios.
- `assets/`: carpeta para fotografías adicionales y recursos.

## Antes de publicar
1. Abre `script.js`.
2. Busca `const WHATSAPP_NUMBER = "504XXXXXXXX";`.
3. Sustituye `504XXXXXXXX` por el número real de NAIO, usando solo dígitos y código de país.
4. En `index.html`, cambia los enlaces de Instagram y Facebook por los perfiles oficiales.
5. Sustituye las fotografías de demostración por imágenes propias si lo deseas.
6. Añade `assets/favicon.png` para el icono del sitio. Si no tienes favicon todavía, elimina la línea correspondiente del `<head>` o crea ese archivo.

## Publicar en Cloudflare Pages (carga directa)
1. Entra en https://dash.cloudflare.com/
2. Abre Workers & Pages y crea una aplicación Pages.
3. Selecciona la opción de carga directa / Upload assets.
4. Sube el contenido de esta carpeta (index.html, style.css, script.js y assets).
5. Publica el proyecto.

No se requiere build command. El archivo `index.html` debe quedar en la raíz del proyecto publicado.

## Dominio personalizado
Después de publicar, abre el proyecto en Cloudflare Pages, entra a Custom domains y sigue las instrucciones que Cloudflare muestre para tu dominio.

## Notas
- Las imágenes de demostración y las fuentes externas requieren conexión a Internet.
- El formulario abre WhatsApp con el mensaje preparado; no almacena solicitudes en un servidor.
- Los propietarios aparecen como Ibrahim Osorto y Amy Osorto. Los precios, testimonios y fotografías de muestra deben revisarse y personalizarse antes de lanzar el sitio.
