import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getConsent, hasTrackers, registerConsentReopen, setConsent } from "@/lib/analytics";

const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#ECECEC";

function isEs() {
  try {
    const l = document.documentElement.lang || localStorage.getItem("jb_lang") || navigator.language;
    return (l || "").toLowerCase().startsWith("es");
  } catch {
    return true;
  }
}

// Banner de cookies. Solo aparece si hay alguna medición de terceros configurada.
// Rechazar es tan fácil como aceptar (un clic), como pide la normativa europea.
export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [an, setAn] = useState(true);
  const [ad, setAd] = useState(false);

  useEffect(() => {
    if (!hasTrackers()) return;
    const c = getConsent();
    if (!c) setOpen(true);
    registerConsentReopen(() => {
      const cur = getConsent();
      setAn(cur ? cur.analytics : true);
      setAd(cur ? cur.ads : false);
      setCustom(true);
      setOpen(true);
    });
  }, []);

  if (!open) return null;
  const es = isEs();
  const done = (a: boolean, b: boolean) => {
    setConsent(a, b);
    setOpen(false);
    setCustom(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="jb-consent-t"
      className="fixed inset-x-0 bottom-0 z-[60] border-t bg-white p-4 shadow-[0_-10px_30px_-15px_rgba(0,0,0,.25)] md:bottom-4 md:left-4 md:right-auto md:max-w-md md:rounded-2xl md:border"
      style={{ borderColor: LINE, color: INK, fontFamily: "Inter, system-ui, sans-serif", paddingBottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <p id="jb-consent-t" className="font-extrabold">{es ? "Cookies, solo con tu permiso" : "Cookies, only with your permission"}</p>
      <p className="mt-1 text-sm" style={{ color: MUTED }}>
        {es
          ? "Usamos cookies de medición para saber qué partes de la web funcionan y, si lo aceptas, de publicidad para medir nuestros anuncios. Tu CV nunca se comparte con ellas."
          : "We use measurement cookies to learn which parts of the site work and, if you accept, advertising cookies to measure our ads. Your CV is never shared with them."}{" "}
        <Link to="/cookies" className="underline">{es ? "Más información" : "Learn more"}</Link>
      </p>
      {custom && (
        <div className="mt-3 space-y-2 text-sm">
          <label className="flex items-start gap-2.5">
            <input type="checkbox" checked disabled className="mt-1 h-4 w-4" />
            <span><b>{es ? "Necesarias" : "Necessary"}</b> · <span style={{ color: MUTED }}>{es ? "idioma y progreso del formulario. Siempre activas." : "language and form progress. Always on."}</span></span>
          </label>
          <label className="flex cursor-pointer items-start gap-2.5">
            <input id="jb-c-an" type="checkbox" checked={an} onChange={(e) => setAn(e.target.checked)} className="mt-1 h-4 w-4" style={{ accentColor: RED }} />
            <span><b>{es ? "Medición" : "Measurement"}</b> · <span style={{ color: MUTED }}>Google Analytics, Microsoft Clarity</span></span>
          </label>
          <label className="flex cursor-pointer items-start gap-2.5">
            <input id="jb-c-ad" type="checkbox" checked={ad} onChange={(e) => setAd(e.target.checked)} className="mt-1 h-4 w-4" style={{ accentColor: RED }} />
            <span><b>{es ? "Publicidad" : "Advertising"}</b> · <span style={{ color: MUTED }}>Google Ads, Meta</span></span>
          </label>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {custom ? (
          <button onClick={() => done(an, ad)} className="flex-1 rounded-xl px-4 py-2.5 text-sm font-bold text-white" style={{ background: INK }}>
            {es ? "Guardar mi elección" : "Save my choice"}
          </button>
        ) : (
          <>
            <button onClick={() => done(false, false)} className="flex-1 rounded-xl border px-4 py-2.5 text-sm font-bold" style={{ borderColor: INK }}>
              {es ? "Rechazar" : "Reject"}
            </button>
            <button onClick={() => done(true, true)} className="flex-1 rounded-xl px-4 py-2.5 text-sm font-bold text-white" style={{ background: INK }}>
              {es ? "Aceptar" : "Accept"}
            </button>
            <button onClick={() => setCustom(true)} className="w-full text-xs font-semibold underline" style={{ color: MUTED }}>
              {es ? "Elegir qué cookies" : "Choose which cookies"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
