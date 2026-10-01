import { useEffect, useRef, useState } from "react";

// Buscador de ciudades de todo el mundo (Open-Meteo, gratis y sin clave).
export type CityHit = { name: string; country: string; cc: string; admin?: string };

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
    const ctl = new AbortController();
    const tm = setTimeout(async () => {
      setBusy(true);
      try {
        const r = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(v)}&count=7&language=${lang}&format=json`,
          { signal: ctl.signal },
        );
        const j = await r.json();
        const seen = new Set<string>();
        const out: CityHit[] = [];
        for (const x of j.results || []) {
          const k = `${x.name}|${x.country_code}`;
          if (seen.has(k)) continue;
          seen.add(k);
          out.push({ name: x.name, country: x.country || x.country_code, cc: String(x.country_code || "").toUpperCase(), admin: x.admin1 });
        }
        setHits(out);
        setOpen(true);
      } catch {
        /* sin red: el usuario puede escribir la ciudad igualmente */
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
        placeholder={lang === "es" ? "🔎 Busca cualquier ciudad del mundo…" : "🔎 Search any city in the world…"}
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
        aria-label={lang === "es" ? "Buscar ciudad" : "Search city"}
        autoComplete="off"
      />
      {busy && <span className="absolute right-4 top-4 h-3 w-3 animate-pulse rounded-full" style={{ background: "#E8192C" }} />}
      {open && hits.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border bg-white text-left shadow-lg" style={{ borderColor: "#ECECEC" }} role="listbox">
          {hits.map((c) => (
            <li key={`${c.name}-${c.cc}-${c.admin}`}>
              <button type="button" onClick={() => pick(c)} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-[#FFF4F4]">
                <span className="font-semibold">{c.name}</span>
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
