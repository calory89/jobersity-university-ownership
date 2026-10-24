import { useState } from "react";
import { Link } from "react-router-dom";
import { searchJobs, PubJob, track, slugify, sourceInfo } from "@/lib/jb";
import { rankJobs, remoteScope } from "@/lib/clean";
import { savedIds, seenIds, toggleSaved } from "@/lib/saved";
import type { Lang } from "@/lib/i18n";

const RED = "#E8192C";
const RED_DARK = "#B9101F";
const INK = "#111827";
const MUTED = "#5B6472";
const LINE = "#E5E7EB";
const SOFT = "#FFF4F4";

const POPULAR: Record<Lang, string[]> = {
  es: ["Marketing", "Ventas", "Desarrollador", "Atención al cliente", "Camarero", "Diseñador", "Administrativo", "Data"],
  en: ["Marketing", "Sales", "Software engineer", "Customer support", "Designer", "Product manager", "Data analyst", "Recruiter"],
};

export function ago(iso: string | null, lang: Lang): string {
  if (!iso) return "";
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (lang === "es") return d <= 0 ? "hoy" : d === 1 ? "hace 1 día" : `hace ${d} días`;
  return d <= 0 ? "today" : d === 1 ? "1 day ago" : `${d} days ago`;
}

// Inicial de la empresa con un color estable (no hay logos fiables para todas)
const MARK_COLORS = ["#1D4ED8", "#047857", "#7C3AED", "#B45309", "#BE185D", "#0E7490", "#4D7C0F", "#9F1239"];
export function CompanyMark({ name }: { name: string }) {
  const n = (name || "?").replace(/[^A-Za-zÀ-ÿ0-9 ]/g, "").trim();
  const letters = n.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  let h = 0;
  for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span aria-hidden className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[13px] font-extrabold text-white" style={{ background: MARK_COLORS[h % MARK_COLORS.length] }}>
      {letters}
    </span>
  );
}

export function JobRow({ j, lang }: { j: PubJob; lang: Lang }) {
  const es = lang === "es";
  const [saved, setSaved] = useState(() => savedIds().has(j.id));
  const [seen] = useState(() => seenIds().has(j.id));
  const scope = remoteScope(j.location, j.remote);
  const fresh = j.posted_at && Date.now() - new Date(j.posted_at).getTime() < 2 * 86400000;
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 items-start gap-3">
          <CompanyMark name={j.company} />
          <b className="min-w-0 text-[15px] leading-snug" style={seen ? { color: "#4B5563" } : undefined}>{j.title}</b>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {fresh && <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: SOFT, color: RED_DARK }}>{es ? "Nueva" : "New"}</span>}
          {seen && <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: "#F3F4F6", color: MUTED }}>{es ? "Vista" : "Seen"}</span>}
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? (es ? "Quitar de guardadas" : "Remove from saved") : es ? "Guardar oferta" : "Save job"}
            title={saved ? (es ? "Guardada" : "Saved") : es ? "Guardar" : "Save"}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const on = toggleSaved(j.id);
              setSaved(on);
              track("job_save", { id: j.id, on });
            }}
            className="-m-2.5 rounded-lg p-2.5 text-xl leading-none"
            style={{ color: saved ? RED : "#6B7280" }}
          >
            {saved ? "★" : "☆"}
          </button>
        </span>
      </div>
      <p className="mt-0.5 text-sm" style={{ color: MUTED }}>
        {[j.company, j.location, scope === "world" ? (es ? "Remoto desde cualquier país" : "Remote, anywhere") : scope === "region" ? (es ? "Remoto (según país)" : "Remote (country limits)") : "", ago(j.posted_at, lang)].filter(Boolean).join(" · ")}
        {j.posted_at && Date.now() - new Date(j.posted_at).getTime() > 30 * 86400000 ? (es ? " · puede estar cerrada" : " · may be closed") : ""}
        {j.salary ? ` · 💶 ${j.salary}` : ""}
        {j.source === "adzuna" ? " · Jobs by Adzuna" : sourceInfo(j.source)?.board ? ` · ${es ? "vía" : "via"} ${sourceInfo(j.source)!.name}` : ""}
      </p>
    </>
  );
  return j.source !== "adzuna" ? (
    <Link to={`/oferta/${j.id}`} className="block rounded-xl border bg-white p-3.5 transition hover:border-gray-400" style={{ borderColor: LINE }}>
      {inner}
    </Link>
  ) : (
    <div className="rounded-xl border bg-white p-3.5" style={{ borderColor: LINE }}>{inner}</div>
  );
}

// Sugerencias para autocompletar (navegador, sin peticiones)
export const ROLE_HINTS: Record<Lang, string[]> = {
  es: ["Marketing", "Ventas", "Comercial", "Desarrollador", "Frontend", "Backend", "DevOps", "Data", "Analista de datos", "Diseñador", "Diseñador UX", "Product manager", "Project manager", "Atención al cliente", "Administrativo", "Recepcionista", "Recursos humanos", "Contable", "Analista financiero", "Ingeniero", "Electricista", "Mecánico", "Logística", "Conductor", "Camarero", "Cocinero", "Dependiente", "Limpieza", "Enfermero", "Auxiliar de enfermería", "Profesor", "Abogado"],
  en: ["Sales", "Account manager", "Customer success", "Software engineer", "Frontend", "Backend", "Full stack developer", "DevOps", "Data analyst", "Data scientist", "Machine learning engineer", "Designer", "UX designer", "Product manager", "Project manager", "Operations manager", "Business analyst", "Financial analyst", "Accountant", "Customer support", "Recruiter", "HR", "Marketing manager", "Content writer", "Nurse", "Teacher", "Chef", "Waiter", "Electrician", "Driver"],
};
export const CITY_HINTS = ["Madrid", "Barcelona", "Valencia", "Sevilla", "Málaga", "Bilbao", "Zaragoza", "Alicante", "Palma", "Murcia", "Valladolid", "Las Palmas", "Lisboa", "London", "Manchester", "Dublin", "Paris", "Berlin", "Munich", "Amsterdam", "Milan", "Zurich", "Copenhagen", "Stockholm", "Warsaw", "New York", "San Francisco", "Los Angeles", "Chicago", "Boston", "Seattle", "Austin", "Toronto", "Ciudad de México", "Guadalajara", "Monterrey", "Bogotá", "Medellín", "Buenos Aires", "Santiago de Chile", "Lima", "Singapore", "Sydney"];

function recent(): [string, string][] {
  try {
    const v = JSON.parse(localStorage.getItem("jb_recent_searches") || "[]");
    return Array.isArray(v) ? v.slice(0, 4) : [];
  } catch {
    return [];
  }
}
function remember(q: string, w: string) {
  try {
    const list = [[q, w], ...recent().filter(([a, b]) => !(a === q && b === w))].slice(0, 4);
    localStorage.setItem("jb_recent_searches", JSON.stringify(list));
  } catch {
    /* nada */
  }
}

export default function DemoSearch({ lang, defaultWhere, onStart }: { lang: Lang; defaultWhere: string; onStart: (role: string) => void }) {
  const es = lang === "es";
  const [q, setQ] = useState("");
  const [where, setWhere] = useState(defaultWhere);
  const [res, setRes] = useState<PubJob[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState({ q: "", where: "" });

  const [recents, setRecents] = useState(recent);
  const [near, setNear] = useState("");
  async function nearMe() {
    try {
      const g = await fetch("/api/geo").then((x) => x.json());
      if (g?.city) {
        setWhere(g.city);
        setNear(g.city);
      }
    } catch {
      /* nada */
    }
  }

  async function go(role = q, w = where) {
    const r = role.trim();
    if (r.length < 2) return;
    remember(r, w);
    setRecents(recent());
    setQ(r);
    setBusy(true);
    const got = await searchJobs(r, w, 20);
    const ranked = rankJobs(got, r);
    const out = [...ranked.main, ...ranked.related].slice(0, 6);
    setRes(out);
    setLast({ q: r, where: w });
    setBusy(false);
    track("demo_search", { q: r.slice(0, 60), where: w.slice(0, 40), n: out.length });
  }

  return (
    <section id="prueba" className="scroll-mt-20 border-y px-4 py-14 md:px-6 md:py-16" style={{ borderColor: LINE, background: "#FAFAFA" }}>
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: RED }}>{es ? "Pruébalo sin registrarte" : "Try it without signing up"}</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight md:text-[40px]">{es ? "Mira las ofertas que tu agente encontraría hoy" : "See the jobs your agent would find today"}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
          className="mt-6 flex flex-col gap-2 sm:flex-row"
        >
          <label className="sr-only" htmlFor="demo-q">{es ? "Puesto" : "Role"}</label>
          <input id="demo-q" list="demo-roles" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={es ? "Puesto: marketing, ventas, enfermería…" : "Role: marketing, sales, nursing…"} className="min-w-0 flex-[2] rounded-xl border bg-white px-4 py-3.5 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} />
          <label className="sr-only" htmlFor="demo-w">{es ? "Dónde" : "Where"}</label>
          <input id="demo-w" list="demo-cities" autoComplete="off" value={where} onChange={(e) => setWhere(e.target.value)} placeholder={es ? "Ciudad o «remoto»" : "City or “remote”"} className="min-w-0 flex-1 rounded-xl border bg-white px-4 py-3.5 text-[16px] outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} />
          <button disabled={busy} className="rounded-xl px-6 py-3.5 font-bold text-white disabled:opacity-60" style={{ background: INK }}>{busy ? "…" : es ? "Ver ofertas" : "Show jobs"}</button>
        </form>
        <datalist id="demo-roles">{ROLE_HINTS[lang].map((r) => <option key={r} value={r} />)}</datalist>
        <datalist id="demo-cities">{[es ? "Remoto" : "Remote", ...CITY_HINTS].map((c) => <option key={c} value={c} />)}</datalist>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <button type="button" onClick={() => setWhere(es ? "remoto" : "remote")} className="rounded-full px-3 py-1.5 font-semibold" style={{ background: "#F3F4F6" }}>🌍 {es ? "Remoto" : "Remote"}</button>
          <button type="button" onClick={nearMe} className="rounded-full px-3 py-1.5 font-semibold" style={{ background: "#F3F4F6" }}>📍 {near ? near : es ? "Cerca de mí" : "Near me"}</button>
          {recents.map(([a, b]) => (
            <button key={a + b} type="button" onClick={() => { setWhere(b); go(a, b); }} className="rounded-full px-3 py-1.5" style={{ color: MUTED, background: "#F9FAFB" }}>↺ {a}{b ? ` · ${b}` : ""}</button>
          ))}
        </div>
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {POPULAR[lang].map((p) => (
            <a
              key={p}
              href={`/${es ? "empleo" : "jobs"}/${slugify(p)}`}
              onClick={(e) => {
                e.preventDefault();
                go(p);
              }}
              className="shrink-0 rounded-full border bg-white px-3.5 py-2 text-sm font-semibold hover:border-gray-400"
              style={{ borderColor: LINE }}
            >
              {p}
            </a>
          ))}
        </div>

        {res && (
          <div className="mt-6" aria-live="polite">
            {res.length ? (
              <>
                <div className="space-y-2">{res.map((j) => <JobRow key={j.id} j={j} lang={lang} />)}</div>
                <div className="mt-5 flex flex-col items-start gap-3 rounded-2xl p-5 text-white sm:flex-row sm:items-center sm:justify-between" style={{ background: RED }}>
                  <p className="font-extrabold">{es ? "¿Quieres que tu agente aplique a estas y a las nuevas de cada día?" : "Want your agent to apply to these and to every new one?"}</p>
                  <button onClick={() => onStart(last.q)} className="whitespace-nowrap rounded-xl bg-white px-5 py-3 font-bold" style={{ color: RED }}>{es ? "Sí, sube mi CV →" : "Yes, upload my CV →"}</button>
                </div>
                <Link to={`/${es ? "empleo" : "jobs"}/${slugify(last.q)}${last.where.trim() ? `${es ? "-en-" : "-in-"}${slugify(last.where)}` : ""}`} className="mt-3 inline-block text-sm font-bold underline" style={{ color: MUTED }}>
                  {es ? "Ver todas las ofertas de esta búsqueda" : "See all jobs for this search"}
                </Link>
              </>
            ) : (
              <p className="rounded-xl border bg-white p-4 text-sm" style={{ borderColor: LINE, color: MUTED }}>
                {es ? "Hoy no hay ofertas con esas palabras ahí. Prueba otra ciudad o «remoto», o sube tu CV y tu agente te avisará cuando salgan." : "No jobs with those words there today. Try another city or “remote”, or upload your CV and your agent will tell you when they appear."}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
