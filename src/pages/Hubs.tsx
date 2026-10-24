import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Shell, MUTED, LINE, INK } from "@/components/Site";
import { setMeta } from "@/lib/seo";
import { COUNTRIES, countryPath, pagesFor, type Country } from "@/lib/seo-pages";
import { track } from "@/lib/jb";
import { loadFx, toEur, roundK } from "@/lib/fx";
import type { Lang } from "@/lib/i18n";
import NotFound from "./NotFound";

const pathFor = (lang: Lang, s: string) => `/${lang === "es" ? "empleo" : "jobs"}/${s}`;

// /empleo-en-<país> y /jobs-in-<country>
export function CountryHub({ lang, slug }: { lang: Lang; slug: string }) {
  const c = COUNTRIES.find((x) => x.l === lang && x.s === slug);
  if (!c) return <NotFound />;
  return <Hub c={c} />;
}

function Hub({ c }: { c: Country }) {
  const lang = c.l as Lang;
  const es = lang === "es";
  const pages = pagesFor(c);
  const byCity = useMemo(() => c.cities.map((city) => [city, pages.filter((p) => p.city === city)] as const).filter(([, l]) => l.length), [c, pages]);
  const h1 = es ? `Ofertas de empleo en ${c.name}` : `Jobs in ${c.name}`;
  useEffect(() => {
    setMeta(
      es ? `${h1}: por ciudad y puesto (${new Date().getFullYear()}) | Jobersity` : `${h1} by city and role (${new Date().getFullYear()}) | Jobersity`,
      es ? `Ofertas de empleo actualizadas cada día en ${c.name}: ${byCity.map(([x]) => x).slice(0, 6).join(", ")} y más. Elige ciudad y puesto o deja que tu agente aplique por ti.` : `Jobs updated every day in ${c.name}: ${byCity.map(([x]) => x).slice(0, 6).join(", ")} and more. Pick a city and role or let your agent apply for you.`,
      countryPath(c),
      lang,
    );
    track("view_hub", { s: c.s });
  }, [c, es, h1, lang, byCity]);
  return (
    <Shell lang={lang}>
      <nav className="text-sm" style={{ color: MUTED }} aria-label={es ? "Ruta" : "Breadcrumb"}>
        <Link to={es ? "/empleos" : "/jobs"} className="hover:underline">{es ? "Ofertas" : "Jobs"}</Link> › {c.name}
      </nav>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">{h1}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {es ? `${pages.length} búsquedas con ofertas reales de los últimos 45 días, en ${byCity.length} ciudades.` : `${pages.length} searches with real jobs from the last 45 days, across ${byCity.length} cities.`}
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {byCity.map(([city, list]) => (
          <section key={city} className="min-w-0">
            <h2 className="font-extrabold">{city}</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {list.map((p) => (
                <li key={p.s}><Link to={pathFor(lang, p.s)} className="hover:underline" style={{ color: MUTED }}>{p.role}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-10 text-sm" style={{ color: MUTED }}>
        {es ? "Otros países y regiones: " : "Other countries and regions: "}
        {COUNTRIES.filter((x) => x.l === lang && x.s !== c.s).map((x, i) => (
          <span key={x.s}>{i ? " · " : ""}<Link to={countryPath(x)} className="font-semibold underline">{x.name}</Link></span>
        ))}
      </p>
    </Shell>
  );
}

type Row = { l: "es" | "en"; s: string; role: string; city: string; cur: string; p25: number; p75: number; n: number };

// /sueldos y /salaries: sueldos publicados por puesto y ciudad (datos que escribe el build en /salarios.json)
export function SalaryIndex({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [fx, setFx] = useState<Awaited<ReturnType<typeof loadFx>>>(null);
  useEffect(() => {
    loadFx().then(setFx);
    fetch("/salarios.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((d: Row[]) => setRows(d.filter((x) => x.l === lang)))
      .catch(() => setRows([]));
    setMeta(
      es ? `Sueldos por puesto y ciudad según ofertas reales (${new Date().getFullYear()}) | Jobersity` : `Pay by role and city from real job ads (${new Date().getFullYear()}) | Jobersity`,
      es ? "Rango de sueldo habitual (percentil 25 a 75) publicado en ofertas de empleo reales de las últimas semanas, por puesto y ciudad. Con metodología abierta." : "Typical pay range (25th to 75th percentile) published in real job ads from recent weeks, by role and city. Open methodology.",
      es ? "/sueldos" : "/salaries",
      lang,
      undefined,
      { alt: { es: "/sueldos", en: "/salaries", "x-default": "/sueldos" } },
    );
  }, [es, lang]);
  const fmt = (n: number) => n.toLocaleString(es ? "es-ES" : "en-GB");
  const shown = (rows || []).filter((r) => !q || `${r.role} ${r.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Shell lang={lang} wide>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Sueldos por puesto y ciudad" : "Pay by role and city"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {es ? "Mitad central (percentil 25 a 75) de los sueldos anuales brutos publicados en ofertas reales de los últimos 45 días. Solo aparecen búsquedas con 5 o más ofertas con sueldo. " : "Middle half (25th to 75th percentile) of gross yearly pay published in real job ads from the last 45 days. Only searches with 5 or more jobs showing pay are listed. "}
        <Link to={es ? "/metodologia" : "/methodology"} className="font-semibold underline">{es ? "Metodología" : "Methodology"}</Link>
        {" · "}<a href="/sueldos.csv" className="font-semibold underline">{es ? "Descargar CSV (CC BY 4.0)" : "Download CSV (CC BY 4.0)"}</a>
        {fx && <span className="block text-xs">{es ? `Equivalencias en euros con el tipo de cambio del Banco Central Europeo del ${fx.date}.` : `Euro equivalents use the European Central Bank rate of ${fx.date}.`}</span>}
      </p>
      <label htmlFor="sal-q" className="sr-only">{es ? "Filtrar" : "Filter"}</label>
      <input id="sal-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={es ? "Filtra por puesto o ciudad" : "Filter by role or city"} className="mt-6 w-full max-w-md rounded-xl border px-4 py-3 text-[16px]" style={{ borderColor: LINE }} />
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
          <thead>
            <tr className="border-b" style={{ borderColor: LINE }}>
              <th className="py-2 pr-4">{es ? "Puesto" : "Role"}</th>
              <th className="py-2 pr-4">{es ? "Ciudad" : "City"}</th>
              <th className="py-2 pr-4 text-right">{es ? "Sueldo habitual al año" : "Typical yearly pay"}</th>
              <th className="py-2 text-right">{es ? "Ofertas con sueldo" : "Jobs with pay"}</th>
            </tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={4} className="py-6" style={{ color: MUTED }}>{es ? "Cargando…" : "Loading…"}</td></tr>}
            {shown.map((r) => (
              <tr key={r.s} className="border-b" style={{ borderColor: LINE }}>
                <td className="py-2 pr-4"><Link to={pathFor(lang, r.s)} className="font-semibold hover:underline" style={{ color: INK }}>{r.role}</Link></td>
                <td className="py-2 pr-4">{r.city || (es ? "Todas" : "All")}</td>
                <td className="py-2 pr-4 text-right font-semibold">
                  {fmt(r.p25)} – {fmt(r.p75)} {r.cur}
                  {r.cur !== "EUR" && toEur(fx, r.p25, r.cur) !== null && (
                    <span className="block text-xs font-normal" style={{ color: MUTED }}>≈ {fmt(roundK(toEur(fx, r.p25, r.cur)!))} – {fmt(roundK(toEur(fx, r.p75, r.cur)!))} EUR</span>
                  )}
                </td>
                <td className="py-2 text-right" style={{ color: MUTED }}>{r.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
