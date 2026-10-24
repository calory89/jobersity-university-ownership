# Módulo del borde (Cloudflare Worker)

`jobersity.js` es una copia de `calory89/webs-estaticas` rama `pub/_lovable`, archivo `_worker.js/jobersity.js`, que es el que corre en producción.
Lo llama `_worker.js/index.js` solo para el host jobersity.com:

- 301 de URLs antiguas (`redirects.json`, que escribe el prerender)
- HTML propio en cada `/oferta/<id>` (title, description, canonical, Open Graph, JobPosting), 410 si la oferta no existe
- 404 reales y noindex en búsquedas libres sin página propia
- Cabeceras de seguridad y noindex en /panel, /cv, /admin

Si cambias rutas de la app que no se prerenderizan, añádelas a `APP_ROUTES` o darán 404.
