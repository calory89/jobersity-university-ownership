# Qué tienes que rellenar para activar todo

Todo está en `src/config.ts` (o como variables `VITE_*` en tu hosting). Mientras un valor esté vacío, esa parte no se carga y la web funciona igual. Ninguno de estos valores es secreto.

| Qué | Dónde lo encuentras | Campo |
|---|---|---|
| Google Analytics 4 | analytics.google.com → Administrar → Flujos de datos → ID de medición `G-…` | `ga4Id` / `VITE_GA4_ID` |
| Google Ads | Ads → Objetivos → Conversiones → Configurar la etiqueta → `AW-…` | `adsId` / `VITE_GADS_ID` |
| Conversión «alta completa» | La parte tras la barra de `AW-123/AbCd` | `adsLabelSignup` |
| Conversión «email dejado» | Igual | `adsLabelLead` |
| Conversión «clic en Pro» (valor 65 €) | Igual | `adsLabelPro` |
| Conversión «formulario empresas» | Igual | `adsLabelB2b` |
| Microsoft Clarity | clarity.microsoft.com → proyecto → ID | `clarityId` |
| Meta Pixel | Solo si haces anuncios en Meta | `metaPixelId` |
| Stripe (pago Pro con suscripción) | Stripe → Payment Links → producto 65 €/mes recurrente | `stripeProLink` |
| Portal de cliente Stripe | Stripe → Ajustes → Portal de clientes → enlace de inicio de sesión | `stripePortalUrl` |
| Reseñas verificadas | Tu página de Trustpilot o Google | `reviewsUrl` |
| LinkedIn de la empresa | URL de la página | `linkedinCompanyUrl` |
| Reserva de llamada B2B | Calendly u otro | `b2bBookingUrl` |

En cuanto pongas un ID de medición, aparece el aviso de cookies (Aceptar / Rechazar / Elegir) y Consent Mode v2 queda configurado.

## Eventos que llegan a GA4 y Ads

| Evento interno | GA4 | Conversión Ads |
|---|---|---|
| `cv_upload` | `cv_upload` | — |
| `step_contact`, `step_email` | `generate_lead` | `adsLabelLead` |
| `signup_done` | `sign_up` | `adsLabelSignup` |
| `pro_click` | `begin_checkout` | `adsLabelPro` (65 €) |
| `b2b_lead` | `generate_lead_b2b` | `adsLabelB2b` |
| `cvscore_done`, `got_interview`, `demo_search`, `seo_cta`, `ref_copy` | igual nombre o estándar | — |

Las conversiones mejoradas envían el email (gtag lo cifra con SHA-256) solo si la persona acepta publicidad.

## Landing pages para Google Ads

Usa como URL final las páginas de empleo (`/empleo/marketing-en-madrid`) o la portada con parámetros:

- `?role=Marketing` rellena el puesto en el alta.
- `?mode=remote` o `?mode=cities` preselecciona dónde.
- `?plan=pro` empieza el alta con Pro marcado.
- `gclid` y `utm_*` se guardan con cada alta.

## Imágenes para compartir

`npm run og-images` regenera `public/og-es.png`, `public/og-en.png` y una imagen por página de empleo (`public/og/`). Hazlo si cambias la lista de páginas en `src/lib/seo-pages.ts`.
