// Puente Jobersity → RealHunt (6-oct-2026).
// A quien busca trabajo en remoto le enseñamos casas reales de menos de 100.000 € de RealHunt:
// "con un trabajo remoto puedes vivir aquí". RealHunt es un proyecto hermano (misma LLC) y se dice.
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { track } from "@/lib/jb";

const RH_API = "https://nylmhdtlshhtjkuvfbms.supabase.co/rest/v1/rpc/community_feed";
const RH_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55bG1oZHRsc2hodGprdXZmYm1zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MTg3MzMsImV4cCI6MjA4NzE5NDczM30.KHhGDOexuJeD-i4yyFWi7FInTfA2DIeAs8lpjD1f0Yc";

type Home = { slug: string; title: string; price_eur: number | null; country: string; location_name: string; image_urls: string[] };

const COUNTRY_ES: Record<string, string> = { Italy: "Italia", Spain: "España", Denmark: "Dinamarca", "United Kingdom": "Reino Unido", Bulgaria: "Bulgaria", France: "Francia", Portugal: "Portugal", Greece: "Grecia", Croatia: "Croacia", Japan: "Japón", Sweden: "Suecia", Germany: "Alemania", "United States": "Estados Unidos", Indonesia: "Indonesia", Thailand: "Tailandia", Mexico: "México", Georgia: "Georgia", Hungary: "Hungría", Romania: "Rumanía" };

let memo: { rows: Home[]; total: number } | null = null;

async function loadHomes(): Promise<{ rows: Home[]; total: number }> {
  if (memo) return memo;
  const body = (p: Record<string, unknown>) => JSON.stringify({ p: { limit: 12, offset: 0, scope: "all", sort: "top", ...p } });
  const H = { apikey: RH_ANON, Authorization: `Bearer ${RH_ANON}`, "Content-Type": "application/json" };
  const [beach, all] = await Promise.all([
    fetch(RH_API, { method: "POST", headers: H, body: body({ category: "beach" }) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch(RH_API, { method: "POST", headers: H, body: body({ limit: 1 }) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]);
  const rows: Home[] = (beach?.rows || []).filter((h: Home) => h.price_eur && h.image_urls?.[0]);
  // variedad: como mucho una casa por país, y que cambie en cada visita
  const seen = new Set<string>();
  const pick = rows.sort(() => Math.random() - 0.5).filter((h) => (seen.has(h.country) ? false : (seen.add(h.country), true)));
  memo = { rows: pick, total: Number(all?.total) || 0 };
  return memo;
}

const img = (u: string) => (u.startsWith("http") ? u : `https://realhunt.co${u}`);
const money = (n: number, lang: Lang) => (lang === "es" ? `${n.toLocaleString("es-ES")} €` : `€${n.toLocaleString("en-GB")}`);
const link = (path: string, medium: string, lang: Lang) =>
  `https://realhunt.co${path}${path.includes("?") ? "&" : "?"}lang=${lang}&utm_source=jobersity&utm_medium=${medium}&utm_campaign=remote_bridge`;

export default function RealHomes({ lang, medium, count = 3, compact = false }: { lang: Lang; medium: "panel" | "landing" | "seo"; count?: number; compact?: boolean }) {
  const es = lang === "es";
  const [data, setData] = useState<{ rows: Home[]; total: number } | null>(memo);
  useEffect(() => {
    let off = false;
    loadHomes().then((d) => !off && setData(d));
    return () => {
      off = true;
    };
  }, []);
  useEffect(() => {
    if (data?.rows.length) track("rh_bridge_view", { medium });
  }, [data, medium]);

  const rows = (data?.rows || []).slice(0, count);
  if (data && !rows.length) return null;

  return (
    <section className={`jb-rh ${compact ? "jb-rh--compact" : ""}`} aria-label={es ? "Casas para trabajar en remoto" : "Homes for remote workers"}>
      <style>{CSS}</style>
      <div className="jb-rh-head">
        <div className="min-w-0">
          <p className="jb-rh-kicker">🏡 {es ? "Trabajo en remoto = vivir donde quieras" : "Remote job = live anywhere"}</p>
          <h2 className="jb-rh-title">{es ? "Con un trabajo remoto, podrías vivir aquí." : "With a remote job, you could live here."}</h2>
          <p className="jb-rh-sub">
            {es
              ? `Casas reales de menos de 100.000 €, votadas por la comunidad de RealHunt${data?.total ? ` (${data.total.toLocaleString("es-ES")} en total)` : ""}.`
              : `Real homes under €100k, voted by the RealHunt community${data?.total ? ` (${data.total.toLocaleString("en-GB")} in total)` : ""}.`}
          </p>
        </div>
        <a className="jb-rh-all" href={link("/", `${medium}_all`, lang)} target="_blank" rel="noopener" onClick={() => track("rh_bridge_click", { medium, target: "all" })}>
          {es ? "Ver todas en RealHunt" : "See all on RealHunt"} →
        </a>
      </div>
      <div className="jb-rh-row" role="list">
        {!data
          ? Array.from({ length: count }).map((_, i) => <div key={i} className="jb-rh-card jb-rh-skel" aria-hidden />)
          : rows.map((h, i) => (
              <a
                key={h.slug}
                role="listitem"
                className="jb-rh-card"
                href={link(`/deal/${h.slug}`, medium, lang)}
                target="_blank"
                rel="noopener"
                onClick={() => track("rh_bridge_click", { medium, target: "home", slug: h.slug })}
              >
                <span className="jb-rh-photo">
                  <img src={img(h.image_urls[0])} alt={h.title} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                  <span className="jb-rh-price">{money(h.price_eur || 0, lang)}</span>
                </span>
                <span className="jb-rh-place">{es ? COUNTRY_ES[h.country] || h.country : h.country}</span>
                <span className="jb-rh-name">{h.title}</span>
              </a>
            ))}
      </div>
      <p className="jb-rh-note">{es ? "RealHunt es un proyecto hermano de Jobersity. Los precios vienen del anuncio original y pueden cambiar." : "RealHunt is Jobersity's sister project. Prices come from the original listing and may change."}</p>
    </section>
  );
}

const CSS = `
.jb-rh{margin-top:28px;padding:20px;border-radius:24px;background:linear-gradient(160deg,#0F3B3A 0%,#145A55 100%);color:#F2FBF9;overflow:hidden}
.jb-rh--compact{padding:16px}
.jb-rh-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px}
.jb-rh-kicker{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9FE7DA;margin:0}
.jb-rh-title{margin:6px 0 0;font-size:clamp(22px,3vw,30px);font-weight:800;line-height:1.1;letter-spacing:-.02em;text-wrap:balance;color:#fff}
.jb-rh-sub{margin:6px 0 0;font-size:14px;line-height:1.5;color:#CDEDE7;max-width:60ch}
.jb-rh-all{flex:none;padding:10px 14px;border-radius:12px;background:#fff;color:#0F3B3A;font-weight:800;font-size:14px;text-decoration:none;white-space:nowrap}
.jb-rh-all:focus-visible,.jb-rh-card:focus-visible{outline:2px solid #fff;outline-offset:3px}
.jb-rh-row{margin-top:16px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.jb-rh-card{display:flex;flex-direction:column;gap:4px;color:#fff;text-decoration:none;min-width:0}
.jb-rh-photo{position:relative;display:block;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:rgba(255,255,255,.08)}
.jb-rh-photo img{width:100%;height:100%;object-fit:cover;transition:transform .35s}
.jb-rh-card:hover .jb-rh-photo img{transform:scale(1.04)}
.jb-rh-price{position:absolute;left:8px;bottom:8px;padding:5px 9px;border-radius:9px;background:rgba(10,20,20,.78);color:#fff;font-weight:800;font-size:14px;font-variant-numeric:tabular-nums}
.jb-rh-place{margin-top:4px;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#9FE7DA}
.jb-rh-name{font-size:14px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.jb-rh-skel{aspect-ratio:4/3;border-radius:16px;background:rgba(255,255,255,.08)}
.jb-rh-note{margin:14px 0 0;font-size:11px;color:#A9D6CE}
@media(max-width:640px){
  .jb-rh-row{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;margin-right:-20px;padding-right:20px;scrollbar-width:none}
  .jb-rh-row::-webkit-scrollbar{display:none}
  .jb-rh-card{flex:0 0 72%;scroll-snap-align:start}
  .jb-rh-all{width:100%;text-align:center}
}
@media(prefers-reduced-motion:reduce){.jb-rh-photo img{transition:none}}
`;
