import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Shell, MUTED, LINE, RED, INK } from "@/components/Site";
import { JobRow } from "@/components/DemoSearch";
import { setMeta, SITE } from "@/lib/seo";
import { SB_URL, SB_ANON, track, type PubJob } from "@/lib/jb";
import { cleanJob, decodeEntities } from "@/lib/clean";
import type { Lang } from "@/lib/i18n";

export type CompanyData = { slug: string; name: string; jobs: number; remote_pct: number; cities: string[]; last_posted: string | null; list: PubJob[] };
type Top = { slug: string; name: string; jobs: number; remote_pct: number; cities: string[] };

const H = { apikey: SB_ANON, Authorization: `Bearer ${SB_ANON}`, "Content-Type": "application/json" };
async function rpc<T>(fn: string, body: object): Promise<T | null> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: H, body: JSON.stringify(body) });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

// ciudades que no son ciudades (vienen así en algunas fuentes)
const NOT_CITY = /^(h[ií]brido|hybrid|flexible.*|remote.*|remoto.*|worldwide|anywhere|espa[nñ]a|spain|united states|usa|uk|united kingdom|schweiz|deutschland|germany|france|europe|emea)$/i;
export const cleanCities = (c: string[]) => c.filter((x) => x && !NOT_CITY.test(x.trim())).slice(0, 4);
export const companyPath = (lang: Lang, slug: string) => `/${lang === "es" ? "empresa" : "company"}/${slug}`;

// /empresa/:slug y /company/:slug
export function CompanyPage({ lang }: { lang: Lang }) {
  const { slug = "" } = useParams();
  const es = lang === "es";
  const [c, setC] = useState<CompanyData | null | undefined>(undefined);
  useEffect(() => {
    setC(undefined);
    rpc<CompanyData | null>("jb_company_jobs", { p_slug: slug, p_limit: 60 }).then((d) => setC(d && d.slug ? { ...d, name: decodeEntities(d.name), list: (d.list || []).map((j) => cleanJob(j)) } : null));
    track("view_company", { slug: slug.slice(0, 80) });
  }, [slug]);
  const cities = useMemo(() => (c ? cleanCities(c.cities || []) : []), [c]);
  useEffect(() => {
    if (c === undefined) return;
    if (c === null) {
      setMeta(es ? "Empresa no encontrada · Jobersity" : "Company not found · Jobersity", es ? "No tenemos ofertas recientes de esta empresa." : "We have no recent jobs from this company.", companyPath(lang, slug), lang, undefined, { noindex: true });
      return;
    }
    const year = new Date().getFullYear();
    setMeta(
      es ? `Empleo en ${c.name}: ${c.jobs} ofertas (${year}) | Jobersity` : `${c.name} jobs: ${c.jobs} open roles (${year}) | Jobersity`,
      es
        ? `${c.jobs} ofertas de ${c.name} de las últimas semanas${cities.length ? ` en ${cities.join(", ")}` : ""}${c.remote_pct ? `, el ${c.remote_pct} % en remoto` : ""}. Sube tu CV y tu agente aplica por ti.`
        : `${c.jobs} ${c.name} jobs from recent weeks${cities.length ? ` in ${cities.join(", ")}` : ""}${c.remote_pct ? `, ${c.remote_pct}% remote` : ""}. Upload your CV and your agent applies for you.`,
      companyPath(lang, c.slug),
      lang,
      { "@context": "https://schema.org", "@type": "Organization", name: c.name, url: `${SITE}${companyPath(lang, c.slug)}` },
      { alt: { es: companyPath("es", c.slug), en: companyPath("en", c.slug), "x-default": companyPath("es", c.slug) }, noindex: c.jobs < 5 },
    );
  }, [c, cities, es, lang, slug]);

  if (c === undefined)
    return (
      <Shell lang={lang}>
        <div className="space-y-3" aria-busy="true">
          <div className="h-10 w-1/2 animate-pulse rounded-lg" style={{ background: "#F3F4F6" }} />
          {[0, 1, 2].map((i) => <div key={i} className="h-[74px] animate-pulse rounded-xl" style={{ background: "#F3F4F6" }} />)}
        </div>
      </Shell>
    );
  if (c === null)
    return (
      <Shell lang={lang}>
        <h1 className="text-2xl font-extrabold">{es ? "No tenemos ofertas recientes de esta empresa" : "No recent jobs from this company"}</h1>
        <p className="mt-2" style={{ color: MUTED }}>{es ? "Puede que ya no tenga ofertas abiertas. Mira otras empresas que están contratando:" : "It may have no open roles right now. See other companies hiring:"}</p>
        <Link to={es ? "/empresas-que-contratan" : "/companies-hiring"} className="mt-4 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Empresas que contratan" : "Companies hiring"}</Link>
      </Shell>
    );
  return (
    <Shell lang={lang}>
      <nav className="text-sm" style={{ color: MUTED }} aria-label={es ? "Ruta" : "Breadcrumb"}>
        <Link to={es ? "/empresas-que-contratan" : "/companies-hiring"} className="hover:underline">{es ? "Empresas que contratan" : "Companies hiring"}</Link> › {c.name}
      </nav>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">{es ? `Empleo en ${c.name}` : `${c.name} jobs`}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {es
          ? `${c.jobs} ofertas publicadas en las últimas semanas${cities.length ? `, sobre todo en ${cities.join(", ")}` : ""}.${c.remote_pct ? ` El ${c.remote_pct} % permite trabajar en remoto.` : ""}`
          : `${c.jobs} jobs posted in recent weeks${cities.length ? `, mostly in ${cities.join(", ")}` : ""}.${c.remote_pct ? ` ${c.remote_pct}% allow remote work.` : ""}`}
      </p>
      <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl p-6 text-white sm:flex-row sm:items-center sm:justify-between" style={{ background: INK }}>
        <p className="font-bold">{es ? `¿Quieres trabajar en ${c.name}? Tu agente vigila sus ofertas nuevas y aplica por ti con un CV a medida.` : `Want to work at ${c.name}? Your agent watches for new roles and applies with a tailored CV.`}</p>
        <Link to={`${es ? "/es" : "/en"}?role=${encodeURIComponent(c.list[0]?.title?.slice(0, 60) || "")}#empezar`} onClick={() => track("company_cta", { slug: c.slug })} className="whitespace-nowrap rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>
          {es ? "Sube tu CV gratis →" : "Upload your CV free →"}
        </Link>
      </div>
      <div className="mt-6 space-y-2">{c.list.map((j) => <JobRow key={j.id} j={j} lang={lang} />)}</div>
      {c.jobs > c.list.length && <p className="mt-3 text-sm" style={{ color: MUTED }}>{es ? `Mostramos las ${c.list.length} más recientes de ${c.jobs}.` : `Showing the ${c.list.length} most recent of ${c.jobs}.`}</p>}
    </Shell>
  );
}

// /empresas-que-contratan y /companies-hiring
export function CompaniesIndex({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [rows, setRows] = useState<Top[] | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    rpc<Top[]>("jb_companies_top", { p_limit: 1000 }).then((d) => setRows((d || []).filter((x) => x.jobs >= 5).map((x) => ({ ...x, name: decodeEntities(x.name) }))));
    setMeta(
      es ? `Empresas que están contratando ahora (${new Date().getFullYear()}) | Jobersity` : `Companies hiring now (${new Date().getFullYear()}) | Jobersity`,
      es ? "Las empresas con más ofertas de empleo abiertas en las últimas semanas, con sus ciudades y cuánto contratan en remoto." : "The companies with the most open jobs in recent weeks, with their cities and how much they hire remotely.",
      es ? "/empresas-que-contratan" : "/companies-hiring",
      lang,
      undefined,
      { alt: { es: "/empresas-que-contratan", en: "/companies-hiring", "x-default": "/empresas-que-contratan" } },
    );
  }, [es, lang]);
  const shown = (rows || []).filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Shell lang={lang} wide>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Empresas que están contratando" : "Companies hiring now"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>{es ? "Empresas con 5 o más ofertas publicadas en las últimas semanas. Se actualiza cada hora." : "Companies with 5 or more jobs posted in recent weeks. Updated every hour."}</p>
      <label htmlFor="co-q" className="sr-only">{es ? "Buscar empresa" : "Search company"}</label>
      <input id="co-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={es ? "Busca una empresa" : "Search a company"} className="mt-6 w-full max-w-md rounded-xl border px-4 py-3 text-[16px]" style={{ borderColor: LINE }} />
      {rows === null && <p className="mt-6" style={{ color: MUTED }}>{es ? "Cargando…" : "Loading…"}</p>}
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {shown.slice(0, 400).map((r) => (
          <li key={r.slug}>
            <Link to={companyPath(lang, r.slug)} className="block rounded-xl border p-3.5 hover:border-gray-400" style={{ borderColor: LINE }}>
              <b>{r.name}</b>
              <span className="mt-0.5 block text-sm" style={{ color: MUTED }}>
                {es ? `${r.jobs} ofertas` : `${r.jobs} jobs`}{r.remote_pct ? ` · ${r.remote_pct} % ${es ? "remoto" : "remote"}` : ""}{cleanCities(r.cities || []).length ? ` · ${cleanCities(r.cities).slice(0, 2).join(", ")}` : ""}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
