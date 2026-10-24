import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { rpc } from "@/lib/auth";
import { detectCountry, detectLang, Lang } from "@/lib/i18n";
import CitySearch, { LANGS } from "@/components/CitySearch";
import { queueCvForAi, uploadCv, track, cvProblem, CV_ACCEPT, sourceInfo } from "@/lib/jb";
import { AiToolsBox, ProfileScore } from "@/components/AiTools";
import { CopyText } from "@/components/Site";
import { rememberPanel, forgetPanels } from "@/lib/account";
import { proCheckoutUrl, billingNote } from "@/lib/pay";
import { noindex } from "@/lib/seo";
import { CONFIG } from "@/config";

const RED = "#E8192C";
const RED_DARK = "#B9101F";
const INK = "#111827";
const MUTED = "#5B6472";
const LINE = "#E5E7EB";
const SOFT = "#FFF4F4";

type App = { status: string; letter: string | null; applied_at: string | null } | null;
type M = {
  id: number; score: number; reason: string; status: string; title: string; company: string; location: string; remote: boolean; url: string;
  posted_at: string; ai?: boolean; is_new?: boolean; job_lang?: string; salary?: string | null; feedback?: string | null; source?: string; app?: App;
};
type Lead = {
  email: string; name: string; source: string; cv_filename: string; linkedin_url: string; work_mode: string; cities: string; target_role: string; seniority: string;
  plan: string; paid: boolean; paid_at?: string | null; created_at: string; whatsapp: string; ai_pending?: boolean; languages?: string[]; chosen_languages?: string[] | null; country?: string; lang?: string;
  apply_consent?: boolean; apply_paused?: boolean; ref?: string; referrals?: number; prev_seen?: string | null;
  ai?: { headline?: string; summary?: string; roles?: string[]; skills?: string[]; years?: number } | null;
};
type Stats = { found: number; applied: number; interviews: number; month_interviews?: number; month_applied?: number; queued?: number; since_found?: number; since_applied?: number };
type P = { lead: Lead; stats: Stats; matches: M[] } | null;
type Tab = "all" | "remote" | "city" | "liked" | "fresh" | "applied" | "interview";
type Sort = "fit" | "date" | "salary";
type View = "list" | "board";
const PAGE = 30;

const TX = {
  es: {
    title: "Tu panel", hello: "Tu agente está trabajando", sub: "Aquí ves en tiempo real las ofertas que encaja tu agente y dónde hemos aplicado por ti.",
    found: "Ofertas encontradas", applied: "Candidaturas enviadas", interviews: "Entrevistas",
    looking: "Buscando", where: "Dónde", remote: "Remoto", both: "Remoto o en", profile: "Perfil", langs: "Idiomas",
    empty: "Tu agente está buscando ofertas que encajen contigo. Las primeras suelen aparecer en menos de una hora; te avisaremos por email.",
    empty_tab: "No hay ofertas en este filtro todavía.",
    status: { found: "Encontrada", applied: "Enviada", interview: "Entrevista 🎉", offer: "Oferta 🏆", rejected: "Descartada" } as Record<string, string>,
    see: "Ver oferta", notfound: "No encontramos este panel.", home: "Ir a Jobersity",
    pro_t: "Pásate a Pro y asegúrate la entrevista", pro_s: "Candidaturas sin límite mensual, carta adaptada con IA a cada oferta, prioridad en la cola, asistente de IA con 80 usos al día y al menos 1 entrevista al mes o te devolvemos ese mes.",
    pro_btn: "Activar Pro · 65 €/mes", pro_on: "Pro activo", save: "Guarda este enlace: es tu acceso privado al panel.",
    match: "encaje", ai_t: "Tu perfil según nuestra IA", ai_wait: "Nuestra IA está leyendo tu CV…",
    ai_ok: "Revisada por IA", ai_pend: "La IA la está revisando",
    edit: "Editar búsqueda", cancel: "Cancelar", saveb: "Guardar y buscar de nuevo", saving: "Buscando ofertas nuevas…",
    role: "Puesto que buscas", mode: "Modalidad", cities: "Ciudades", only_cities: "Solo en ciudades", which_langs: "Idiomas en los que puedes trabajar",
    tabs: { all: "Todas", remote: "Remoto", city: "En tu ciudad", liked: "Me interesan", fresh: "Recién publicadas", applied: "Enviadas", interview: "Entrevistas" } as Record<Tab, string>,
    applied_me: "Ya la apliqué yo", is_new: "Nueva", news: (n: number) => (n === 1 ? "1 oferta nueva desde tu última visita" : `${n} ofertas nuevas desde tu última visita`),
    sort_fit: "Mejor encaje", sort_date: "Más recientes", more: (n: number) => `Ver ${n} más`,
    like: "Me interesa", dislike: "No me interesa", liked: "Te interesa", undo: "Deshacer",
    days: (n: number) => (n <= 0 ? "hoy" : n === 1 ? "hace 1 día" : `hace ${n} días`),
    saved_ok: "Búsqueda actualizada. La IA está revisando las nuevas ofertas.",
    unsub: "Listo: ya no te enviaremos más emails. Tu panel sigue funcionando.",
    up_t: "Haz que la IA lea tu CV", up_s: "Sube tu CV (PDF o Word) o el PDF de tu perfil de LinkedIn (en LinkedIn: Más → Guardar en PDF). La IA lo lee en un minuto y afina las ofertas.",
    up_btn: "Subir CV o PDF de LinkedIn", up_ok: "¡Recibido! La IA lo está leyendo.", up_err: "No hemos podido leer ese archivo. Prueba con un PDF.",
    fresh: "Recién publicada · aplica pronto", old: "Publicada hace tiempo · puede estar cerrada",
    got_call: "Me han llamado 🎉", got_offer: "Tengo oferta 🏆", got_no: "Me han dicho que no",
    tools: "Asistente IA", hide_tools: "Ocultar asistente",
    letter: "Carta que enviamos", sent_on: "Enviada el",
    view_list: "Lista", view_board: "Por etapas",
    col: { found: "Encontradas", applied: "Enviadas", interview: "Entrevistas", offer: "Ofertas" } as Record<string, string>,
    sleep_t: "Mientras no estabas", sleep_found: (n: number) => `${n} ofertas nuevas encontradas`, sleep_applied: (n: number) => `${n} candidaturas enviadas`,
    g_t: "Tu garantía Pro este mes", g_s: (i: number, a: number) => `${i} ${i === 1 ? "entrevista" : "entrevistas"} · ${a} candidaturas enviadas`, g_ok: "Garantía cumplida este mes ✓",
    g_note: "Si cierras el mes con 0 entrevistas, escríbenos a hello@jobersity.com y te devolvemos ese mes. Marca aquí cada entrevista que te salga para que la contemos.",
    consent_t: "¿Aplicamos por ti?", consent_s: "Activa esta opción y la IA preparará tus candidaturas a las ofertas que mejor encajan (75 % o más); nuestro equipo las envía y verás aquí cada una.",
    consent_on: "Sí, aplicad por mí", consent_off_t: "Has pausado las candidaturas", consent_off_s: "Ahora mismo no aplicamos por ti. Puedes reactivarlo cuando quieras.",
    pause: "Pausar candidaturas", consent_active: "Aplicamos por ti a las ofertas con mejor encaje.",
    ref_t: "Invita a 3 amigos y te regalamos 1 mes de Pro", ref_s: (n: number) => `${n} de 3 amigos se han apuntado con tu enlace.`, ref_copy: "Copiar mi enlace", ref_copied: "¡Copiado!",
    ref_msg: "Mira esto: subes tu CV y un agente te busca entrevistas mientras duermes 👉",
  },
  en: {
    title: "Your dashboard", hello: "Your agent is working", sub: "See, in real time, the jobs your agent matched and where we've applied for you.",
    found: "Jobs found", applied: "Applications", interviews: "Interviews",
    looking: "Looking for", where: "Where", remote: "Remote", both: "Remote or in", profile: "Profile", langs: "Languages",
    empty: "Your agent is searching for jobs that fit you. The first ones usually show up within an hour; we'll email you.",
    empty_tab: "No jobs in this filter yet.",
    status: { found: "Found", applied: "Applied", interview: "Interview 🎉", offer: "Offer 🏆", rejected: "Discarded" } as Record<string, string>,
    see: "View job", notfound: "We couldn't find this dashboard.", home: "Go to Jobersity",
    pro_t: "Go Pro and lock in your interview", pro_s: "No monthly cap on applications, an AI-tailored cover letter for every job, priority in the queue, AI assistant with 80 uses a day and at least 1 interview a month or that month back.",
    pro_btn: "Activate Pro · €65/month", pro_on: "Pro active", save: "Save this link: it's your private access to the dashboard.",
    match: "match", ai_t: "Your profile, read by our AI", ai_wait: "Our AI is reading your CV…",
    ai_ok: "Reviewed by AI", ai_pend: "AI is reviewing it",
    edit: "Edit search", cancel: "Cancel", saveb: "Save and search again", saving: "Finding new jobs…",
    role: "Role you want", mode: "Work mode", cities: "Cities", only_cities: "Only in cities", which_langs: "Languages you can work in",
    tabs: { all: "All", remote: "Remote", city: "In your city", liked: "Interested", fresh: "Just posted", applied: "Applied", interview: "Interviews" } as Record<Tab, string>,
    applied_me: "I applied myself", is_new: "New", news: (n: number) => (n === 1 ? "1 new job since your last visit" : `${n} new jobs since your last visit`),
    sort_fit: "Best fit", sort_date: "Newest", more: (n: number) => `Show ${n} more`,
    like: "Interested", dislike: "Not for me", liked: "You're interested", undo: "Undo",
    days: (n: number) => (n <= 0 ? "today" : n === 1 ? "1 day ago" : `${n} days ago`),
    saved_ok: "Search updated. Our AI is reviewing the new jobs.",
    unsub: "Done: we won't email you any more. Your dashboard keeps working.",
    up_t: "Let our AI read your CV", up_s: "Upload your CV (PDF or Word) or your LinkedIn profile PDF (on LinkedIn: More → Save to PDF). Our AI reads it in a minute and sharpens your matches.",
    up_btn: "Upload CV or LinkedIn PDF", up_ok: "Got it! Our AI is reading it.", up_err: "We couldn't read that file. Try a PDF.",
    fresh: "Just posted · apply early", old: "Posted a while ago · may be closed",
    got_call: "They called me 🎉", got_offer: "I got an offer 🏆", got_no: "They said no",
    tools: "AI assistant", hide_tools: "Hide assistant",
    letter: "Letter we sent", sent_on: "Sent on",
    view_list: "List", view_board: "By stage",
    col: { found: "Found", applied: "Applied", interview: "Interviews", offer: "Offers" } as Record<string, string>,
    sleep_t: "While you were away", sleep_found: (n: number) => `${n} new jobs found`, sleep_applied: (n: number) => `${n} applications sent`,
    g_t: "Your Pro guarantee this month", g_s: (i: number, a: number) => `${i} ${i === 1 ? "interview" : "interviews"} · ${a} applications sent`, g_ok: "Guarantee met this month ✓",
    g_note: "If you end the month with 0 interviews, email hello@jobersity.com and we refund that month. Mark every interview you get here so we count it.",
    consent_t: "Shall we apply for you?", consent_s: "Turn this on and our AI will prepare applications to your best-matching jobs (75%+); our team sends them and you'll see each one here.",
    consent_on: "Yes, apply for me", consent_off_t: "You've paused applications", consent_off_s: "We're not applying for you right now. Turn it back on anytime.",
    pause: "Pause applications", consent_active: "We apply for you to your best-matching jobs.",
    ref_t: "Invite 3 friends and get 1 month of Pro free", ref_s: (n: number) => `${n} of 3 friends have joined with your link.`, ref_copy: "Copy my link", ref_copied: "Copied!",
    ref_msg: "Check this out: upload your CV and an agent finds you interviews while you sleep 👉",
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

function maskEmail(e?: string) {
  if (!e || !e.includes("@")) return "";
  const [u, d] = e.split("@");
  return `${u.slice(0, 2)}•••@${d}`;
}

function splitCities(s: string) {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

// Descarga un .ics para meter la entrevista en el calendario (Google, Outlook, Apple)
function downloadIcs(m: M, when: string, lang: Lang) {
  const start = new Date(when);
  if (isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 60 * 60000);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (x: string) => x.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const title = lang === "es" ? `Entrevista: ${m.title} · ${m.company}` : `Interview: ${m.title} · ${m.company}`;
  const desc = (lang === "es" ? "Prepárala con tu asistente en " : "Prep it with your assistant at ") + window.location.href + "\n" + m.url;
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jobersity//ES", "BEGIN:VEVENT", `UID:jb-${m.id}-${Date.now()}@jobersity.com`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(desc)}`, "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "entrevista-jobersity.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// Notas privadas por oferta: se guardan solo en este navegador
const NOTES_KEY = "jb_notes";
function loadNotes(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || "{}");
  } catch {
    return {};
  }
}
function saveNotes(n: Record<string, string>) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(n));
  } catch {
    /* nada */
  }
}

function download(name: string, type: string, content: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function gcalLink(m: M, when: string, lang: Lang) {
  const start = new Date(when);
  if (isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 60 * 60000);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const title = lang === "es" ? `Entrevista: ${m.title} · ${m.company}` : `Interview: ${m.title} · ${m.company}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(start)}/${f(end)}&details=${encodeURIComponent(m.url)}`;
}

function salaryNum(s?: string | null): number {
  const n = ((s || "").replace(/\./g, "").match(/\d{4,7}/g) || []).map(Number);
  return n.length ? Math.max(...n) : 0;
}

const ageDays = (m: M) => (m.posted_at ? Math.floor((Date.now() - new Date(m.posted_at).getTime()) / 86400000) : null);

export default function Panel() {
  const { id } = useParams();
  const [browserLang] = useState<Lang>(() => detectLang(detectCountry()));
  const [data, setData] = useState<P | undefined>(undefined);
  const leadLang = data?.lead?.lang?.slice(0, 2);
  const lang: Lang = leadLang === "en" || leadLang === "es" ? leadLang : browserLang;
  const t = TX[lang];
  const [tab, setTab] = useState<Tab>("all");
  const [sort, setSort] = useState<Sort>("fit");
  const [view, setView] = useState<View>(() => {
    try {
      return localStorage.getItem("jb_panel_view") === "board" ? "board" : "list";
    } catch {
      return "list";
    }
  });
  const [limit, setLimit] = useState(PAGE);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const [openTools, setOpenTools] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [when, setWhen] = useState<Record<number, string>>({});
  const [delOpen, setDelOpen] = useState(false);
  const [delEmail, setDelEmail] = useState("");
  const [delErr, setDelErr] = useState("");
  const tracked = useRef(false);
  const [q, setQ] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>(loadNotes);
  const [why, setWhy] = useState<M | null>(null);
  const [claim, setClaim] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const load = useCallback(() => {
    if (!id) return setData(null);
    rpc<P>("jb_panel", { p_id: id }).then(setData).catch(() => setData((d) => (d === undefined ? null : d)));
  }, [id]);

  useEffect(() => {
    noindex();
  }, []);

  useEffect(() => {
    if (!id || tracked.current) return;
    tracked.current = true;
    track("view_panel", undefined, id);
  }, [id]);

  useEffect(() => {
    try {
      localStorage.setItem("jb_panel_view", view);
    } catch {
      /* nada */
    }
  }, [view]);

  useEffect(() => {
    if (!id || !/[?&]unsub=1/.test(window.location.search)) return;
    rpc("jb_panel_unsub", { p_id: id }).then(() => setNote(t.unsub)).catch(() => null);
  }, [id, t.unsub]);

  useEffect(() => {
    document.title = `${t.title} · Jobersity`;
    document.documentElement.lang = lang;
    load();
    // refresco: cada 20 s los primeros 5 minutos, luego cada minuto, y nada con la pestaña oculta
    const t0 = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (document.visibilityState === "visible") load();
      timer = setTimeout(tick, Date.now() - t0 < 5 * 60000 ? 20000 : 60000);
    };
    timer = setTimeout(tick, 20000);
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [lang, t.title, load]);

  useEffect(() => {
    if (id && data?.lead) rememberPanel(id, data.lead.email);
  }, [id, data?.lead]);

  const lead = data?.lead;
  const myCities = useMemo(() => splitCities(lead?.cities || "").map((c) => c.toLowerCase()), [lead?.cities]);

  const filterTab = useCallback(
    (ms: M[], k: Tab) => {
      if (k === "remote") return ms.filter((m) => m.remote);
      if (k === "city") return ms.filter((m) => myCities.some((c) => (m.location || "").toLowerCase().includes(c)));
      if (k === "liked") return ms.filter((m) => m.feedback === "like");
      if (k === "fresh") return ms.filter((m) => m.status === "found" && (ageDays(m) ?? 99) <= 3);
      if (k === "applied") return ms.filter((m) => m.status === "applied");
      if (k === "interview") return ms.filter((m) => m.status === "interview" || m.status === "offer");
      return ms;
    },
    [myCities],
  );

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = filterTab(data?.matches || [], tab).filter((m) => !needle || `${m.title} ${m.company} ${m.location}`.toLowerCase().includes(needle));
    const ts = (m: M) => (m.posted_at ? new Date(m.posted_at).getTime() : 0);
    return [...out].sort((a, b) => (sort === "date" ? ts(b) - ts(a) : sort === "salary" ? salaryNum(b.salary) - salaryNum(a.salary) || b.score - a.score : b.score - a.score || ts(b) - ts(a)));
  }, [data?.matches, tab, sort, filterTab, q]);

  useEffect(() => setLimit(PAGE), [tab, sort]);

  async function feedback(m: M, v: "like" | "dislike" | "clear" | "applied" | "interview" | "offer" | "rejected") {
    if (!id || !data) return;
    const st = v === "applied" || v === "interview" || v === "offer" || v === "rejected" ? v : null;
    setData({
      ...data,
      matches:
        v === "dislike"
          ? data.matches.filter((x) => x.id !== m.id)
          : data.matches.map((x) => (x.id === m.id ? (st ? { ...x, status: st, feedback: st === "rejected" ? x.feedback : "like" } : { ...x, feedback: v === "clear" ? null : v }) : x)),
      stats: {
        ...data.stats,
        applied: v === "applied" ? data.stats.applied + 1 : data.stats.applied,
        interviews: v === "interview" ? data.stats.interviews + 1 : data.stats.interviews,
        month_interviews: v === "interview" ? (data.stats.month_interviews || 0) + 1 : data.stats.month_interviews,
      },
    });
    if (v === "interview" || v === "offer") track(v === "interview" ? "got_interview" : "got_offer", { match: m.id }, id);
    if (v === "dislike") setWhy(m);
    await rpc("jb_panel_feedback", { p_id: id, p_match: m.id, p_v: v }).catch(() => null);
  }

  async function setConsent(on: boolean) {
    if (!id || !data) return;
    setData({ ...data, lead: { ...data.lead, apply_consent: on || data.lead.apply_consent, apply_paused: !on } });
    track(on ? "consent_on" : "consent_off", undefined, id);
    await rpc("jb_panel_consent", { p_id: id, p_on: on }).catch(() => null);
  }

  if (data === undefined)
    return (
      <div className="min-h-screen bg-[#FAFAFA] p-4" aria-busy="true" aria-label={lang === "es" ? "Cargando tu panel" : "Loading your dashboard"}>
        <div className="mx-auto max-w-5xl space-y-4 py-8">
          <div className="h-9 w-1/2 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-24 animate-pulse rounded-2xl bg-gray-200" />
          {[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-200" />)}
        </div>
      </div>
    );
  if (data === null || !lead)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
        <p className="text-lg font-bold">{t.notfound}</p>
        <p className="max-w-sm text-sm" style={{ color: MUTED }}>{lang === "es" ? "Puede que el enlace esté incompleto o que la cuenta se haya borrado. Recupéralo con tu email:" : "The link may be incomplete or the account deleted. Get it back with your email:"}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link to={lang === "es" ? "/acceso" : "/login"} className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{lang === "es" ? "Recuperar mi panel" : "Get my dashboard back"}</Link>
          <Link to="/" className="rounded-xl border px-5 py-3 font-bold" style={{ borderColor: LINE }}>{t.home}</Link>
        </div>
      </div>
    );

  const { stats, matches } = data;
  const where = lead.work_mode === "remote" || (lead.work_mode === "both" && !lead.cities) ? t.remote : lead.work_mode === "both" ? `${t.both} ${lead.cities}` : lead.cities;
  const langsTxt = (lead.languages || []).map((l) => LNAME[l] || l.toUpperCase()).join(", ");
  const tabsAll: Tab[] = ["all", "fresh", "remote", "city", "liked", "applied", "interview"];
  const counts = Object.fromEntries(tabsAll.map((k) => [k, filterTab(matches, k).length])) as Record<Tab, number>;
  const newCount = matches.filter((m) => m.is_new).length;
  const refUrl = `https://jobersity.com/?ref=${lead.ref || ""}`;
  const sinceF = stats.since_found || 0;
  const sinceA = stats.since_applied || 0;
  const consentOn = Boolean(lead.apply_consent) && !lead.apply_paused;

  const scoreStyle = (n: number) => (n >= 90 ? { background: "#DCFCE7", color: "#166534" } : n >= 80 ? { background: "#FEF3C7", color: "#92400E" } : { background: "#F3F4F6", color: "#374151" });
  const appLine = (m: M) => {
    const es = lang === "es";
    if (m.status === "interview") return { txt: es ? "🎉 Entrevista" : "🎉 Interview", bg: "#DCFCE7", fg: "#166534" };
    if (m.status === "offer") return { txt: es ? "🏆 Oferta" : "🏆 Offer", bg: "#FEF9C3", fg: "#854D0E" };
    if (m.status === "rejected") return { txt: es ? "Descartada" : "Closed", bg: "#F3F4F6", fg: MUTED };
    if (m.status === "applied") return { txt: (es ? "📨 Enviada" : "📨 Sent") + (m.app?.applied_at ? ` · ${new Date(m.app.applied_at).toLocaleDateString(es ? "es-ES" : "en-GB", { day: "numeric", month: "short" })}` : ""), bg: "#EEF2FF", fg: "#3730A3" };
    if (m.app?.status === "ready") return { txt: es ? "✍️ Carta lista · en cola de envío" : "✍️ Letter ready · in send queue", bg: "#FFF7ED", fg: "#9A3412" };
    if (m.app?.status === "queued") return { txt: es ? "⏳ La IA está escribiendo tu carta" : "⏳ AI is writing your letter", bg: "#F3F4F6", fg: "#374151" };
    return null;
  };

  const card = (m: M, compact = false) => {
    const days = ageDays(m);
    const liked = m.feedback === "like";
    const fresh = m.status === "found" && days !== null && days <= 3;
    const st = appLine(m);
    const meta = [m.remote ? `🌍 ${t.remote}` : "", m.salary ? `💶 ${m.salary}` : "", days !== null && days < 400 ? `🕒 ${t.days(days)}` : ""].filter(Boolean);
    return (
      <div key={m.id} className={`group rounded-2xl border bg-white transition hover:shadow-md ${compact ? "p-3" : "p-4 md:p-5"}`} style={{ borderColor: m.status === "interview" || m.status === "offer" ? "#86EFAC" : LINE }}>
        <div className="flex items-start gap-3">
          {!compact && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold" style={{ background: SOFT, color: RED_DARK }} aria-hidden>
              {(m.company || "?").trim().charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h3 className={`font-extrabold leading-snug ${compact ? "text-sm" : "text-[16px]"}`}>
                {m.is_new && <span className="mr-1.5 rounded px-1.5 py-0.5 align-middle text-[10px] font-extrabold uppercase text-white" style={{ background: RED }}>{t.is_new}</span>}
                {m.title}
              </h3>
              <span className="shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums" style={scoreStyle(m.score)} title={t.match}>{m.score}%</span>
            </div>
            <p className="mt-0.5 truncate text-sm" style={{ color: MUTED }}>{[m.company, m.location].filter(Boolean).join(" · ")}</p>
            {m.reason && !compact && <p className="mt-2 text-sm" style={{ color: "#374151" }}>{m.reason}</p>}
            {!compact && (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: MUTED }}>
                {fresh && <span className="font-bold" style={{ color: "#166534" }}>⚡ {t.fresh}</span>}
                {meta.map((x) => <span key={x}>{x}</span>)}
                {m.source === "adzuna" ? <a href="https://www.adzuna.es" target="_blank" rel="noopener noreferrer" className="underline">Jobs by Adzuna</a> : sourceInfo(m.source)?.board ? <span>{lang === "es" ? "vía" : "via"} {sourceInfo(m.source)!.name}</span> : null}
                {m.status === "found" && !m.app && (
                  <span title={lang === "es" ? "Solo preparamos candidaturas automáticas a partir del 75 % de encaje" : "We only prepare automatic applications from a 75% match"}>
                    {m.score >= 75
                      ? consentOn ? (lang === "es" ? "✓ Entra en tu cola de candidaturas" : "✓ Goes into your application queue") : (lang === "es" ? "Activa «Aplicad por mí» para que la enviemos" : "Turn on “Apply for me” and we'll send it")
                      : lang === "es" ? "Por debajo del 75 %: no la enviamos sola; márcala con ♡ si te interesa" : "Below 75%: we won't send it automatically; tap ♡ if you're interested"}
                  </span>
                )}
              </div>
            )}
            {st && <p className="mt-2 inline-flex rounded-lg px-2.5 py-1 text-xs font-bold" style={{ background: st.bg, color: st.fg }}>{st.txt}</p>}
          </div>
        </div>

        {!compact && m.app?.letter && (
          <details className="mt-3 rounded-xl px-3 py-2 text-sm" style={{ background: "#F8FAFC" }}>
            <summary className="cursor-pointer select-none text-sm font-bold" style={{ color: "#374151" }}>✉️ {m.status === "applied" ? t.letter : lang === "es" ? "Ver la carta que hemos preparado" : "See the letter we prepared"}</summary>
            <p className="mt-2 whitespace-pre-line leading-relaxed" style={{ color: "#374151" }}>{m.app.letter}</p>
          </details>
        )}

        {m.status === "interview" && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl p-3 text-sm" style={{ background: "#F0FDF4" }}>
            <span className="font-bold">📅 {lang === "es" ? "¿Cuándo es?" : "When is it?"}</span>
            <input type="datetime-local" value={when[m.id] || ""} onChange={(e) => setWhen({ ...when, [m.id]: e.target.value })} className="rounded-lg border bg-white px-2 py-1" style={{ borderColor: LINE }} aria-label="fecha" />
            <button type="button" disabled={!when[m.id]} onClick={() => { downloadIcs(m, when[m.id], lang); track("ics", undefined, id); }} className="rounded-lg px-3 py-1.5 font-bold text-white disabled:opacity-50" style={{ background: "#166534" }}>
              {lang === "es" ? "Descargar .ics (Apple, Outlook)" : "Download .ics (Apple, Outlook)"}
            </button>
            {when[m.id] && (
              <a href={gcalLink(m, when[m.id], lang)} target="_blank" rel="noopener noreferrer" onClick={() => track("gcal", undefined, id)} className="rounded-lg border bg-white px-3 py-1.5 font-bold" style={{ borderColor: "#86EFAC", color: "#166534" }}>
                Google Calendar ↗
              </a>
            )}
            <details className="w-full text-sm">
              <summary className="cursor-pointer font-bold">{lang === "es" ? "Checklist para el día de la entrevista" : "Interview-day checklist"}</summary>
              <ul className="mt-2 list-disc space-y-1 pl-5" style={{ color: "#374151" }}>
                {(lang === "es"
                  ? ["Prepárala con «Asistente IA → Preparar la entrevista» y haz el simulacro con voz.", "Ten a mano 3 logros con cifras y una pregunta para hacerles a ellos.", "Revisa el enlace de la videollamada o la dirección y sal con margen.", "Prueba cámara, micro y conexión 15 minutos antes.", "Al terminar, envía el email de agradecimiento (Asistente IA → Email de seguimiento)."]
                  : ["Prep it with “AI assistant → Prepare the interview” and do the voice mock interview.", "Have 3 achievements with numbers and one question for them ready.", "Check the video link or address and leave with time to spare.", "Test camera, mic and connection 15 minutes before.", "Afterwards, send the thank-you email (AI assistant → Follow-up email)."]
                ).map((x) => <li key={x}>{x}</li>)}
              </ul>
            </details>
          </div>
        )}
        {m.status === "offer" && !compact && consentOn && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-sm" style={{ background: "#FEF9C3" }}>
            <span className="font-bold">🏆 {lang === "es" ? "¡Enhorabuena! ¿Paramos de enviar candidaturas?" : "Congratulations! Shall we stop sending applications?"}</span>
            <button onClick={() => setConsent(false)} className="rounded-lg px-3 py-1.5 font-bold text-white" style={{ background: INK }}>{t.pause}</button>
          </div>
        )}

        {!compact && m.status !== "found" && (
          <details className="mt-3 text-sm" open={Boolean(notes[m.id])}>
            <summary className="cursor-pointer select-none font-bold" style={{ color: MUTED }}>📝 {lang === "es" ? "Mis notas" : "My notes"}</summary>
            <label className="sr-only" htmlFor={`note-${m.id}`}>{lang === "es" ? "Notas sobre esta candidatura" : "Notes on this application"}</label>
            <textarea
              id={`note-${m.id}`}
              rows={2}
              value={notes[m.id] || ""}
              onChange={(e) => {
                const n = { ...notes, [m.id]: e.target.value.slice(0, 2000) };
                setNotes(n);
                saveNotes(n);
              }}
              placeholder={lang === "es" ? "Persona de contacto, sueldo hablado, próximos pasos… (solo se guarda en este navegador)" : "Contact person, salary discussed, next steps… (saved in this browser only)"}
              className="mt-2 w-full rounded-lg border p-2 text-sm outline-none focus:border-[#E8192C]"
              style={{ borderColor: LINE }}
            />
          </details>
        )}

        <div className={`flex flex-wrap items-center gap-2 ${compact ? "mt-2" : "mt-3 border-t pt-3"}`} style={{ borderColor: LINE }}>
          <a href={m.url} target="_blank" rel="noopener noreferrer" className="rounded-lg px-3.5 py-1.5 text-sm font-bold text-white" style={{ background: INK }}>{t.see} ↗</a>
          {m.status === "found" && (
            <>
              <button onClick={() => feedback(m, liked ? "clear" : "like")} aria-pressed={liked} title={liked ? t.undo : t.like} className="rounded-lg border px-2.5 py-1.5 text-sm font-bold" style={liked ? { background: SOFT, color: RED, borderColor: SOFT } : { borderColor: LINE }}>
                {liked ? "♥" : "♡"}<span className="hidden sm:inline"> {liked ? t.liked : t.like}</span>
              </button>
              <button onClick={() => feedback(m, "dislike")} title={t.dislike} className="rounded-lg border px-2.5 py-1.5 text-sm font-semibold" style={{ borderColor: LINE, color: MUTED }}>✕<span className="hidden sm:inline"> {t.dislike}</span></button>
            </>
          )}
          {m.status === "applied" && (
            <>
              <button onClick={() => feedback(m, "interview")} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: "#DCFCE7", color: "#166534" }}>{t.got_call}</button>
              <button onClick={() => feedback(m, "rejected")} className="rounded-lg border px-3 py-1.5 text-sm font-semibold" style={{ borderColor: LINE, color: MUTED }}>{t.got_no}</button>
            </>
          )}
          {m.status === "interview" && (
            <button onClick={() => feedback(m, "offer")} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: "#FEF9C3", color: "#854D0E" }}>{t.got_offer}</button>
          )}
          {!compact && m.status !== "rejected" && (
            <button onClick={() => setOpenTools(openTools === m.id ? null : m.id)} className="ml-auto rounded-lg px-3 py-1.5 text-sm font-bold" style={openTools === m.id ? { background: INK, color: "#fff" } : { background: "#F3F4F6", color: INK }}>
              🤖 {openTools === m.id ? t.hide_tools : t.tools}
            </button>
          )}
          {!compact && m.status === "found" && !m.app && (
            <button onClick={() => feedback(m, "applied")} className="text-xs font-semibold underline" style={{ color: MUTED }}>{t.applied_me}</button>
          )}
        </div>
        {openTools === m.id && id && <AiToolsBox lead={id} match={m.id} lang={lang} />}
      </div>
    );
  };

  const cols: [string, M[]][] = [
    ["found", matches.filter((m) => m.status === "found").sort((a, b) => Number(b.feedback === "like") - Number(a.feedback === "like") || b.score - a.score)],
    ["applied", matches.filter((m) => m.status === "applied")],
    ["interview", matches.filter((m) => m.status === "interview")],
    ["offer", matches.filter((m) => m.status === "offer")],
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA]" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
      <header className="border-b bg-white" style={{ borderColor: LINE }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-[19px] font-extrabold">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill={RED} /><path d="M21.5 9.5a8 8 0 1 0 1.6 11.3A6.4 6.4 0 0 1 21.5 9.5z" fill="#fff" /></svg>
            jobersity
          </Link>
          <span className="truncate pl-3 text-sm" style={{ color: MUTED }}>{maskEmail(lead.email)}</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm" style={{ color: RED }}>
          <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} /> {t.hello}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{lead.name ? `${t.title} · ${lead.name.split(" ")[0]}` : t.title}</h1>
        <p className="mt-2" style={{ color: MUTED }}>{t.sub}</p>

        {(sinceF > 0 || sinceA > 0) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl p-4 text-white" style={{ background: INK }}>
            <span className="text-sm font-extrabold uppercase tracking-wide opacity-80">🌙 {t.sleep_t}</span>
            {sinceF > 0 && <span className="font-bold">{t.sleep_found(sinceF)}</span>}
            {sinceA > 0 && <span className="font-bold">{t.sleep_applied(sinceA)}</span>}
          </div>
        )}

        {(() => {
          const prepared = matches.filter((m) => m.app?.status === "ready").length;
          const steps: [string, number, string][] = [
            [t.found, stats.found, INK],
            [lang === "es" ? "Cartas listas" : "Letters ready", prepared, "#9A3412"],
            [t.applied, stats.applied, "#3730A3"],
            [t.interviews, stats.interviews, "#166534"],
          ];
          return (
            <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border bg-white md:grid-cols-4" style={{ borderColor: LINE }}>
              {steps.map(([k, v, c], i) => (
                <div key={k} className={`relative p-4 ${i ? "border-l" : ""} ${i === 2 ? "border-t md:border-t-0" : ""} ${i === 3 ? "border-t md:border-t-0" : ""}`} style={{ borderColor: LINE }}>
                  <div className="text-3xl font-extrabold tabular-nums" style={{ color: c }}>{v}</div>
                  <div className="mt-1 text-[11px] font-bold uppercase tracking-wide" style={{ color: MUTED }}>{k}</div>
                  {i < 3 && <span className="absolute right-2 top-1/2 hidden -translate-y-1/2 text-lg md:block" style={{ color: LINE }}>›</span>}
                </div>
              ))}
            </div>
          );
        })()}

        {(() => {
          // Primeros pasos: qué le falta al perfil para que el agente rinda (se oculta al completarlo)
          const es = lang === "es";
          const items: [boolean, string][] = [
            [Boolean(lead.cv_filename || lead.linkedin_url), es ? "Sube tu CV o tu LinkedIn" : "Upload your CV or LinkedIn"],
            [Boolean(lead.target_role || lead.ai?.roles?.length), es ? "Di qué puesto buscas" : "Say which role you want"],
            [consentOn, es ? "Activa las candidaturas (o déjalas en pausa si prefieres aplicar tú)" : "Turn on applications (or keep them paused to apply yourself)"],
            [Boolean(lead.whatsapp), es ? "Añade WhatsApp para enterarte antes de las entrevistas (opcional)" : "Add WhatsApp to hear about interviews sooner (optional)"],
            [(stats.interviews || 0) > 0, es ? "Marca tu primera entrevista cuando llegue" : "Mark your first interview when it comes"],
          ];
          const done = items.filter(([ok]) => ok).length;
          if (done === items.length) return null;
          return (
            <div className="mt-4 rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
              <div className="flex items-center justify-between gap-2">
                <p className="font-extrabold">{es ? "Primeros pasos" : "Getting started"}</p>
                <span className="text-sm font-bold tabular-nums" style={{ color: MUTED }}>{done}/{items.length}</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {items.map(([ok, label]) => (
                  <li key={label} className="flex items-start gap-2" style={{ color: ok ? MUTED : INK }}>
                    <span aria-hidden className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: ok ? "#16A34A" : LINE }}>{ok ? "✓" : ""}</span>
                    <span style={ok ? { textDecoration: "line-through" } : undefined}>{label}</span>
                    <span className="sr-only">{ok ? (es ? "hecho" : "done") : es ? "pendiente" : "to do"}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })()}

        {lead.paid && (
          <div className="mt-4 rounded-2xl border bg-white p-4" style={{ borderColor: (stats.month_interviews || 0) > 0 ? "#86EFAC" : LINE }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold">🛡️ {t.g_t}</p>
              <p className="text-sm font-bold" style={{ color: (stats.month_interviews || 0) > 0 ? "#166534" : MUTED }}>
                {(stats.month_interviews || 0) > 0 ? t.g_ok : t.g_s(stats.month_interviews || 0, stats.month_applied || 0)}
              </p>
            </div>
            <p className="mt-1 text-xs" style={{ color: MUTED }}>
              {lang === "es"
                ? "Marca aquí cada entrevista que te salga para que la contemos. Si cierras el mes con 0 entrevistas, reclámala en los 15 días siguientes."
                : "Mark every interview you get here so we count it. If you end the month with 0 interviews, claim it within the next 15 days."}
            </p>
            {(stats.month_interviews || 0) === 0 && (
              <div className="mt-3">
                {!claim ? (
                  <button onClick={() => { setClaim(true); track("guarantee_claim_open", undefined, id); }} className="rounded-lg border px-3 py-1.5 text-sm font-bold" style={{ borderColor: INK }}>
                    🛡️ {lang === "es" ? "Reclamar garantía" : "Claim guarantee"}
                  </button>
                ) : (
                  <div className="rounded-xl p-3 text-sm" style={{ background: "#F8FAFC" }}>
                    <p className="font-bold">{lang === "es" ? "Envíanos este mensaje desde tu email y te devolvemos el mes en máx. 10 días laborables:" : "Send us this message from your email and we refund the month within 10 working days:"}</p>
                    <p className="mt-2 select-all rounded-lg border bg-white p-2 font-mono text-xs" style={{ borderColor: LINE }}>
                      {lang === "es" ? `Garantía Pro · panel ${id} · ${new Date().toLocaleDateString("es-ES", { month: "long", year: "numeric" })} · ${stats.month_applied || 0} candidaturas, 0 entrevistas` : `Pro guarantee · dashboard ${id} · ${new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })} · ${stats.month_applied || 0} applications, 0 interviews`}
                    </p>
                    <p className="mt-2">{lang === "es" ? "Para: " : "To: "}<CopyText text={CONFIG.contactEmail} lang={lang} /></p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {!lead.paid && (
          <div className="mt-4 rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-bold">{lang === "es" ? "Plan gratis este mes" : "Free plan this month"}</span>
              <span className="font-bold tabular-nums">{Math.min(stats.month_applied || 0, CONFIG.freeAppsPerMonth)} / {CONFIG.freeAppsPerMonth} {lang === "es" ? "candidaturas" : "applications"}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: LINE }} role="progressbar" aria-valuemin={0} aria-valuemax={CONFIG.freeAppsPerMonth} aria-valuenow={Math.min(stats.month_applied || 0, CONFIG.freeAppsPerMonth)}>
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, ((stats.month_applied || 0) / CONFIG.freeAppsPerMonth) * 100)}%`, background: (stats.month_applied || 0) >= CONFIG.freeAppsPerMonth ? RED : INK }} />
            </div>
            {(stats.month_applied || 0) >= CONFIG.freeAppsPerMonth - 2 && (stats.month_applied || 0) < CONFIG.freeAppsPerMonth && (
              <p className="mt-2 text-sm font-semibold" style={{ color: INK }}>
                {lang === "es" ? `Te quedan ${CONFIG.freeAppsPerMonth - (stats.month_applied || 0)} candidaturas gratis este mes. Con Pro no hay límite mensual.` : `You have ${CONFIG.freeAppsPerMonth - (stats.month_applied || 0)} free applications left this month. Pro has no monthly cap.`}
              </p>
            )}
            {(stats.month_applied || 0) >= CONFIG.freeAppsPerMonth && (
              <p className="mt-2 text-sm" style={{ color: MUTED }}>
                {lang === "es"
                  ? `Has usado tus ${CONFIG.freeAppsPerMonth} candidaturas gratis de este mes. ${matches.filter((m) => m.status === "found" && m.score >= 75).length} ofertas con buen encaje esperan: con Pro las enviamos todas.`
                  : `You've used your ${CONFIG.freeAppsPerMonth} free applications this month. ${matches.filter((m) => m.status === "found" && m.score >= 75).length} well-matched jobs are waiting: with Pro we send them all.`}
              </p>
            )}
          </div>
        )}

        {consentOn ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: LINE }}>
            <span className="font-semibold">✅ {t.consent_active}{stats.queued ? ` · ${stats.queued} ${lang === "es" ? "en preparación" : "being prepared"}` : ""}</span>
            <button onClick={() => setConsent(false)} className="text-xs font-bold underline" style={{ color: MUTED }}>{t.pause}</button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-start gap-3 rounded-2xl border-2 bg-white p-4 md:flex-row md:items-center md:justify-between" style={{ borderColor: RED }}>
            <div>
              <p className="font-extrabold">{lead.apply_paused && lead.apply_consent ? t.consent_off_t : t.consent_t}</p>
              <p className="mt-1 text-sm" style={{ color: MUTED }}>{lead.apply_paused && lead.apply_consent ? t.consent_off_s : t.consent_s}</p>
            </div>
            <button onClick={() => setConsent(true)} className="whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold text-white" style={{ background: RED }}>{t.consent_on}</button>
          </div>
        )}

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
          <details className="mt-4 rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
            <summary className="cursor-pointer select-none text-xs font-bold uppercase tracking-wide" style={{ color: RED }}>🤖 {t.ai_t}{lead.ai?.headline ? <span className="ml-2 normal-case tracking-normal" style={{ color: INK }}>· {lead.ai.headline}</span> : null}</summary>
            {lead.ai ? (
              <>
                {lead.ai.summary && <p className="mt-1 text-sm leading-relaxed" style={{ color: MUTED }}>{lead.ai.summary}</p>}
                {!!lead.ai.roles?.length && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {lead.ai.roles.map((r) => (
                      <span key={r} className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: SOFT, color: RED_DARK }}>{r}</span>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="mt-1 flex items-center gap-2 text-sm" style={{ color: MUTED }}>
                <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} /> {t.ai_wait}
              </p>
            )}
          </details>
        )}

        {id && <ProfileScore lead={id} lang={lang} hasCv={Boolean(lead.ai)} />}
        {!lead.cv_filename && !lead.ai_pending && id && <UploadCv id={id} lang={lang} onDone={load} />}

        {newCount > 0 && (
          <p className="mt-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold" style={{ background: SOFT, color: RED_DARK }}>✨ {t.news(newCount)}</p>
        )}

        {matches.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex overflow-hidden rounded-lg border text-sm font-bold" style={{ borderColor: LINE }} role="group">
              {(["list", "board"] as View[]).map((v) => (
                <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className="px-3 py-1.5" style={view === v ? { background: INK, color: "#fff" } : { background: "#fff", color: MUTED }}>
                  {v === "list" ? `☰ ${t.view_list}` : `▥ ${t.view_board}`}
                </button>
              ))}
            </div>
            {view === "list" && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor="panel-q">{lang === "es" ? "Buscar en tus ofertas" : "Search your jobs"}</label>
                <input id="panel-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={lang === "es" ? "Buscar empresa, puesto…" : "Search company, role…"} className="w-44 rounded-lg border bg-white px-3 py-1.5 text-sm" style={{ borderColor: LINE }} />
                <label className="sr-only" htmlFor="panel-sort">{lang === "es" ? "Ordenar" : "Sort"}</label>
                <select id="panel-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border bg-white px-2 py-1.5 text-sm font-semibold" style={{ borderColor: LINE }}>
                  <option value="fit">{t.sort_fit}</option>
                  <option value="date">{t.sort_date}</option>
                  <option value="salary">{lang === "es" ? "Mayor sueldo" : "Highest pay"}</option>
                </select>
              </div>
            )}
          </div>
        )}
        {why && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border bg-white p-3 text-sm" style={{ borderColor: LINE }} role="status">
            <span className="font-bold">{lang === "es" ? `Quitada «${why.title.slice(0, 40)}». ¿Por qué no te encaja?` : `Removed “${why.title.slice(0, 40)}”. Why doesn't it fit?`}</span>
            {(lang === "es" ? [["salary", "Sueldo"], ["location", "Ubicación"], ["role", "No es mi puesto"], ["seniority", "Nivel"], ["company", "Empresa"]] : [["salary", "Pay"], ["location", "Location"], ["role", "Not my role"], ["seniority", "Level"], ["company", "Company"]]).map(([k, l]) => (
              <button key={k} onClick={() => { track("dislike_reason", { reason: k, match: why.id }, id); setWhy(null); }} className="rounded-full border px-3 py-1 font-semibold" style={{ borderColor: LINE }}>{l}</button>
            ))}
            <button onClick={() => setWhy(null)} className="ml-auto text-xs underline" style={{ color: MUTED }} aria-label={lang === "es" ? "Cerrar" : "Close"}>✕</button>
          </div>
        )}

        {view === "board" && matches.length > 0 ? (
          <div className="mt-3 flex gap-3 overflow-x-auto pb-3">
            {cols.map(([k, list]) => (
              <section key={k} className="w-[290px] shrink-0 rounded-2xl p-2.5" style={{ background: "#F1F2F4" }}>
                <h2 className="mb-2 flex items-center justify-between px-1 text-sm font-extrabold">
                  {t.col[k]} <span className="rounded-full bg-white px-2 py-0.5 text-xs tabular-nums" style={{ color: MUTED }}>{list.length}</span>
                </h2>
                <div className="space-y-2">
                  {list.slice(0, k === "found" ? 25 : 100).map((m) => card(m, true))}
                  {!list.length && <p className="px-1 py-4 text-center text-xs" style={{ color: MUTED }}>—</p>}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <>
            {matches.length > 0 && (
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="tablist">
                {tabsAll.filter((k) => (k !== "city" || myCities.length > 0) && (k === "all" || k === "remote" || k === "city" || counts[k] > 0)).map((k) => (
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
              {shown.slice(0, limit).map((m) => card(m))}
            </div>
            {shown.length > limit && (
              <button onClick={() => setLimit(limit + PAGE)} className="mt-4 w-full rounded-xl border bg-white py-3 font-bold" style={{ borderColor: LINE }}>
                {t.more(Math.min(PAGE, shown.length - limit))}
              </button>
            )}
          </>
        )}


        {!lead.paid ? (
          <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl p-5 text-white md:flex-row md:items-center" style={{ background: RED }}>
            <div>
              <p className="text-lg font-extrabold">{t.pro_t}</p>
              <p className="mt-1 text-sm opacity-90">{t.pro_s}</p>
            </div>
            <div className="flex flex-col items-stretch gap-1.5">
              <a
                href={proCheckoutUrl(id!, lead.email, lang)}
                onClick={() => { track("pro_click", { from: "panel" }, id); rpc("jb_save_lead", { p_id: id, p: { pro_clicked: true, plan: "pro_interest" } }).catch(() => null); }}
                className="whitespace-nowrap rounded-xl bg-white px-5 py-3 text-center font-bold"
                style={{ color: RED }}
              >
                {t.pro_btn}
              </a>
              <span className="text-center text-xs opacity-90">{billingNote(lang)}</span>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="inline-flex rounded-full px-3 py-1 text-sm font-bold" style={{ background: "#DCFCE7", color: "#166534" }}>✓ {t.pro_on}</p>
            {CONFIG.stripePortalUrl && <a href={CONFIG.stripePortalUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-bold underline" style={{ color: MUTED }}>{lang === "es" ? "Gestionar o cancelar mi suscripción" : "Manage or cancel my subscription"}</a>}
          </div>
        )}

        {lead.ref && (
          <div className="mt-6 rounded-2xl border bg-white p-5" style={{ borderColor: LINE }}>
            <p className="font-extrabold">🎁 {t.ref_t}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: LINE }}>
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, ((lead.referrals || 0) / 3) * 100)}%`, background: RED }} />
            </div>
            <p className="mt-2 text-sm" style={{ color: MUTED }}>{t.ref_s(Math.min(lead.referrals || 0, 3))}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg border px-3 py-2 text-sm" style={{ borderColor: LINE }}>{refUrl}</code>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(refUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  } catch {
                    /* nada */
                  }
                  track("ref_copy", undefined, id);
                }}
                className="rounded-lg px-3 py-2 text-sm font-bold text-white"
                style={{ background: INK }}
              >
                {copied ? t.ref_copied : t.ref_copy}
              </button>
              <a className="rounded-lg px-3 py-2 text-sm font-bold text-white" style={{ background: "#1FAF55" }} href={`https://wa.me/?text=${encodeURIComponent(`${t.ref_msg} ${refUrl}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs" style={{ color: MUTED }}>
          <span>{lang === "es" ? "Este navegador recuerda tu panel. Para abrirlo en otro, usa «Acceder» con tu email o" : "This browser remembers your dashboard. To open it elsewhere, use “Log in” with your email or"}</span>
          <button
            className="font-bold underline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
                setLinkCopied(true);
                setTimeout(() => setLinkCopied(false), 1500);
              } catch {
                /* nada */
              }
            }}
          >
            {linkCopied ? (lang === "es" ? "¡Copiado!" : "Copied!") : lang === "es" ? "copia el enlace privado" : "copy the private link"}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs" style={{ color: MUTED }}>
          <button
            className="underline"
            onClick={() => {
              const esc = (x: unknown) => `"${String(x ?? "").replace(/"/g, '""')}"`;
              const rows = [["title", "company", "location", "status", "match", "posted", "applied", "url", "notes"].join(",")].concat(
                matches.filter((m) => m.status !== "found" || m.feedback === "like").map((m) => [m.title, m.company, m.location, m.status, m.score, m.posted_at?.slice(0, 10), m.app?.applied_at?.slice(0, 10), m.url, notes[m.id]].map(esc).join(",")),
              );
              download("jobersity-candidaturas.csv", "text/csv;charset=utf-8", "\ufeff" + rows.join("\n"));
              track("export_csv", undefined, id);
            }}
          >
            {lang === "es" ? "Exportar candidaturas (CSV)" : "Export applications (CSV)"}
          </button>
          <button
            className="underline"
            onClick={() => {
              download("jobersity-mis-datos.json", "application/json", JSON.stringify({ exported_at: new Date().toISOString(), lead, stats, matches, notes }, null, 2));
              track("export_data", undefined, id);
            }}
          >
            {lang === "es" ? "Descargar mis datos" : "Download my data"}
          </button>
          <Link to={lang === "es" ? "/ayuda" : "/help"} className="underline">{lang === "es" ? "Ayuda" : "Help"}</Link>
        </div>
        <div className="mt-3 text-center text-xs" style={{ color: MUTED }}>
          {!delOpen ? (
            <button onClick={() => setDelOpen(true)} className="underline">{lang === "es" ? "Borrar mi cuenta y todos mis datos" : "Delete my account and all my data"}</button>
          ) : (
            <div className="mx-auto mt-2 max-w-md rounded-xl border bg-white p-4 text-left" style={{ borderColor: RED }}>
              <p className="text-sm font-bold" style={{ color: INK }}>{lang === "es" ? "Esto borra tu CV, tus ofertas, tus candidaturas y tu panel. No se puede deshacer." : "This deletes your CV, jobs, applications and dashboard. It can't be undone."}</p>
              <p className="mt-1 text-xs" style={{ color: MUTED }}>{lang === "es" ? "Si solo quieres dejar de recibir candidaturas, usa «Pausar candidaturas». Antes de borrar puedes «Descargar mis datos»." : "If you only want to stop applications, use “Pause applications”. Before deleting you can “Download my data”."}</p>
              {lead.email && (
                <input value={delEmail} onChange={(e) => setDelEmail(e.target.value)} placeholder={lang === "es" ? "Escribe tu email para confirmar" : "Type your email to confirm"} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" style={{ borderColor: LINE }} aria-label="email" />
              )}
              {delErr && <p className="mt-2 text-sm font-semibold" style={{ color: RED }}>{delErr}</p>}
              <div className="mt-3 flex gap-2">
                <button
                  onClick={async () => {
                    setDelErr("");
                    const ok = await rpc<boolean>("jb_panel_delete", { p_id: id, p_email: delEmail }).catch(() => false);
                    if (ok) {
                      try {
                        localStorage.removeItem("jb_lead_id");
                        localStorage.removeItem("jb_flow_v2");
                        localStorage.removeItem("jb_flow_v3");
                        localStorage.removeItem(NOTES_KEY);
                      } catch {
                        /* nada */
                      }
                      forgetPanels();
                      window.location.replace("/");
                    } else setDelErr(lang === "es" ? "El email no coincide con el de esta cuenta." : "That email doesn't match this account.");
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-bold text-white"
                  style={{ background: RED }}
                >
                  {lang === "es" ? "Borrar todo" : "Delete everything"}
                </button>
                <button onClick={() => setDelOpen(false)} className="rounded-lg border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE, color: INK }}>{lang === "es" ? "Cancelar" : "Cancel"}</button>
              </div>
            </div>
          )}
        </div>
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
    const bad = cvProblem(f, lang);
    if (bad) return setMsg(bad);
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
        <input type="file" accept={CV_ACCEPT} className="hidden" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {msg && <p className="mt-2 text-sm font-semibold" role="status">{msg}</p>}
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
      <label className="text-sm font-bold" htmlFor="es-role">{t.role}</label>
      <input id="es-role" className="mt-1.5 w-full rounded-xl border px-4 py-3 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} value={role} onChange={(e) => setRole(e.target.value)} />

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

      {err && <p className="mt-3 text-sm font-semibold" style={{ color: RED }} role="alert">{err}</p>}
      <div className="mt-5 flex flex-col gap-2 md:flex-row">
        <button disabled={busy} onClick={save} className="rounded-xl px-5 py-3 font-bold text-white disabled:opacity-60" style={{ background: RED }}>
          {busy ? t.saving : t.saveb}
        </button>
        <button disabled={busy} onClick={onCancel} className="rounded-xl border px-5 py-3 font-bold" style={{ borderColor: LINE }}>{t.cancel}</button>
      </div>
    </div>
  );
}
