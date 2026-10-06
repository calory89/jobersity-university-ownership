// Puente Jobersity → RealHunt (6-oct-2026).
// A quien busca trabajo en remoto le enseñamos casas reales de menos de 100.000 € de RealHunt:
// "con un trabajo remoto puedes vivir aquí". RealHunt es un proyecto hermano (misma LLC) y se dice.
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { track } from "@/lib/jb";

const RH_API = "https://nylmhdtlshhtjkuvfbms.supabase.co/rest/v1/rpc/community_feed";
const RH_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55bG1oZHRsc2hodGprdXZmYm1zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MTg3MzMsImV4cCI6MjA4NzE5NDczM30.KHhGDOexuJeD-i4yyFWi7FInTfA2DIeAs8lpjD1f0Yc";

type Home = { slug: string; title: string; title_es: string; price_eur: number; country: string; img: string };

const COUNTRY_ES: Record<string, string> = { Italy: "Italia", Spain: "España", Sweden: "Suecia", Scandinavia: "Escandinavia", Bulgaria: "Bulgaria", Japan: "Japón", Mexico: "México" };

// Selección a mano (6-oct-2026): solo casas cuya primera foto es bonita (mar, lago, piscina, vistas).
// Nada de fachadas a pie de calle ni interiores oscuros. Para añadir una, mira antes la foto.
const CURATED: Home[] = [
  { slug: "lake-como-peglio-85000", img: "/finds/lake-como-peglio-85000-0.webp", country: "Italy", price_eur: 85000, title: "2-bedroom flat with a Lake Como view terrace", title_es: "Piso de 2 dormitorios con terraza sobre el lago de Como" },
  { slug: "acquappesa-sea-view-39000", img: "/finds/acquappesa-sea-view-39000.webp", country: "Italy", price_eur: 39000, title: "Sea-view terrace in Acquappesa, Calabria", title_es: "Terraza con vistas al mar en Acquappesa, Calabria" },
  { slug: "Dc6Y4UKDLyc", img: "/finds/Dc6Y4UKDLyc-1.webp", country: "Italy", price_eur: 24000, title: "Stone house with a swimming pool in a Tuscan village", title_es: "Casa de piedra con piscina en un pueblo de la Toscana" },
  { slug: "DclJGYkDf8l", img: "/finds/DclJGYkDf8l-1.webp", country: "Italy", price_eur: 45000, title: "Stone house in a medieval Tuscan village", title_es: "Casa de piedra en un pueblo medieval de la Toscana" },
  { slug: "Dc82VcSjAIe", img: "/finds/Dc82VcSjAIe-1.webp", country: "Italy", price_eur: 45000, title: "2-bed house 10 minutes from the lake", title_es: "Casa de 2 dormitorios a 10 minutos del lago" },
  { slug: "DcjBmxJjKHY", img: "/finds/DcjBmxJjKHY-1.webp", country: "Italy", price_eur: 38000, title: "1-bed house 11 minutes from Lake Como", title_es: "Casa de 1 dormitorio a 11 minutos del lago de Como" },
  { slug: "DcyzSIdjOz6", img: "/finds/DcyzSIdjOz6-1.webp", country: "Italy", price_eur: 45000, title: "Sea-view studio five minutes from the beach", title_es: "Estudio con vistas al mar a cinco minutos de la playa" },
  { slug: "DcdKWJrleVQ", img: "/finds/DcdKWJrleVQ-1.webp", country: "Italy", price_eur: 80000, title: "Historic hilltop home with terraces and valley views", title_es: "Casa histórica en lo alto, con terrazas y vistas al valle" },
  { slug: "bg-byala-58k-fbw62u", img: "/finds/bg-byala-58k-fbw62u-0.webp", country: "Bulgaria", price_eur: 58900, title: "Sea-view apartment with pool on the Black Sea coast", title_es: "Apartamento con piscina y vistas al mar Negro" },
  { slug: "mx-mazatlan-97k-889034", img: "/finds/mx-mazatlan-97k-889034-0.webp", country: "Mexico", price_eur: 97100, title: "2-bed apartment with pool in Mazatlán", title_es: "Apartamento de 2 dormitorios con piscina en Mazatlán" },
  { slug: "es-roses-97k-57061", img: "/finds/es-roses-97k-57061-0.webp", country: "Spain", price_eur: 97000, title: "Flat with sea views and pool in Roses", title_es: "Piso con vistas al mar y piscina en Roses" },
  { slug: "DccwxoxINB2", img: "/finds/DccwxoxINB2-1.webp", country: "Sweden", price_eur: 72000, title: "Lakefront cottage with own jetty and sauna", title_es: "Cabaña junto al lago con embarcadero y sauna propios" },
  { slug: "DbQ_FfViI4l", img: "/finds/DbQ_FfViI4l-1.webp", country: "Sweden", price_eur: 75440, title: "1917 forest cottage near a swimming lake", title_es: "Casita de 1917 en el bosque, cerca de un lago para bañarse" },
  { slug: "Da7vZIFDIuo", img: "/finds/Da7vZIFDIuo-1.webp", country: "Japan", price_eur: 54280, title: "Hillside house with sea views on the Kyoto coast", title_es: "Casa tradicional con vistas al mar en la costa de Kioto" },
  { slug: "Db59YYrjN5h", img: "/finds/Db59YYrjN5h-1.webp", country: "Japan", price_eur: 57040, title: "Renovated island house with huge sea views", title_es: "Casa reformada en una isla con vistas enormes al mar" },
  { slug: "DcEQh3AjBbN", img: "/finds/DcEQh3AjBbN-1.webp", country: "Japan", price_eur: 56120, title: "Wooden house with a private beachfront", title_es: "Casa de madera con salida a una playa privada" },
  { slug: "Dcky5gADEHo", img: "/finds/Dcky5gADEHo-1.webp", country: "Scandinavia", price_eur: 87400, title: "1930s villa with a guest house, surrounded by nature", title_es: "Villa de los años 30 con casa de invitados, rodeada de naturaleza" },
  { slug: "DdTIMhiioFc", img: "/finds/DdTIMhiioFc-1.webp", country: "Scandinavia", price_eur: 56120, title: "Classic red house with four bedrooms", title_es: "Clásica casa roja con cuatro dormitorios" },
];

let memo: { rows: Home[]; total: number } | null = null;

async function loadHomes(): Promise<{ rows: Home[]; total: number }> {
  if (memo) return memo;
  const H = { apikey: RH_ANON, Authorization: `Bearer ${RH_ANON}`, "Content-Type": "application/json" };
  const all = await fetch(RH_API, { method: "POST", headers: H, body: JSON.stringify({ p: { limit: 1, offset: 0, scope: "all", sort: "top" } }) })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  // variedad: como mucho una casa por país, y que cambie en cada visita
  const seen = new Set<string>();
  const pick = [...CURATED].sort(() => Math.random() - 0.5).filter((h) => (seen.has(h.country) ? false : (seen.add(h.country), true)));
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
              ? `Casas reales de menos de 100.000 €, elegidas de la comunidad de RealHunt${data?.total ? ` (${data.total.toLocaleString("es-ES")} en total)` : ""}.`
              : `Real homes under €100k, hand-picked from the RealHunt community${data?.total ? ` (${data.total.toLocaleString("en-GB")} in total)` : ""}.`}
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
                  <img src={img(h.img)} alt={es ? h.title_es : h.title} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                  <span className="jb-rh-price">{money(h.price_eur, lang)}</span>
                </span>
                <span className="jb-rh-place">{es ? COUNTRY_ES[h.country] || h.country : h.country}</span>
                <span className="jb-rh-name">{es ? h.title_es : h.title}</span>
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
