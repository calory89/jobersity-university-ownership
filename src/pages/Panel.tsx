import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { rpc, WISE_PRO_URL } from "@/lib/auth";
import { detectCountry, detectLang, Lang } from "@/lib/i18n";

const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#ECECEC";
const SOFT = "#FFF4F4";

type M = { id: number; score: number; reason: string; status: string; title: string; company: string; location: string; remote: boolean; url: string; posted_at: string };
type P = {
  lead: { email: string; name: string; source: string; cv_filename: string; linkedin_url: string; work_mode: string; cities: string; target_role: string; seniority: string; plan: string; paid: boolean; created_at: string; whatsapp: string; ai_pending?: boolean; ai?: { headline?: string; summary?: string; roles?: string[]; skills?: string[]; years?: number } | null };
  stats: { found: number; applied: number; interviews: number };
  matches: M[];
} | null;

const TX = {
  es: {
    title: "Tu panel", hello: "Tu agente está trabajando", sub: "Aquí ves en tiempo real las ofertas que encaja tu agente y dónde hemos aplicado por ti.",
    found: "Ofertas encontradas", applied: "Aplicaciones", interviews: "Entrevistas",
    looking: "Buscando", where: "Dónde", remote: "Remoto", both: "Remoto o en", profile: "Perfil",
    empty: "Tu agente está buscando ofertas que encajen contigo. Las primeras suelen aparecer en menos de una hora; te avisaremos por email.",
    status: { found: "Encontrada", applied: "Aplicada", interview: "Entrevista 🎉", offer: "Oferta 🏆", rejected: "Descartada" } as Record<string, string>,
    see: "Ver oferta", notfound: "No encontramos este panel.", home: "Ir a Jobersity",
    pro_t: "Pásate a Pro y asegúrate la entrevista", pro_s: "Aplicaciones ilimitadas, email directo al recruiter y al menos 1 entrevista al mes o te devolvemos el dinero.",
    pro_btn: "Activar Pro · 65 €/mes", pro_on: "Pro activo", save: "Guarda este enlace: es tu acceso privado al panel.",
    match: "coincidencia",
    ai_t: "Tu perfil según nuestra IA", ai_wait: "Nuestra IA está leyendo tu CV…",
  },
  en: {
    title: "Your dashboard", hello: "Your agent is working", sub: "See, in real time, the jobs your agent matched and where we've applied for you.",
    found: "Jobs found", applied: "Applications", interviews: "Interviews",
    looking: "Looking for", where: "Where", remote: "Remote", both: "Remote or in", profile: "Profile",
    empty: "Your agent is searching for jobs that fit you. The first ones usually show up within an hour; we'll email you.",
    status: { found: "Found", applied: "Applied", interview: "Interview 🎉", offer: "Offer 🏆", rejected: "Discarded" } as Record<string, string>,
    see: "View job", notfound: "We couldn't find this dashboard.", home: "Go to Jobersity",
    pro_t: "Go Pro and lock in your interview", pro_s: "Unlimited applications, direct email to the recruiter and at least 1 interview a month or your money back.",
    pro_btn: "Activate Pro · €65/month", pro_on: "Pro active", save: "Save this link: it's your private access to the dashboard.",
    match: "match",
    ai_t: "Your profile, read by our AI", ai_wait: "Our AI is reading your CV…",
  },
};

const SC: Record<string, [string, string]> = {
  found: ["#F3F4F6", "#374151"],
  applied: ["#EEF2FF", "#3730A3"],
  interview: ["#DCFCE7", "#166534"],
  offer: ["#FEF9C3", "#854D0E"],
  rejected: ["#FEE2E2", "#991B1B"],
};

export default function Panel() {
  const { id } = useParams();
  const [lang] = useState<Lang>(() => detectLang(detectCountry()));
  const t = TX[lang];
  const [data, setData] = useState<P | undefined>(undefined);

  useEffect(() => {
    document.title = `${t.title} · Jobersity`;
    document.documentElement.lang = lang;
    if (!id) return setData(null);
    const load = () => rpc<P>("jb_panel", { p_id: id }).then(setData).catch(() => setData(null));
    load();
    const iv = setInterval(load, 20000);
    return () => clearInterval(iv);
  }, [id, lang, t.title]);

  if (data === undefined) return <div className="min-h-screen bg-white" />;
  if (data === null)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
        <p className="text-lg font-bold">{t.notfound}</p>
        <Link to="/" className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{t.home}</Link>
      </div>
    );

  const { lead, stats, matches } = data;
  const where = lead.work_mode === "remote" ? t.remote : lead.work_mode === "both" ? `${t.both} ${lead.cities || ""}` : lead.cities;

  return (
    <div className="min-h-screen bg-[#FAFAFA]" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
      <header className="border-b bg-white" style={{ borderColor: LINE }}>
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-[19px] font-extrabold">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill={RED} /><path d="M21.5 9.5a8 8 0 1 0 1.6 11.3A6.4 6.4 0 0 1 21.5 9.5z" fill="#fff" /></svg>
            jobersity
          </Link>
          <span className="text-sm" style={{ color: MUTED }}>{lead.email}</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm" style={{ color: RED }}>
          <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} /> {t.hello}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{t.title}</h1>
        <p className="mt-2" style={{ color: MUTED }}>{t.sub}</p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            [t.found, stats.found, INK],
            [t.applied, stats.applied, "#3730A3"],
            [t.interviews, stats.interviews, "#166534"],
          ].map(([k, v, c]) => (
            <div key={String(k)} className="rounded-2xl border bg-white p-4 text-center" style={{ borderColor: LINE }}>
              <div className="text-3xl font-extrabold" style={{ color: String(c) }}>{Number(v)}</div>
              <div className="mt-1 text-xs font-bold uppercase tracking-wide" style={{ color: MUTED }}>{k}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: LINE }}>
          <span style={{ color: MUTED }}>{t.looking}:</span> <b>{[lead.target_role, lead.seniority].filter(Boolean).join(" · ") || "—"}</b>
          <span className="mx-2" style={{ color: LINE }}>|</span>
          <span style={{ color: MUTED }}>{t.where}:</span> <b>{where || "—"}</b>
          <span className="mx-2" style={{ color: LINE }}>|</span>
          <span style={{ color: MUTED }}>{t.profile}:</span> <b>{lead.cv_filename || (lead.linkedin_url ? "LinkedIn" : "—")}</b>
        </div>

        {(lead.ai || lead.ai_pending) && (
          <div className="mt-4 rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: RED }}>🤖 {t.ai_t}</p>
            {lead.ai ? (
              <>
                {lead.ai.headline && <p className="mt-1 font-bold">{lead.ai.headline}</p>}
                {lead.ai.summary && <p className="mt-1 text-sm leading-relaxed" style={{ color: MUTED }}>{lead.ai.summary}</p>}
                {!!lead.ai.roles?.length && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {lead.ai.roles.map((r) => (
                      <span key={r} className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: SOFT, color: RED }}>{r}</span>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="mt-1 flex items-center gap-2 text-sm" style={{ color: MUTED }}>
                <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} /> {t.ai_wait}
              </p>
            )}
          </div>
        )}

        {!lead.paid ? (
          <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl p-5 text-white md:flex-row md:items-center" style={{ background: RED }}>
            <div>
              <p className="text-lg font-extrabold">{t.pro_t}</p>
              <p className="mt-1 text-sm opacity-90">{t.pro_s}</p>
            </div>
            <a
              href={WISE_PRO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => { rpc("jb_save_lead", { p_id: id, p: { pro_clicked: true, plan: "pro_interest" } }).catch(() => null); }}
              className="whitespace-nowrap rounded-xl bg-white px-5 py-3 font-bold"
              style={{ color: RED }}
            >
              {t.pro_btn}
            </a>
          </div>
        ) : (
          <p className="mt-4 inline-flex rounded-full px-3 py-1 text-sm font-bold" style={{ background: "#DCFCE7", color: "#166534" }}>✓ {t.pro_on}</p>
        )}

        <div className="mt-6 space-y-3">
          {!matches.length && <div className="rounded-2xl border bg-white p-6 text-center" style={{ borderColor: LINE, color: MUTED }}>{t.empty}</div>}
          {matches.map((m) => {
            const [bg, fg] = SC[m.status] || SC.found;
            return (
              <div key={m.id} className="rounded-2xl border bg-white p-4 md:p-5" style={{ borderColor: m.status === "interview" || m.status === "offer" ? "#86EFAC" : LINE }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold leading-snug">{m.title}</h3>
                    <p className="mt-0.5 text-sm" style={{ color: MUTED }}>{[m.company, m.location, m.remote ? t.remote : ""].filter(Boolean).join(" · ")}</p>
                    {m.reason && <p className="mt-2 text-sm">{m.reason}</p>}
                  </div>
                  <span className="whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: bg, color: fg }}>{t.status[m.status] || m.status}</span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs" style={{ color: MUTED }}>
                    <span className="rounded-full px-2 py-0.5 font-bold" style={{ background: SOFT, color: RED }}>{m.score}% {t.match}</span>
                  </div>
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold" style={{ color: RED }}>{t.see} →</a>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs" style={{ color: MUTED }}>{t.save}</p>
      </main>
    </div>
  );
}
