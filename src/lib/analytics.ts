// Jobersity — medición de terceros (GA4, Google Ads, Clarity, Meta) con Consent Mode v2.
// Nada se carga si no hay IDs en src/config.ts. Nada de publicidad se activa sin consentimiento.
import { CONFIG } from "@/config";

type Consent = { analytics: boolean; ads: boolean; ts: number; v: number };
const KEY = "jb_consent";
const VERSION = 1;

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: ((...a: unknown[]) => void) & { q?: unknown[] }; clarity?: (...a: unknown[]) => void };
const w = (typeof window !== "undefined" ? window : undefined) as W | undefined;

export const hasTrackers = () => Boolean(CONFIG.ga4Id || CONFIG.adsId || CONFIG.clarityId || CONFIG.metaPixelId);

export function getConsent(): Consent | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || "null") as Consent | null;
    if (!c || c.v !== VERSION) return null;
    // Global Privacy Control: si el navegador pide no compartir datos, la publicidad queda desactivada
    const gpc = typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    return gpc ? { ...c, ads: false } : c;
  } catch {
    return null;
  }
}

const listeners = new Set<() => void>();
export function onConsentChange(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

let reopen: (() => void) | null = null;
export function registerConsentReopen(fn: () => void) {
  reopen = fn;
}
// Para el enlace "Preferencias de cookies" del pie
export function openConsent() {
  reopen?.();
}

function script(src: string, id: string) {
  if (!w || document.getElementById(id)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  s.id = id;
  document.head.appendChild(s);
}

let booted = false;
function bootGtag() {
  if (!w || booted || !(CONFIG.ga4Id || CONFIG.adsId)) return;
  booted = true;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  const c = getConsent();
  // Consent Mode v2: todo denegado por defecto hasta que la persona elija
  w.gtag("consent", "default", {
    ad_storage: c?.ads ? "granted" : "denied",
    ad_user_data: c?.ads ? "granted" : "denied",
    ad_personalization: c?.ads ? "granted" : "denied",
    analytics_storage: c?.analytics ? "granted" : "denied",
    wait_for_update: 500,
  });
  w.gtag("set", "url_passthrough", true);
  w.gtag("set", "ads_data_redaction", !c?.ads);
  w.gtag("js", new Date());
  if (CONFIG.ga4Id) w.gtag("config", CONFIG.ga4Id, { send_page_view: true });
  if (CONFIG.adsId) w.gtag("config", CONFIG.adsId, { allow_enhanced_conversions: true });
  script(`https://www.googletagmanager.com/gtag/js?id=${CONFIG.ga4Id || CONFIG.adsId}`, "jb-gtag");
}

function bootClarity() {
  if (!w || !CONFIG.clarityId || w.clarity) return;
  const q: unknown[] = [];
  w.clarity = (...a: unknown[]) => {
    q.push(a);
  };
  script(`https://www.clarity.ms/tag/${CONFIG.clarityId}`, "jb-clarity");
}

function bootMeta() {
  if (!w || !CONFIG.metaPixelId || w.fbq) return;
  const f = ((...a: unknown[]) => {
    f.q!.push(a);
  }) as W["fbq"] & { q: unknown[] };
  f.q = [];
  w.fbq = f;
  script("https://connect.facebook.net/en_US/fbevents.js", "jb-fbq");
  w.fbq("init", CONFIG.metaPixelId);
  w.fbq("track", "PageView");
}

function apply() {
  const c = getConsent();
  if (CONFIG.ga4Id || CONFIG.adsId) {
    bootGtag();
    w?.gtag?.("consent", "update", {
      ad_storage: c?.ads ? "granted" : "denied",
      ad_user_data: c?.ads ? "granted" : "denied",
      ad_personalization: c?.ads ? "granted" : "denied",
      analytics_storage: c?.analytics ? "granted" : "denied",
    });
  }
  if (c?.analytics) bootClarity();
  if (c?.ads) bootMeta();
}

export function setConsent(analytics: boolean, ads: boolean) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ analytics, ads, ts: Date.now(), v: VERSION }));
  } catch {
    /* nada */
  }
  apply();
  listeners.forEach((fn) => fn());
}

export function initAnalytics() {
  if (!hasTrackers()) return;
  apply();
}

// Nombres internos → eventos estándar de GA4 y conversiones de Google Ads
const GA_NAME: Record<string, string> = {
  cv_upload: "cv_upload",
  linkedin: "linkedin_submit",
  step_contact: "generate_lead",
  step_email: "generate_lead",
  signup_done: "sign_up",
  pro_click: "begin_checkout",
  b2b_lead: "generate_lead_b2b",
  cvscore_done: "cv_score_done",
  got_interview: "interview_marked",
  demo_search: "search",
  seo_cta: "select_content",
  ref_copy: "share",
};

function adsConversion(label: string, value?: number) {
  if (!CONFIG.adsId || !label) return;
  w?.gtag?.("event", "conversion", { send_to: `${CONFIG.adsId}/${label}`, ...(value ? { value, currency: "EUR" } : {}) });
}

export function forward(name: string, props?: Record<string, unknown>) {
  if (!w) return;
  const ga = GA_NAME[name] || name;
  w.gtag?.("event", ga, { ...(props || {}) });
  if (name === "signup_done") {
    adsConversion(CONFIG.adsLabelSignup);
    w.fbq?.("track", "CompleteRegistration");
  }
  if (name === "step_contact" || name === "step_email") {
    adsConversion(CONFIG.adsLabelLead);
    w.fbq?.("track", "Lead");
  }
  if (name === "pro_click") {
    adsConversion(CONFIG.adsLabelPro, CONFIG.proPriceEur);
    w.fbq?.("track", "InitiateCheckout", { value: CONFIG.proPriceEur, currency: "EUR" });
  }
  if (name === "b2b_lead") adsConversion(CONFIG.adsLabelB2b);
}

// Conversiones mejoradas: gtag normaliza y cifra (SHA-256) el email antes de enviarlo
export function setUserData(email?: string, phone?: string) {
  if (!w?.gtag || !CONFIG.adsId) return;
  const c = getConsent();
  if (!c?.ads) return;
  const d: Record<string, string> = {};
  if (email) d.email = email.trim().toLowerCase();
  if (phone) d.phone_number = phone.replace(/[^\d+]/g, "");
  if (Object.keys(d).length) w.gtag("set", "user_data", d);
}

// Página vista en una SPA (cambio de ruta)
export function pageView(path: string) {
  if (!w?.gtag || !CONFIG.ga4Id) return;
  w.gtag("event", "page_view", { page_path: path, page_location: window.location.href, page_title: document.title });
}
