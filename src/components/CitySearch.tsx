import { useEffect, useRef, useState } from "react";

// Buscador de lugares de todo el mundo: países (al momento, sin red), regiones/provincias (Photon/OSM)
// y ciudades o pueblos (Open-Meteo). Todo gratis y sin clave.
export type CityHit = { name: string; country: string; cc: string; admin?: string; kind?: "country" | "region" | "city" };

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
let COUNTRIES: { cc: string; names: string[] }[] | null = null;
function countries() {
  if (COUNTRIES) return COUNTRIES;
  const out: { cc: string; names: string[] }[] = [];
  try {
    const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const dn = ["es", "en", "de", "fr", "pt", "it", "nl", "da"].map((l) => new Intl.DisplayNames([l], { type: "region", fallback: "none" } as Intl.DisplayNamesOptions));
    const bad = new Set(["EU", "UN", "EZ", "QO", "XA", "XB", "XK", "ZZ", "AC", "CP", "DG", "EA", "IC", "TA", "CQ", "DY", "DD", "FX", "BU", "CS", "HV", "NH", "RH", "SU", "TP", "UK", "VD", "YD", "YU", "ZR", "AN"]);
    for (const a of L) for (const b of L) {
      const cc = a + b;
      if (bad.has(cc) || !dn[1].of(cc)) continue;
      out.push({ cc, names: [...new Set(dn.map((d) => d.of(cc)).filter(Boolean).map((n) => norm(String(n))))] });
    }
    const extra: Record<string, string[]> = { US: ["usa", "eeuu", "ee uu"], GB: ["uk", "inglaterra", "england", "gran bretana"], NL: ["holanda", "holland"] };
    for (const c of out) if (extra[c.cc]) c.names.push(...extra[c.cc]);
  } catch {
    /* navegador sin Intl.DisplayNames: solo ciudades */
  }
  COUNTRIES = out;
  return out;
}

export default function CitySearch({
  lang,
  onPick,
  className = "",
}: {
  lang: "es" | "en";
  onPick: (c: CityHit) => void;
  className?: string;
}) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<CityHit[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = q.trim();
    if (v.length < 2) {
      setHits([]);
      return;
    }
    // 1) países al instante
    const nv = norm(v);
    const dnLocal = (() => { try { return new Intl.DisplayNames([lang], { type: "region" }); } catch { return null; } })();
    const cHits: CityHit[] = countries()
      .filter((c) => c.names.some((n) => n.startsWith(nv) || (nv.length >= 4 && n.includes(nv))))
      .slice(0, 3)
      .map((c) => ({ name: dnLocal?.of(c.cc) || c.cc, country: lang === "es" ? "Todo el país" : "Whole country", cc: c.cc, kind: "country" as const }));
    setHits(cHits);
    if (cHits.length) setOpen(true);

    const ctl = new AbortController();
    const tm = setTimeout(async () => {
      setBusy(true);
      const out: CityHit[] = [...cHits];
      const seen = new Set<string>(cHits.map((c) => `${norm(c.name)}|${c.cc}`));
      const add = (h: CityHit) => {
        const k = `${norm(h.name)}|${h.cc}`;
        if (seen.has(k)) return;
        seen.add(k);
        out.push(h);
      };
      // 2) regiones, provincias, estados (Photon / OpenStreetMap)
      const regions = fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(v)}&limit=4&layer=state&layer=county${lang === "en" ? "&lang=en" : ""}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((j) => (j.features || []).map((f: { properties: Record<string, string> }) => f.properties))
        .catch(() => []);
      // 3) ciudades y pueblos (Open-Meteo)
      const towns = fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(v)}&count=8&language=${lang}&format=json`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((j) => j.results || [])
        .catch(() => []);
      try {
        const [rs, ts] = await Promise.all([regions, towns]);
        const townList: CityHit[] = [];
        for (const x of ts) {
          if (String(x.feature_code || "").startsWith("PCL")) continue; // los países ya salen arriba
          townList.push({ name: x.name, country: x.country || x.country_code, cc: String(x.country_code || "").toUpperCase(), admin: x.admin1, kind: "city" });
        }
        // la ciudad con más población primero; las regiones justo después
        if (townList[0]) add(townList.shift()!);
        for (const p of rs) {
          if (!p.name || !p.countrycode) continue;
          add({ name: p.name, country: p.country || p.countrycode, cc: String(p.countrycode).toUpperCase(), admin: p.state && p.state !== p.name ? p.state : undefined, kind: "region" });
        }
        townList.forEach(add);
        setHits(out.slice(0, 9));
        setOpen(out.length > 0);
      } catch {
        /* sin red: el usuario puede escribir el lugar igualmente */
      } finally {
        setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(tm);
      ctl.abort();
    };
  }, [q, lang]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  function pick(c: CityHit) {
    onPick(c);
    setQ("");
    setHits([]);
    setOpen(false);
  }

  return (
    <div ref={box} className={`relative ${className}`}>
      <input
        className="w-full rounded-xl border bg-white px-4 py-3.5 text-[16px] outline-none transition placeholder:text-gray-400 focus:border-[#E8192C] focus:ring-4 focus:ring-[#E8192C]/10"
        style={{ borderColor: "#ECECEC" }}
        placeholder={lang === "es" ? "🔎 Ciudad, pueblo, provincia o país…" : "🔎 City, town, region or country…"}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => hits.length && setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (hits[0]) pick(hits[0]);
            else if (q.trim().length >= 2) pick({ name: q.trim().replace(/,/g, " "), country: "", cc: "" });
          }
          if (e.key === "Escape") setOpen(false);
        }}
        aria-label={lang === "es" ? "Buscar lugar" : "Search place"}
        autoComplete="off"
      />
      {busy && <span className="absolute right-4 top-4 h-3 w-3 animate-pulse rounded-full" style={{ background: "#E8192C" }} />}
      {open && hits.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border bg-white text-left shadow-lg" style={{ borderColor: "#ECECEC" }} role="listbox">
          {hits.map((c) => (
            <li key={`${c.name}-${c.cc}-${c.admin}`}>
              <button type="button" onClick={() => pick(c)} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-[#FFF4F4]">
                <span className="font-semibold">{c.kind === "country" ? "🌍 " : c.kind === "region" ? "🗺️ " : "📍 "}{c.name}</span>
                <span className="truncate text-xs" style={{ color: "#6B7280" }}>{[c.admin, c.country].filter(Boolean).join(", ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export const LANGS: [string, string][] = [
  ["es", "Español"],
  ["en", "English"],
  ["de", "Deutsch"],
  ["fr", "Français"],
  ["pt", "Português"],
  ["it", "Italiano"],
  ["nl", "Nederlands"],
];
