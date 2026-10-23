import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shell, CopyText, RED, INK, MUTED, LINE } from "@/components/Site";
import { setMeta } from "@/lib/seo";
import { knownPanels, requestPanelLink } from "@/lib/account";
import { track } from "@/lib/jb";
import { CONFIG } from "@/config";
import type { Lang } from "@/lib/i18n";

// /acceso · /login — volver al panel sin tener que encontrar "el enlace"
export default function Access({ forced }: { forced: Lang }) {
  const lang = forced;
  const es = lang === "es";
  const [panels] = useState(knownPanels);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "manual" | "err">("idle");

  useEffect(() => {
    setMeta(es ? "Acceder a mi panel · Jobersity" : "Log in to my dashboard · Jobersity", es ? "Vuelve a tu panel de Jobersity." : "Get back to your Jobersity dashboard.", es ? "/acceso" : "/login", lang, undefined, { alt: { es: "/acceso", en: "/login" } });
    track("view_access", { known: knownPanels().length });
  }, [es, lang]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setState("err");
    setState("busy");
    const r = await requestPanelLink(email, lang);
    track("panel_link_request", { result: r });
    setState(r);
  }

  return (
    <Shell lang={lang} cta={false}>
      <div className="mx-auto max-w-md">
        <h1 className="text-3xl font-extrabold">{es ? "Acceder a mi panel" : "Log in to my dashboard"}</h1>

        {panels.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-bold">{es ? "En este navegador ya has entrado en:" : "In this browser you've opened:"}</p>
            <div className="mt-2 space-y-2">
              {panels.map((p) => (
                <a key={p.id} href={`/panel/${p.id}`} className="flex items-center justify-between rounded-xl border px-4 py-3 font-bold hover:border-gray-400" style={{ borderColor: LINE }}>
                  <span>{p.email || (es ? "Mi panel" : "My dashboard")}</span>
                  <span aria-hidden>→</span>
                </a>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={send} className="mt-8 rounded-2xl border p-5" style={{ borderColor: LINE }} noValidate>
          <label htmlFor="acc-em" className="font-bold">{es ? "Te enviamos el enlace a tu email" : "We'll email you your link"}</label>
          <p className="mt-1 text-sm" style={{ color: MUTED }}>{es ? "Usa el email con el que te diste de alta." : "Use the email you signed up with."}</p>
          <input id="acc-em" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-3 w-full rounded-xl border px-4 py-3 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} placeholder={es ? "tu@email.com" : "you@email.com"} aria-describedby="acc-msg" />
          <button disabled={state === "busy"} className="mt-3 w-full rounded-xl px-4 py-3 font-bold text-white disabled:opacity-60" style={{ background: RED }}>
            {state === "busy" ? "…" : es ? "Enviarme el enlace" : "Send me the link"}
          </button>
          <div id="acc-msg" aria-live="polite" className="mt-3 text-sm">
            {state === "err" && <p className="font-semibold" style={{ color: RED }}>{es ? "Revisa el email: falta algo." : "Check the email: something's missing."}</p>}
            {state === "sent" && <p className="rounded-xl p-3 font-semibold" style={{ background: "#DCFCE7", color: "#166534" }}>{es ? "Si ese email tiene un panel, te acabamos de enviar el enlace. Mira también en spam." : "If that email has a dashboard, we've just sent the link. Check spam too."}</p>}
            {state === "manual" && (
              <div className="rounded-xl p-3" style={{ background: "#F8FAFC", color: INK }}>
                <p className="font-semibold">{es ? "Escríbenos desde ese email y te lo reenviamos en el día:" : "Email us from that address and we'll resend it the same day:"}</p>
                <p className="mt-2"><CopyText text={CONFIG.contactEmail} lang={lang} /></p>
                <p className="mt-1 text-xs" style={{ color: MUTED }}>{es ? "Asunto: «Enlace de mi panel». Por seguridad solo lo enviamos al email registrado." : "Subject: “My dashboard link”. For security we only send it to the registered email."}</p>
              </div>
            )}
          </div>
        </form>

        <p className="mt-6 text-sm" style={{ color: MUTED }}>
          {es ? "¿Aún no tienes panel? " : "No dashboard yet? "}
          <Link to={`${es ? "/es" : "/en"}#empezar`} className="font-bold underline" style={{ color: RED }}>{es ? "Sube tu CV gratis" : "Upload your CV free"}</Link>
        </p>
      </div>
    </Shell>
  );
}
