// Jobersity — configuración de integraciones externas.
//
// Rellena estos valores (o define las variables VITE_* en tu hosting) y vuelve a publicar.
// Mientras un valor esté vacío, esa integración NO se carga y la web funciona igual que antes.
// Ningún valor de aquí es secreto: todos son identificadores públicos que acaban en el navegador.

const env = import.meta.env as Record<string, string | undefined>;
const v = (key: string, fallback = ""): string => (env[key] || fallback).trim();

export const CONFIG = {
  // Google Analytics 4 · "G-XXXXXXXXXX" (Admin → Flujos de datos)
  ga4Id: v("VITE_GA4_ID"),
  // Google Ads · "AW-XXXXXXXXXX" (Herramientas → Conversiones → Etiqueta)
  adsId: v("VITE_GADS_ID"),
  // Etiquetas de conversión de Google Ads (la parte después de la barra: AW-123/AbC-dEf → "AbC-dEf")
  adsLabelSignup: v("VITE_GADS_LABEL_SIGNUP"), // alta completa del agente
  adsLabelLead: v("VITE_GADS_LABEL_LEAD"), // email dejado (nota de CV, alta)
  adsLabelPro: v("VITE_GADS_LABEL_PRO"), // clic en pagar Pro (valor 65 €)
  adsLabelB2b: v("VITE_GADS_LABEL_B2B"), // formulario de empresas enviado
  // Microsoft Clarity (mapas de calor y grabaciones) · ID del proyecto
  clarityId: v("VITE_CLARITY_ID"),
  // Meta Pixel · solo si haces campañas en Instagram/Facebook
  metaPixelId: v("VITE_META_PIXEL_ID"),

  // Pago Pro. Si pones un Payment Link de Stripe (suscripción mensual), se usa en lugar de Wise.
  // En Stripe: Payment Links → crea uno de 65 €/mes recurrente → copia la URL https://buy.stripe.com/...
  stripeProLink: v("VITE_STRIPE_PRO_LINK"),
  // Portal de cliente de Stripe (gestionar o cancelar la suscripción): https://billing.stripe.com/p/login/...
  stripePortalUrl: v("VITE_STRIPE_PORTAL_URL"),
  // Enlace de pago actual (Wise). Se usa mientras no haya Stripe.
  wiseProLink: v("VITE_WISE_PRO_LINK", "https://wise.com/pay/r/_VzanKAfWfxCH7k"),

  // Reseñas verificadas (p. ej. tu página de Trustpilot o Google). Vacío = no se muestra nada.
  reviewsUrl: v("VITE_REVIEWS_URL"),
  // Enlace a la página de LinkedIn de la empresa. Vacío = no se muestra.
  linkedinCompanyUrl: v("VITE_LINKEDIN_COMPANY_URL"),
  // Reserva de llamada para empresas (Calendly u otro). Vacío = solo formulario.
  b2bBookingUrl: v("VITE_B2B_BOOKING_URL"),

  contactEmail: "hello@jobersity.com",
  proPriceEur: 65,
  b2bPriceEur: 99,
  freeAppsPerMonth: 10,
  freeAiPerDay: 12,
  proAiPerDay: 80,
  maxCvMb: 4.5,
};

// ¿Pagamos con suscripción automática (Stripe) o con pago manual (Wise)?
export const hasSubscription = () => Boolean(CONFIG.stripeProLink);
