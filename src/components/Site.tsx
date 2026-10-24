import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { Lang } from "@/lib/i18n";
import { myPanelId } from "@/lib/account";
import { hasTrackers, openConsent } from "@/lib/analytics";
import { CONFIG } from "@/config";

export const RED = "#E8192C";
export const RED_DARK = "#B9101F";
export const INK = "#111827";
export const MUTED = "#5B6472"; // 6,1:1 sobre blanco (antes #6B7280 rozaba el mínimo en textos pequeños)
export const LINE = "#E5E7EB";
export const SOFT = "#FFF4F4";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 text-[19px] font-extrabold tracking-tight" style={{ color: INK }} aria-label="Jobersity, inicio">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill={RED} />
        <path d="M21.5 9.5a8 8 0 1 0 1.6 11.3A6.4 6.4 0 0 1 21.5 9.5z" fill="#fff" />
      </svg>
      jobersity
    </Link>
  );
}

// Email visible y seleccionable con botón de copiar (los mailto: no siempre abren nada)
export function CopyText({ text, lang, className = "" }: { text: string; lang: Lang; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <a href={`mailto:${text}`} className="select-all font-semibold underline-offset-2 hover:underline">{text}</a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setOk(true);
            setTimeout(() => setOk(false), 1500);
          } catch {
            /* nada */
          }
        }}
        className="rounded-md border px-1.5 py-0.5 text-[11px] font-bold"
        style={{ borderColor: LINE }}
        aria-label={lang === "es" ? `Copiar ${text}` : `Copy ${text}`}
      >
        {ok ? "✓" : lang === "es" ? "Copiar" : "Copy"}
      </button>
    </span>
  );
}

export function SiteHeader({ lang, cta = true }: { lang: Lang; cta?: boolean }) {
  const es = lang === "es";
  const [panel, setPanel] = useState<string | null>(null);
  useEffect(() => setPanel(myPanelId()), []);
  return (
    <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur" style={{ borderColor: LINE }}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:font-bold">
        {es ? "Saltar al contenido" : "Skip to content"}
      </a>
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-6">
        <Logo to={es ? "/es" : "/en"} />
        <nav className="flex items-center gap-4 text-sm font-semibold" style={{ color: MUTED }} aria-label={es ? "Principal" : "Main"}>
          <Link to={es ? "/empleos" : "/jobs"} className="hidden hover:text-black md:inline">{es ? "Ofertas" : "Jobs"}</Link>
          <Link to={es ? "/nota-cv" : "/cv-score"} className="hidden hover:text-black lg:inline">{es ? "Nota de tu CV" : "CV score"}</Link>
          <Link to={es ? "/guias" : "/guides"} className="hidden hover:text-black lg:inline">{es ? "Guías" : "Guides"}</Link>
          <Link to={es ? "/precios" : "/pricing"} className="hidden hover:text-black md:inline">{es ? "Precios" : "Pricing"}</Link>
          <Link to={es ? "/empresas" : "/business"} className="hidden hover:text-black lg:inline">{es ? "Empresas" : "Companies"}</Link>
          {panel ? (
            <a href={`/panel/${panel}`} className="hover:text-black">{es ? "Mi panel" : "My dashboard"}</a>
          ) : (
            <Link to={es ? "/acceso" : "/login"} className="hover:text-black">{es ? "Acceder" : "Log in"}</Link>
          )}
          {cta && (
            <Link to={`${es ? "/es" : "/en"}#empezar`} className="hidden rounded-xl px-4 py-2 font-bold text-white sm:inline-flex" style={{ background: RED }}>
              {es ? "Sube tu CV gratis" : "Upload your CV free"}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

const TOP_SEARCHES: Record<Lang, [string, string][]> = {
  es: [["marketing-en-madrid", "Marketing en Madrid"], ["ventas-en-barcelona", "Ventas en Barcelona"], ["desarrollador-en-remoto", "Desarrollador en remoto"], ["atencion-al-cliente-en-remoto", "Atención al cliente remoto"], ["administrativo-en-madrid", "Administrativo en Madrid"], ["data-en-remoto", "Data en remoto"]],
  en: [["software-engineer-in-remote", "Remote software engineer"], ["sales-in-london", "Sales in London"], ["data-analyst-in-remote", "Remote data analyst"], ["customer-support-in-remote", "Remote customer support"], ["designer-in-berlin", "Designer in Berlin"], ["project-manager-in-london", "Project manager in London"]],
};

export function SiteFooter({ lang, onLang }: { lang: Lang; onLang?: (l: Lang) => void }) {
  const es = lang === "es";
  const base = es ? "/empleo/" : "/jobs/";
  const cols: [string, [string, string][]][] = [
    [es ? "Producto" : "Product", [
      [es ? "/es#como" : "/en#como", es ? "Cómo funciona" : "How it works"],
      [es ? "/como-aplicamos" : "/how-we-apply", es ? "Cómo enviamos tus candidaturas" : "How we send your applications"],
      [es ? "/precios" : "/pricing", es ? "Precios y garantía" : "Pricing and guarantee"],
      [es ? "/nota-cv" : "/cv-score", es ? "Nota de tu CV gratis" : "Free CV score"],
      [es ? "/empresas" : "/business", es ? "Para empresas" : "For companies"],
    ]],
    [es ? "Ofertas" : "Jobs", [[es ? "/empleos" : "/jobs", es ? "Todas las búsquedas" : "All searches"], ...TOP_SEARCHES[lang].map(([s, l]) => [base + s, l] as [string, string])]],
    [es ? "Ayuda" : "Help", [
      [es ? "/guias" : "/guides", es ? "Guías: CV, entrevistas, remoto" : "Guides: CVs, interviews, remote"],
      [es ? "/sueldos" : "/salaries", es ? "Sueldos por puesto y ciudad" : "Pay by role and city"],
      [es ? "/empresas-que-contratan" : "/companies-hiring", es ? "Empresas que contratan" : "Companies hiring"],
      [es ? "/guardadas" : "/saved", es ? "Mis ofertas guardadas ★" : "My saved jobs ★"],
      [es ? "/glosario-laboral" : "/job-search-glossary", es ? "Glosario laboral" : "Job search glossary"],
      [es ? "/jobersity-vs-portales-de-empleo" : "/jobersity-vs-job-boards", es ? "Jobersity frente a los portales" : "Jobersity vs job boards"],
      [es ? "/metodologia" : "/methodology", es ? "Metodología de datos" : "Data methodology"],
      [es ? "/ayuda" : "/help", es ? "Centro de ayuda" : "Help centre"],
      [es ? "/acceso" : "/login", es ? "Recuperar mi panel" : "Get my dashboard back"],
      [es ? "/sobre-nosotros" : "/about", es ? "Quiénes somos" : "About us"],
    ]],
    [es ? "Legal" : "Legal", [
      [es ? "/privacidad" : "/privacy", es ? "Privacidad" : "Privacy"],
      [es ? "/terminos" : "/terms", es ? "Términos" : "Terms"],
      ["/cookies", "Cookies"],
      [es ? "/aviso-legal" : "/legal-notice", es ? "Aviso legal" : "Legal notice"],
      [es ? "/accesibilidad" : "/accessibility", es ? "Accesibilidad" : "Accessibility"],
    ]],
  ];
  return (
    <footer className="border-t bg-white" style={{ borderColor: LINE }}>
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-[1.2fr_1fr_1fr_1fr_1fr]">
          <div className="min-w-0">
            <Logo to={es ? "/es" : "/en"} />
            <p className="mt-3 max-w-xs text-sm" style={{ color: MUTED }}>
              {es ? "Tu agente de empleo: busca ofertas, prepara cada candidatura con IA y te avisa cuando quieren entrevistarte." : "Your job agent: finds jobs, prepares each application with AI and tells you when they want to interview you."}
            </p>
            <p className="mt-3 text-sm" style={{ color: MUTED }}>
              <CopyText text={CONFIG.contactEmail} lang={lang} />
            </p>
            <p className="mt-1 text-xs" style={{ color: MUTED }}>{es ? "Respondemos en 1 día laborable." : "We reply within 1 working day."}</p>
          </div>
          {cols.map(([h, links]) => (
            <nav key={h} aria-label={h} className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: INK }}>{h}</p>
              <ul className="mt-3 space-y-2 text-sm" style={{ color: MUTED }}>
                {links.map(([to, l]) => (
                  <li key={to}>
                    {to.includes("#") ? <a href={to} className="hover:text-black">{l}</a> : <Link to={to} className="hover:text-black">{l}</Link>}
                  </li>
                ))}
                {h === "Legal" && hasTrackers() && (
                  <li><button type="button" onClick={openConsent} className="hover:text-black">{es ? "Preferencias de cookies" : "Cookie preferences"}</button></li>
                )}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t pt-6 text-xs md:flex-row md:items-center md:justify-between" style={{ borderColor: LINE, color: MUTED }}>
          <span>© {new Date().getFullYear()} Jobersity · Equinox Investment Group LLC</span>
          <div className="flex items-center gap-3">
            {CONFIG.linkedinCompanyUrl && <a href={CONFIG.linkedinCompanyUrl} target="_blank" rel="noopener noreferrer" className="hover:text-black">LinkedIn</a>}
            {onLang ? (
              <div className="flex overflow-hidden rounded-full border font-bold" style={{ borderColor: LINE }} role="group" aria-label={es ? "Idioma" : "Language"}>
                {(["es", "en"] as Lang[]).map((l) => (
                  <button key={l} onClick={() => onLang(l)} aria-pressed={lang === l} className="px-2.5 py-1.5 uppercase" style={lang === l ? { background: INK, color: "#fff" } : { color: MUTED }}>{l}</button>
                ))}
              </div>
            ) : (
              <OtherLang es={es} />
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

// Enlace al idioma contrario que lleva a la misma página (lee el hreflang de la página actual)
function OtherLang({ es }: { es: boolean }) {
  const loc = useLocation();
  const other = es ? "en" : "es";
  const [to, setTo] = useState(es ? "/en" : "/es");
  useEffect(() => {
    const t = setTimeout(() => {
      const href = document.head.querySelector(`link[rel="alternate"][hreflang="${other}"]`)?.getAttribute("href");
      try {
        setTo(href ? new URL(href).pathname : es ? "/en" : "/es");
      } catch {
        setTo(es ? "/en" : "/es");
      }
    }, 400);
    return () => clearTimeout(t);
  }, [loc.pathname, other, es]);
  return (
    <Link
      to={to}
      onClick={() => {
        try {
          localStorage.setItem("jb_lang", other);
        } catch {
          /* nada */
        }
      }}
      className="font-bold hover:text-black"
      hrefLang={other}
    >
      {es ? "English" : "Español"}
    </Link>
  );
}

export function Shell({ lang, children, cta = true, wide = false }: { lang: Lang; children: React.ReactNode; cta?: boolean; wide?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-white" style={{ color: INK, fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}>
      <SiteHeader lang={lang} cta={cta} />
      <main id="main" className={`mx-auto w-full flex-1 px-4 py-10 md:px-6 ${wide ? "max-w-6xl" : "max-w-5xl"}`}>{children}</main>
      <SiteFooter lang={lang} />
    </div>
  );
}
