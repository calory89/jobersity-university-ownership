import { useEffect, useMemo, useRef, useState } from "react";

// Prefijos telefónicos por país (ISO 3166-1 alfa-2). Los nombres salen de Intl.DisplayNames en el idioma del usuario.
const CODES: [string, string][] = [
  ["ES", "34"], ["MX", "52"], ["AR", "54"], ["CO", "57"], ["CL", "56"], ["PE", "51"], ["VE", "58"], ["EC", "593"], ["UY", "598"], ["PY", "595"],
  ["BO", "591"], ["DO", "1"], ["PA", "507"], ["CR", "506"], ["GT", "502"], ["SV", "503"], ["HN", "504"], ["NI", "505"], ["CU", "53"], ["PR", "1"],
  ["US", "1"], ["CA", "1"], ["GB", "44"], ["IE", "353"], ["DK", "45"], ["DE", "49"], ["FR", "33"], ["NL", "31"], ["BE", "32"], ["LU", "352"],
  ["PT", "351"], ["IT", "39"], ["CH", "41"], ["AT", "43"], ["SE", "46"], ["NO", "47"], ["FI", "358"], ["IS", "354"], ["PL", "48"], ["CZ", "420"],
  ["SK", "421"], ["HU", "36"], ["RO", "40"], ["BG", "359"], ["GR", "30"], ["HR", "385"], ["SI", "386"], ["RS", "381"], ["EE", "372"], ["LV", "371"],
  ["LT", "370"], ["UA", "380"], ["TR", "90"], ["CY", "357"], ["MT", "356"], ["MA", "212"], ["DZ", "213"], ["TN", "216"], ["EG", "20"], ["ZA", "27"],
  ["NG", "234"], ["KE", "254"], ["GH", "233"], ["AE", "971"], ["SA", "966"], ["QA", "974"], ["KW", "965"], ["BH", "973"], ["OM", "968"], ["IL", "972"],
  ["IN", "91"], ["PK", "92"], ["BD", "880"], ["LK", "94"], ["NP", "977"], ["CN", "86"], ["HK", "852"], ["TW", "886"], ["JP", "81"], ["KR", "82"],
  ["SG", "65"], ["MY", "60"], ["TH", "66"], ["VN", "84"], ["PH", "63"], ["ID", "62"], ["AU", "61"], ["NZ", "64"], ["BR", "55"], ["RU", "7"],
  ["KZ", "7"], ["GE", "995"], ["AM", "374"], ["AZ", "994"], ["JO", "962"], ["LB", "961"], ["SN", "221"], ["CI", "225"], ["CM", "237"], ["AD", "376"],
];

export const flag = (cc: string) => String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Props = { value: string; onChange: (v: string) => void; country: string; lang: "es" | "en"; className?: string; borderColor: string };

// Teléfono con banderita: el usuario elige país (buscando por nombre o prefijo) y escribe solo su número.
export default function PhoneInput({ value, onChange, country, lang, className = "", borderColor }: Props) {
  const names = useMemo(() => {
    let dn: Intl.DisplayNames | null = null;
    try {
      dn = new Intl.DisplayNames([lang], { type: "region" });
    } catch {
      dn = null;
    }
    return CODES.map(([cc, dial]) => ({ cc, dial, name: (dn && dn.of(cc)) || cc })).sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [lang]);

  // país actual: el que encaja con el prefijo escrito, si no el detectado
  const parse = (v: string) => {
    const m = v.trim().match(/^\+(\d{1,4})\s*(.*)$/);
    if (!m) return { cc: country, num: v.trim() };
    const digits = m[1] + m[2].replace(/\D/g, "");
    const pref = country && CODES.find(([c, d]) => c === country && digits.startsWith(d));
    const best = pref || [...CODES].sort((a, b) => b[1].length - a[1].length).find(([, d]) => digits.startsWith(d));
    if (!best) return { cc: country, num: m[2] };
    return { cc: best[0], num: digits.slice(best[1].length) };
  };
  const init = parse(value);
  const [cc, setCc] = useState(CODES.some(([c]) => c === init.cc) ? init.cc : "ES");
  const [num, setNum] = useState(init.num);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const qRef = useRef<HTMLInputElement>(null);
  const dial = CODES.find(([c]) => c === cc)?.[1] || "34";

  useEffect(() => {
    onChange(`+${dial} ${num}`.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cc, num]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => qRef.current?.focus(), 30);
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const list = useMemo(() => {
    const s = norm(q.replace(/^\+/, "").trim());
    if (!s) return names;
    return names
      .filter((n) => norm(n.name).includes(s) || n.dial.startsWith(s) || n.cc.toLowerCase() === s)
      .sort((a, b) => Number(!norm(b.name).startsWith(s)) - Number(!norm(a.name).startsWith(s)));
  }, [q, names]);

  const pick = (c: string) => {
    setCc(c);
    setOpen(false);
    setQ("");
  };

  return (
    <div ref={box} className={`relative ${className}`}>
      <div className="flex w-full overflow-hidden rounded-xl border bg-white focus-within:border-[#E8192C] focus-within:ring-4 focus-within:ring-[#E8192C]/10" style={{ borderColor }}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex flex-none items-center gap-1.5 border-r px-3 text-[15px] font-semibold"
          style={{ borderColor }}
          aria-label={lang === "es" ? "Elegir país del teléfono" : "Choose phone country"}
          aria-expanded={open}
        >
          <span className="text-xl leading-none">{flag(cc)}</span>
          <span>+{dial}</span>
          <span className="text-[10px] opacity-60">▼</span>
        </button>
        <input
          className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[16px] outline-none placeholder:text-gray-400"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={lang === "es" ? "Tu teléfono (WhatsApp)" : "Your phone (WhatsApp)"}
          value={num}
          onChange={(e) => {
            const v = e.target.value;
            // si pegan el número completo con prefijo, cambiamos el país solo
            if (/^\s*(\+|00)\d/.test(v)) {
              const p = parse(v.replace(/^\s*00/, "+"));
              if (CODES.some(([c]) => c === p.cc)) setCc(p.cc);
              setNum(p.num);
            } else setNum(v.replace(/[^\d\s-]/g, ""));
          }}
          aria-label={lang === "es" ? "Teléfono" : "Phone"}
        />
      </div>
      {open && (
        <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border bg-white shadow-xl" style={{ borderColor }}>
          <input
            ref={qRef}
            className="w-full border-b px-3 py-2.5 text-[16px] outline-none"
            style={{ borderColor }}
            placeholder={lang === "es" ? "Busca tu país o prefijo…" : "Search your country or code…"}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && list[0]) {
                e.preventDefault();
                pick(list[0].cc);
              }
              if (e.key === "Escape") setOpen(false);
            }}
          />
          <ul className="max-h-60 overflow-y-auto py-1" role="listbox">
            {list.length === 0 && <li className="px-3 py-2 text-sm text-gray-500">{lang === "es" ? "Sin resultados" : "No results"}</li>}
            {list.map((n) => (
              <li key={n.cc}>
                <button
                  type="button"
                  onClick={() => pick(n.cc)}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[15px] hover:bg-gray-50"
                  style={n.cc === cc ? { background: "#FFF1F2", fontWeight: 700 } : undefined}
                  role="option"
                  aria-selected={n.cc === cc}
                >
                  <span className="text-xl leading-none">{flag(n.cc)}</span>
                  <span className="min-w-0 flex-1 truncate">{n.name}</span>
                  <span className="text-sm text-gray-500">+{n.dial}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
