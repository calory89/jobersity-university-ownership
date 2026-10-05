import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { rpc, WISE_PRO_URL } from "@/lib/auth";
import { detectCountry, detectLang, Lang } from "@/lib/i18n";
import CitySearch, { LANGS } from "@/components/CitySearch";
import { queueCvForAi, uploadCv } from "@/lib/jb";

const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#ECECEC";
const SOFT = "#FFF4F4";

type M = {
  id: number; score: number; reason: string; status: string; title: string; company: string; location: string; remote: boolean; url: string;
  posted_at: string; ai?: boolean; is_new?: boolean; job_lang?: string; salary?: string | null; feedback?: string | null; source?: string;
};
type Lead = {
  email: string; name: string; source: string; cv_filename: string; linkedin_url: string; work_mode: string; cities: string; target_role: string; seniority: string;
  plan: string; paid: boolean; created_at: string; whatsapp: string; ai_pending?: boolean; languages?: string[]; chosen_languages?: string[] | null; country?: string; lang?: string;
  ai?: { headline?: string; summary?: string; roles?: string[]; skills?: string[]; years?: number } | null;
};
type P = { lead: Lead; stats: { found: number; applied: number; interviews: number }; matches: M[] } | null;
type Tab = "all" | "remote" | "city" | "liked" | "applied" | "interview";
type Sort = "fit" | "date";
const PAGE = 30;

const TX = {
  es: {
    title: "Tu panel", hello: "Tu agente está trabajando", sub: "Aquí ves en tiempo real las ofertas que encaja tu agente y dónde hemos aplicado por ti.",
    found: "Ofertas encontradas", applied: "Aplicaciones", interviews: "Entrevistas",
    looking: "Buscando", where: "Dónde", remote: "Remoto", both: "Remoto o en", profile: "Perfil", langs: "Idiomas",
    empty: "Tu agente está buscando ofertas que encajen contigo. Las primeras suelen aparecer en menos de una hora; te avisaremos por email.",
    empty_tab: "No hay ofertas en este filtro todavía.",
    status: { found: "Encontrada", applied: "Aplicada", interview: "Entrevista 🎉", offer: "Oferta 🏆", rejected: "Descartada" } as Record<string, string>,
    see: "Ver oferta", notfound: "No encontramos este panel.", home: "Ir a Jobersity",
    pro_t: "Pásate a Pro y asegúrate la entrevista", pro_s: "Carta adaptada con IA a cada oferta, prioridad en la cola y al menos 1 entrevista al mes o te devolvemos el dinero.",
    pro_btn: "Activar Pro · 65 €/mes", pro_on: "Pro activo", save: "Guarda este enlace: es tu acceso privado al panel.",
    match: "encaje", ai_t: "Tu perfil según nuestra IA", ai_wait: "Nuestra IA está leyendo tu CV…",
    ai_ok: "Revisada por IA", ai_pend: "La IA la está revisando",
    edit: "Editar búsqueda", cancel: "Cancelar", saveb: "Guardar y buscar de nuevo", saving: "Buscando ofertas nuevas…",
    role: "Puesto que buscas", mode: "Modalidad", cities: "Ciudades", only_cities: "Solo en ciudades", which_langs: "Idiomas en los que puedes trabajar",
    tabs: { all: "Todas", remote: "Remoto", city: "En tu ciudad", liked: "Me interesan", applied: "Aplicadas", interview: "Entrevistas" } as Record<Tab, string>,
    applied_me: "Ya la apliqué yo", is_new: "Nueva", news: (n: number) => (n === 1 ? "1 oferta nueva desde tu última visita" : `${n} ofertas nuevas desde tu última visita`),
    sort_fit: "Mejor encaje", sort_date: "Más recientes", more: (n: number) => `Ver ${n} más`,
    like: "Me interesa", dislike: "No me interesa", liked: "Te interesa", undo: "Deshacer",
    days: (n: number) => (n <= 0 ? "hoy" : n === 1 ? "hace 1 día" : `hace ${n} días`),
    saved_ok: "Búsqueda actualizada. La IA está revisando las nuevas ofertas.",
    unsub: "Listo: ya no te enviaremos más emails. Tu panel sigue funcionando.",
    up_t: "Haz que la IA lea tu CV", up_s: "Sube tu CV (PDF o Word) o el PDF de tu perfil de LinkedIn (en LinkedIn: Más → Guardar en PDF). La IA lo lee en un minuto y afina las ofertas.",
    up_btn: "Subir CV o PDF de LinkedIn", up_ok: "¡Recibido! La IA lo está leyendo.", up_err: "No hemos podido leer ese archivo. Prueba con un PDF.",
  },
  en: {
    title: "Your dashboard", hello: "Your agent is working", sub: "See, in real time, the jobs your agent matched and where we've applied for you.",
    found: "Jobs found", applied: "Applications", interviews: "Interviews",
    looking: "Looking for", where: "Where", remote: "Remote", both: "Remote or in", profile: "Profile", langs: "Languages",
    empty: "Your agent is searching for jobs that fit you. The first ones usually show up within an hour; we'll email you.",
    empty_tab: "No jobs in this filter yet.",
    status: { found: "Found", applied: "Applied", interview: "Interview 🎉", offer: "Offer 🏆", rejected: "Discarded" } as Record<string, string>,
    see: "View job", notfound: "We couldn't find this dashboard.", home: "Go to Jobersity",
    pro_t: "Go Pro and lock in your interview", pro_s: "An AI-tailored cover letter for every job, priority in the queue and at least 1 interview a month or your money back.",
    pro_btn: "Activate Pro · €65/month", pro_on: "Pro active", save: "Save this link: it's your private access to the dashboard.",
    match: "match", ai_t: "Your profile, read by our AI", ai_wait: "Our AI is reading your CV…",
    ai_ok: "Reviewed by AI", ai_pend: "AI is reviewing it",
    edit: "Edit search", cancel: "Cancel", saveb: "Save and search again", saving: "Finding new jobs…",
    role: "Role you want", mode: "Work mode", cities: "Cities", only_cities: "Only in cities", which_langs: "Languages you can work in",
    tabs: { all: "All", remote: "Remote", city: "In your city", liked: "Interested", applied: "Applied", interview: "Interviews" } as Record<Tab, string>,
    applied_me: "I applied myself", is_new: "New", news: (n: number) => (n === 1 ? "1 new job since your last visit" : `${n} new jobs since your last visit`),
    sort_fit: "Best fit", sort_date: "Newest", more: (n: number) => `Show ${n} more`,
    like: "Interested", dislike: "Not for me", liked: "You're interested", undo: "Undo",
    days: (n: number) => (n <= 0 ? "today" : n === 1 ? "1 day ago" : `${n} days ago`),
    saved_ok: "Search updated. Our AI is reviewing the new jobs.",
    unsub: "Done: we won't email you any more. Your dashboard keeps working.",
    up_t: "Let our AI read your CV", up_s: "Upload your CV (PDF or Word) or your LinkedIn profile PDF (on LinkedIn: More → Save to PDF). Our AI reads it in a minute and sharpens your matches.",
    up_btn: "Upload CV or LinkedIn PDF", up_ok: "Got it! Our AI is reading it.", up_err: "We couldn't read that file. Try a PDF.",
  },
};

const SC: Record<string, [string, string]> = {
  found: ["#F3F4F6", "#374151"],
  applied: ["#EEF2FF", "#3730A3"],
  interview: ["#DCFCE7", "#166534"],
  offer: ["#FEF9C3", "#854D0E"],
  rejected: ["#FEE2E2", "#991B1B"],
};
const LNAME: Record<string, string> = Object.fromEntries(LANGS);

// el enlace del panel se puede compartir: no enseñamos el email entero
function maskEmail(e?: string) {
  if (!e || !e.includes("@")) return "";
  const [u, d] = e.split("@");
  return `${u.slice(0, 2)}•••@${d}`;
}

function splitCities(s: string) {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

export default function Panel() {
  const { id } = useParams();
  const [browserLang] = useState<Lang>(() => detectLang(detectCountry()));
  const [data, setData] = useState<P | undefined>(undefined);
  // el panel sale en el idioma que eligió el usuario al darse de alta (si no, el del navegador)
  const leadLang = data?.lead?.lang?.slice(0, 2);
  const lang: Lang = leadLang === "en" || leadLang === "es" ? leadLang : browserLang;
  const t = TX[lang];
  const [tab, setTab] = useState<Tab>("all");
  const [sort, setSort] = useState<Sort>("fit");
  const [limit, setLimit] = useState(PAGE);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(() => {
    if (!id) return setData(null);
    rpc<P>("jb_panel", { p_id: id }).then(setData).catch(() => setData((d) => (d === undefined ? null : d)));
  }, [id]);

  useEffect(() => {
    if (!id || !/[?&]unsub=1/.test(window.location.search)) return;
    rpc("jb_panel_unsub", { p_id: id }).then(() => setNote(t.unsub)).catch(() => null);
  }, [id, t.unsub]);

  useEffect(() => {
    document.title = `${t.title} · Jobersity`;
    document.documentElement.lang = lang;
    load();
    const iv = setInterval(load, 20000);
    return () => clearInterval(iv);
  }, [lang, t.title, load]);

  const lead = data?.lead;
  const myCities = useMemo(() => splitCities(lead?.cities || "").map((c) => c.toLowerCase()), [lead?.cities]);

  const shown = useMemo(() => {
    const ms = data?.matches || [];
    let out = ms;
    if (tab === "remote") out = ms.filter((m) => m.remote);
    else if (tab === "city") out = ms.filter((m) => myCities.some((c) => (m.location || "").toLowerCase().includes(c)));
    else if (tab === "liked") out = ms.filter((m) => m.feedback === "like");
    else if (tab === "applied") out = ms.filter((m) => m.status === "applied");
    else if (tab === "interview") out = ms.filter((m) => m.status === "interview" || m.status === "offer");
    const ts = (m: M) => (m.posted_at ? new Date(m.posted_at).getTime() : 0);
    return [...out].sort((a, b) => (sort === "date" ? ts(b) - ts(a) : b.score - a.score || ts(b) - ts(a)));
  }, [data?.matches, tab, myCities, sort]);

  useEffect(() => setLimit(PAGE), [tab, sort]);

  async function feedback(m: M, v: "like" | "dislike" | "clear" | "applied") {
    if (!id || !data) return;
    // respuesta inmediata en pantalla
    setData({
      ...data,
      matches:
        v === "dislike"
          ? data.matches.filter((x) => x.id !== m.id)
          : data.matches.map((x) => (x.id === m.id ? (v === "applied" ? { ...x, status: "applied", feedback: "like" } : { ...x, feedback: v === "clear" ? null : v }) : x)),
      stats: v === "applied" ? { ...data.stats, applied: data.stats.applied + 1 } : data.stats,
    });
    await rpc("jb_panel_feedback", { p_id: id, p_match: m.id, p_v: v }).catch(() => null);
  }

  if (data === undefined) return <div className="min-h-screen bg-white" />;
  if (data === null || !lead)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
        <p className="text-lg font-bold">{t.notfound}</p>
        <Link to="/" className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{t.home}</Link>
      </div>
    );

  const { stats, matches } = data;
  const where = lead.work_mode === "remote" ? t.remote : lead.work_mode === "both" ? `${t.both} ${lead.cities || ""}` : lead.cities;
  const langsTxt = (lead.languages || []).map((l) => LNAME[l] || l.toUpperCase()).join(", ");
  const counts: Record<Tab, number> = {
    all: matches.length,
    remote: matches.filter((m) => m.remote).length,
    city: matches.filter((m) => myCities.some((c) => (m.location || "").toLowerCase().includes(c))).length,
    liked: matches.filter((m) => m.feedback === "like").length,
    applied: matches.filter((m) => m.status === "applied").length,
    interview: matches.filter((m) => m.status === "interview" || m.status === "offer").length,
  };
  const newCount = matches.filter((m) => m.is_new).length;

  return (
    <div className="min-h-screen bg-[#FAFAFA]" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
      <header className="border-b bg-white" style={{ borderColor: LINE }}>
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-[19px] font-extrabold">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill={RED} /><path d="M21.5 9.5a8 8 0 1 0 1.6 11.3A6.4 6.4 0 0 1 21.5 9.5z" fill="#fff" /></svg>
            jobersity
          </Link>
          <span className="truncate pl-3 text-sm" style={{ color: MUTED }}>{maskEmail(lead.email)}</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm" style={{ color: RED }}>
          <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} /> {t.hello}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{lead.name ? `${t.title} · ${lead.name.split(" ")[0]}` : t.title}</h1>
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

        {editing ? (
          <EditSearch lead={lead} lang={lang} id={id!} onCancel={() => setEditing(false)} onSaved={() => { setEditing(false); setNote(t.saved_ok); setTab("all"); load(); }} />
        ) : (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border bg-white p-4 text-sm md:flex-row md:items-center md:justify-between" style={{ borderColor: LINE }}>
            <div className="leading-relaxed">
              <span style={{ color: MUTED }}>{t.looking}:</span> <b>{[lead.target_role || lead.ai?.roles?.[0], lead.seniority].filter(Boolean).join(" · ") || "—"}</b>
              <span className="mx-2" style={{ color: LINE }}>|</span>
              <span style={{ color: MUTED }}>{t.where}:</span> <b>{where || "—"}</b>
              <span className="mx-2" style={{ color: LINE }}>|</span>
              <span style={{ color: MUTED }}>{t.langs}:</span> <b>{langsTxt || "—"}</b>
              <span className="mx-2" style={{ color: LINE }}>|</span>
              <span style={{ color: MUTED }}>{t.profile}:</span> <b>{lead.cv_filename || (lead.linkedin_url ? "LinkedIn" : "—")}</b>
            </div>
            <button onClick={() => { setNote(""); setEditing(true); }} className="whitespace-nowrap rounded-xl border px-4 py-2 font-bold" style={{ borderColor: INK }}>
              ✏️ {t.edit}
            </button>
          </div>
        )}
        {note && <p className="mt-3 rounded-xl p-3 text-sm font-semibold" style={{ background: "#DCFCE7", color: "#166534" }}>✓ {note}</p>}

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

        {!lead.ai && !lead.ai_pending && id && <UploadCv id={id} lang={lang} onDone={load} />}

        {newCount > 0 && (
          <p className="mt-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold" style={{ background: SOFT, color: RED }}>✨ {t.news(newCount)}</p>
        )}
        {matches.length > 0 && (
          <div className="mt-4 flex items-center justify-between gap-2">
            <span />
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border bg-white px-2 py-1.5 text-sm font-semibold" style={{ borderColor: LINE }} aria-label="sort">
              <option value="fit">{t.sort_fit}</option>
              <option value="date">{t.sort_date}</option>
            </select>
          </div>
        )}
        {matches.length > 0 && (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="tablist">
            {(["all", "remote", "city", "liked", "applied", "interview"] as Tab[]).filter((k) => (k !== "city" || myCities.length > 0) && (k === "all" || k === "remote" || k === "city" || counts[k] > 0)).map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className="whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-bold"
                style={tab === k ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: LINE, background: "#fff" }}
              >
                {t.tabs[k]} <span className="opacity-60">{counts[k]}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-3 space-y-3">
          {!matches.length && <div className="rounded-2xl border bg-white p-6 text-center" style={{ borderColor: LINE, color: MUTED }}>{t.empty}</div>}
          {matches.length > 0 && !shown.length && <div className="rounded-2xl border bg-white p-6 text-center" style={{ borderColor: LINE, color: MUTED }}>{t.empty_tab}</div>}
          {shown.slice(0, limit).map((m) => {
            const [bg, fg] = SC[m.status] || SC.found;
            const days = m.posted_at ? Math.floor((Date.now() - new Date(m.posted_at).getTime()) / 86400000) : null;
            const liked = m.feedback === "like";
            return (
              <div key={m.id} className="rounded-2xl border bg-white p-4 md:p-5" style={{ borderColor: m.status === "interview" || m.status === "offer" ? "#86EFAC" : liked ? RED : LINE }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-extrabold" style={{ background: SOFT, color: RED }} aria-hidden>
                      {(m.company || "?").trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                    <h3 className="font-bold leading-snug">
                      {m.is_new && <span className="mr-1.5 rounded px-1.5 py-0.5 align-middle text-[10px] font-extrabold uppercase text-white" style={{ background: RED }}>{t.is_new}</span>}
                      {m.title}
                    </h3>
                    <p className="mt-0.5 text-sm" style={{ color: MUTED }}>{[m.company, m.location, m.remote ? t.remote : ""].filter(Boolean).join(" · ")}</p>
                    {m.reason && <p className="mt-2 text-sm">{m.reason}</p>}
                    </div>
                  </div>
                  <span className="whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: bg, color: fg }}>{t.status[m.status] || m.status}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs" style={{ color: MUTED }}>
                  <span className="rounded-full px-2 py-0.5 font-bold" style={{ background: SOFT, color: RED }}>{m.score}% {t.match}</span>
                  <span className="rounded-full px-2 py-0.5 font-semibold" style={{ background: "#F3F4F6" }}>{m.ai ? `✓ ${t.ai_ok}` : `… ${t.ai_pend}`}</span>
                  {m.job_lang && <span className="rounded-full px-2 py-0.5 font-semibold" style={{ background: "#F3F4F6" }}>🗣 {LNAME[m.job_lang] || m.job_lang.toUpperCase()}</span>}
                  {days !== null && days < 400 && <span className="rounded-full px-2 py-0.5 font-semibold" style={{ background: "#F3F4F6" }}>🕒 {t.days(days)}</span>}
                  {m.salary && <span className="rounded-full px-2 py-0.5 font-semibold" style={{ background: "#F3F4F6" }}>💶 {m.salary}</span>}
                  {m.source === "adzuna" && (
                    <a href="https://www.adzuna.es" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold" style={{ background: "#F3F4F6", color: MUTED }}>
                      <span className="underline">Jobs</span> by Adzuna
                    </a>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: LINE }}>
                  <div className="flex flex-wrap gap-2">
                    {m.status === "found" &&
                      (liked ? (
                        <button onClick={() => feedback(m, "clear")} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: SOFT, color: RED }}>♥ {t.liked} · {t.undo}</button>
                      ) : (
                        <>
                          <button onClick={() => feedback(m, "like")} className="rounded-lg border px-3 py-1.5 text-sm font-bold" style={{ borderColor: LINE }}>♡ {t.like}</button>
                          <button onClick={() => feedback(m, "dislike")} className="rounded-lg border px-3 py-1.5 text-sm font-semibold" style={{ borderColor: LINE, color: MUTED }}>✕ {t.dislike}</button>
                        </>
                      ))}
                    {m.status === "found" && (
                      <button onClick={() => feedback(m, "applied")} className="rounded-lg border px-3 py-1.5 text-sm font-semibold" style={{ borderColor: LINE, color: "#3730A3" }}>✓ {t.applied_me}</button>
                    )}
                  </div>
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold" style={{ color: RED }}>{t.see} →</a>
                </div>
              </div>
            );
          })}
        </div>

        {shown.length > limit && (
          <button onClick={() => setLimit(limit + PAGE)} className="mt-4 w-full rounded-xl border bg-white py-3 font-bold" style={{ borderColor: LINE }}>
            {t.more(Math.min(PAGE, shown.length - limit))}
          </button>
        )}

        {!lead.paid ? (
          <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl p-5 text-white md:flex-row md:items-center" style={{ background: RED }}>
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


        <p className="mt-8 text-center text-xs" style={{ color: MUTED }}>{t.save}</p>
      </main>
    </div>
  );
}

function UploadCv({ id, lang, onDone }: { id: string; lang: Lang; onDone: () => void }) {
  const t = TX[lang];
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function onFile(f?: File | null) {
    if (!f) return;
    setBusy(true);
    setMsg("");
    const path = await uploadCv(f, id);
    await rpc("jb_save_lead", { p_id: id, p: { cv_filename: f.name, ...(path ? { cv_path: path } : {}) } }).catch(() => null);
    const ok = await queueCvForAi(f, id);
    setBusy(false);
    setMsg(ok ? t.up_ok : t.up_err);
    if (ok) onDone();
  }
  return (
    <div className="mt-4 rounded-2xl border-2 border-dashed bg-white p-5" style={{ borderColor: RED }}>
      <p className="font-extrabold">🤖 {t.up_t}</p>
      <p className="mt-1 text-sm" style={{ color: MUTED }}>{t.up_s}</p>
      <label className="mt-3 inline-flex cursor-pointer rounded-xl px-4 py-2.5 text-sm font-bold text-white" style={{ background: busy ? MUTED : RED }}>
        {busy ? "…" : t.up_btn}
        <input type="file" accept=".pdf,.docx,.txt" className="hidden" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}
    </div>
  );
}

function EditSearch({ lead, lang, id, onCancel, onSaved }: { lead: Lead; lang: Lang; id: string; onCancel: () => void; onSaved: () => void }) {
  const t = TX[lang];
  const [role, setRole] = useState(lead.target_role || lead.ai?.roles?.[0] || "");
  const [mode, setMode] = useState(lead.work_mode || "both");
  const [cities, setCities] = useState<string[]>(splitCities(lead.cities || ""));
  const [cc, setCc] = useState("");
  const [langs, setLangs] = useState<string[]>(lead.chosen_languages?.length ? lead.chosen_languages : lead.languages || []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function save() {
    setErr("");
    if (role.trim().length < 2) return setErr(lang === "es" ? "Escribe el puesto que buscas." : "Tell us the role you want.");
    if (mode !== "remote" && !cities.length) return setErr(lang === "es" ? "Añade al menos una ciudad." : "Add at least one city.");
    if (!langs.length) return setErr(lang === "es" ? "Elige al menos un idioma." : "Pick at least one language.");
    setBusy(true);
    try {
      await rpc("jb_panel_update", { p_id: id, p: { target_role: role.trim(), work_mode: mode, cities: cities.join(", "), languages: langs, ...(cc ? { country: cc } : {}) } });
      onSaved();
    } catch {
      setErr(lang === "es" ? "No se pudo guardar. Inténtalo de nuevo." : "Couldn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const chip = (on: boolean) => `rounded-full border px-3.5 py-2 text-sm font-semibold ${on ? "text-white" : "bg-white"}`;
  const onStyle = (on: boolean) => (on ? { background: INK, borderColor: INK } : { borderColor: LINE });

  return (
    <div className="mt-4 rounded-2xl border-2 bg-white p-5" style={{ borderColor: INK }}>
      <label className="text-sm font-bold">{t.role}</label>
      <input className="mt-1.5 w-full rounded-xl border px-4 py-3 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} value={role} onChange={(e) => setRole(e.target.value)} />

      <p className="mt-4 text-sm font-bold">{t.mode}</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {([["remote", `🌍 ${t.remote}`], ["cities", `📍 ${t.only_cities}`], ["both", `${t.remote} + ${t.cities.toLowerCase()}`]] as const).map(([k, l]) => (
          <button type="button" key={k} onClick={() => setMode(k)} className={chip(mode === k)} style={onStyle(mode === k)}>{l}</button>
        ))}
      </div>

      {mode !== "remote" && (
        <>
          <p className="mt-4 text-sm font-bold">{t.cities}</p>
          {cities.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-2">
              {cities.map((c) => (
                <button type="button" key={c} onClick={() => setCities(cities.filter((x) => x !== c))} className={chip(true)} style={onStyle(true)}>{c} ✕</button>
              ))}
            </div>
          )}
          <CitySearch
            lang={lang}
            className="mt-2"
            onPick={(c) => {
              if (!cities.some((x) => x.toLowerCase() === c.name.toLowerCase())) setCities([...cities, c.name]);
              if (c.cc && !cc) setCc(c.cc);
            }}
          />
        </>
      )}

      <p className="mt-4 text-sm font-bold">{t.which_langs}</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {LANGS.map(([k, l]) => {
          const on = langs.includes(k);
          return (
            <button type="button" key={k} onClick={() => setLangs(on ? langs.filter((x) => x !== k) : [...langs, k])} className={chip(on)} style={onStyle(on)} aria-pressed={on}>
              {on ? "✓ " : ""}{l}
            </button>
          );
        })}
      </div>

      {err && <p className="mt-3 text-sm font-semibold" style={{ color: RED }}>{err}</p>}
      <div className="mt-5 flex flex-col gap-2 md:flex-row">
        <button disabled={busy} onClick={save} className="rounded-xl px-5 py-3 font-bold text-white disabled:opacity-60" style={{ background: RED }}>
          {busy ? t.saving : t.saveb}
        </button>
        <button disabled={busy} onClick={onCancel} className="rounded-xl border px-5 py-3 font-bold" style={{ borderColor: LINE }}>{t.cancel}</button>
      </div>
    </div>
  );
}
