# Jobersity

Web de [jobersity.com](https://jobersity.com): React + Vite + Tailwind, datos en Supabase.

## Desarrollo

```sh
npm i
npm run dev      # http://localhost:8080
npm run build    # vite build + prerender de páginas públicas y sitemap
```

## Documentación

- `docs/CONFIGURACION.md`: IDs de Google Analytics, Google Ads, Stripe y demás integraciones.
- `docs/AUDITORIA-ESTADO.md`: estado de las 500 mejoras de la auditoría de UX.
- `docs/BACKEND.md`: cambios pendientes en Supabase.
- `docs/MEJORAS-1000.md` (y `mejoras-1000.json`): las 1.000 mejoras de la auditoría del 24-oct-2026 con su estado.
- `scripts/seo-matrix.mjs`: amplía las landings puesto x ciudad solo con combinaciones que tienen ofertas reales.
- `scripts/check-seo.mjs`: corre tras el build y avisa de títulos o canonicals repetidos.
- El Worker de Cloudflare (`webs-estaticas/_worker.js/jobersity.js`) da HTML propio a cada /oferta, 301, 404 reales y cabeceras.

## Cómo está montado

- `src/pages`: portada, panel, páginas de empleo, nota de CV, empresas, legales e información.
- `src/components/Site.tsx`: cabecera, pie y estilos compartidos.
- `src/lib/analytics.ts`: medición con consentimiento. `src/lib/seo.ts`: metadatos por página.
- `scripts/prerender.mjs`: genera un HTML por página pública tras el build (no rompe el build si falla).
- `scripts/og-images.py`: imágenes para compartir.
