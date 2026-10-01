import { useEffect, useRef, useState } from "react";
import { saveLead, uploadCv, utm, leadCount } from "@/lib/jb";

type Step = "start" | "scan" | "email" | "whatsapp" | "where" | "done";
type Plan = "free" | "pro";

const INK = "#0A0F1F";
const NIGHT = "#111836";
const MOON = "#F4EBD0";
const LIME = "#C8F560";
const MUTED = "#9AA3C7";

const SCAN_LINES = [
  "Leyendo tu perfil",
  "Detectando tu puesto ideal y tus habilidades",
  "Buscando ofertas que encajan contigo",
  "Preparando tus primeras aplicaciones",
];

function Stars() {
  const [stars] = useState(() =>
    Array.from({ length: 70 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      s: Math.random() * 1.8 + 0.4,
      d: Math.random() * 4,
    })),
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((st, i) => (
        <span
          key={i}
          className="absolute rounded-full jb-twinkle"
          style={{
            left: `${st.x}%`,
            top: `${st.y}%`,
            width: st.s,
            height: st.s,
            background: MOON,
            animationDelay: `${st.d}s`,
          }}
        />
      ))}
    </div>
  );
}

function Logo() {
  return (
    <a href="/" className="flex items-center gap-2 font-semibold tracking-tight" style={{ color: MOON }}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
        <circle cx="16" cy="16" r="13" fill={MOON} />
        <circle cx="21" cy="12" r="11" fill={INK} />
        <circle cx="12" cy="20" r="2.4" fill={LIME} />
      </svg>
      <span className="text-lg">jobersity</span>
    </a>
  );
}

const btnLime =
  "inline-flex items-center justify-center rounded-full px-6 py-3.5 font-semibold transition hover:brightness-110 active:scale-[.98] disabled:opacity-50";

export default function Index() {
  const [step, setStep] = useState<Step>("start");
  const [plan, setPlan] = useState<Plan>("free");
  const [linkedin, setLinkedin] = useState("");
  const [fileName, setFileName] = useState("");
  const [err, setErr] = useState("");
  const [scanI, setScanI] = useState(0);
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState("+34 ");
  const [mode, setMode] = useState<"remote" | "cities" | "both" | "">("");
  const [cities, setCities] = useState("");
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Jobersity · Entrevistas de trabajo mientras duermes";
    leadCount().then(setCount);
  }, []);

  // animación de escaneo y salto al email
  useEffect(() => {
    if (step !== "scan") return;
    setScanI(0);
    const t = setInterval(() => setScanI((i) => i + 1), 900);
    const end = setTimeout(() => setStep("email"), 900 * SCAN_LINES.length + 300);
    return () => {
      clearInterval(t);
      clearTimeout(end);
    };
  }, [step]);

  useEffect(() => {
    if (step !== "start") flowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [step]);

  const base = () => ({
    plan,
    lang: navigator.language?.slice(0, 5),
    utm: utm(),
    referrer: document.referrer || undefined,
  });

  async function onFile(f?: File | null) {
    setErr("");
    if (!f) return;
    if (!/\.(pdf|docx?|odt|rtf|txt)$/i.test(f.name)) return setErr("Sube tu CV en PDF o Word.");
    if (f.size > 10 * 1024 * 1024) return setErr("Máximo 10 MB.");
    setFileName(f.name);
    setStep("scan");
    const path = await uploadCv(f);
    saveLead({ ...base(), source: "cv", cv_filename: f.name, cv_path: path ?? undefined });
  }

  function onLinkedin(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const v = linkedin.trim();
    if (!/linkedin\.com\/in\/[^/\s]+/i.test(v)) return setErr("Pega la URL de tu perfil: linkedin.com/in/tu-nombre");
    const url = v.startsWith("http") ? v : `https://${v}`;
    setStep("scan");
    saveLead({ ...base(), source: "linkedin", linkedin_url: url });
  }

  async function onEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setErr("Revisa tu email.");
    setErr("");
    setBusy(true);
    await saveLead({ email: email.trim() });
    setBusy(false);
    setStep("whatsapp");
  }

  async function onWa(e: React.FormEvent) {
    e.preventDefault();
    const digits = wa.replace(/[^\d+]/g, "");
    if (digits.replace(/\D/g, "").length < 8) return setErr("Escribe tu número con prefijo, ej. +34 600 000 000");
    setErr("");
    await saveLead({ whatsapp: digits });
    setStep("where");
  }

  async function onWhere(e: React.FormEvent) {
    e.preventDefault();
    if (!mode) return setErr("Elige una opción.");
    if (mode !== "remote" && !cities.trim()) return setErr("Dinos en qué ciudades.");
    setErr("");
    setBusy(true);
    await saveLead({ work_mode: mode, cities: cities.trim() || undefined, target_role: role.trim() || undefined, plan });
    setBusy(false);
    setStep("done");
  }

  function startWith(p: Plan) {
    setPlan(p);
    setStep("start");
    document.getElementById("empezar")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const card = "rounded-3xl border p-6 md:p-8";
  const input =
    "w-full rounded-2xl border bg-transparent px-4 py-3.5 text-base outline-none transition focus:border-[#C8F560]";

  return (
    <div className="min-h-screen" style={{ background: INK, color: MOON, fontFamily: "Inter, system-ui, sans-serif" }}>
      <style>{`
        @keyframes jbTw{0%,100%{opacity:.25}50%{opacity:1}}
        .jb-twinkle{animation:jbTw 3.5s ease-in-out infinite}
        @keyframes jbPulse{0%{box-shadow:0 0 0 0 rgba(200,245,96,.45)}100%{box-shadow:0 0 0 22px rgba(200,245,96,0)}}
        .jb-pulse{animation:jbPulse 1.8s ease-out infinite}
        .jb-serif{font-family:'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.01em}
        .jb-line{border-color:rgba(244,235,208,.14)}
      `}</style>

      {/* NAV */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 md:px-6">
        <Logo />
        <nav className="flex items-center gap-5 text-sm" style={{ color: MUTED }}>
          <a href="#como" className="hidden hover:text-white sm:inline">Cómo funciona</a>
          <a href="#precios" className="hidden hover:text-white sm:inline">Precios</a>
          <button onClick={() => startWith("free")} className="rounded-full px-4 py-2 font-semibold" style={{ background: LIME, color: INK }}>
            Empezar gratis
          </button>
        </nav>
      </header>

      {/* HERO + FLOW */}
      <section className="relative overflow-hidden" style={{ background: `radial-gradient(1200px 600px at 70% -10%, ${NIGHT}, ${INK} 70%)` }}>
        <Stars />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-10 md:grid-cols-[1.1fr_1fr] md:px-6 md:pb-28 md:pt-16">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs jb-line" style={{ color: MUTED }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: LIME }} /> Tu agente de empleo trabaja 24/7
            </p>
            <h1 className="jb-serif text-5xl leading-[1.02] md:text-7xl">
              Consigue entrevistas de trabajo <em style={{ color: LIME }}>mientras duermes.</em>
            </h1>
            <p className="mt-6 max-w-lg text-lg" style={{ color: MUTED }}>
              Sube tu CV o pega tu LinkedIn. En 1 segundo nuestro agente empieza a buscar ofertas que encajan contigo, aplica por ti y te avisa cuando una empresa quiere entrevistarte.
            </p>
            <ul className="mt-8 hidden space-y-2 text-sm md:block" style={{ color: MUTED }}>
              <li>✓ Sin rellenar formularios eternos</li>
              <li>✓ Remoto o en las ciudades que tú elijas</li>
              <li>✓ Plan Pro: 1 entrevista al mes garantizada o te devolvemos el dinero</li>
            </ul>
            {count !== null && count >= 25 && (
              <p className="mt-6 text-sm" style={{ color: MUTED }}>
                <b style={{ color: MOON }}>{count.toLocaleString("es-ES")}</b> personas ya tienen su agente buscando.
              </p>
            )}
          </div>

          <div id="empezar" ref={flowRef} className={`${card} jb-line relative backdrop-blur`} style={{ background: "rgba(17,24,54,.72)" }}>
            {plan === "pro" && step !== "done" && (
              <span className="absolute -top-3 right-6 rounded-full px-3 py-1 text-xs font-bold" style={{ background: LIME, color: INK }}>
                PRO · 65 €/mes
              </span>
            )}

            {step === "start" && (
              <div>
                <h2 className="text-2xl font-semibold">Empieza en 1 segundo</h2>
                <p className="mt-1 text-sm" style={{ color: MUTED }}>Sin registro. Sin tarjeta.</p>
                <button
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    onFile(e.dataTransfer.files?.[0]);
                  }}
                  className="jb-pulse mt-6 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center transition hover:bg-white/5"
                  style={{ borderColor: LIME }}
                >
                  <span className="text-3xl">📄</span>
                  <span className="mt-2 text-lg font-semibold">Sube tu CV</span>
                  <span className="text-sm" style={{ color: MUTED }}>PDF o Word · arrastra o toca aquí</span>
                </button>
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.odt,.rtf,.txt" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                <div className="my-5 flex items-center gap-3 text-xs" style={{ color: MUTED }}>
                  <span className="h-px flex-1" style={{ background: "rgba(244,235,208,.14)" }} /> o <span className="h-px flex-1" style={{ background: "rgba(244,235,208,.14)" }} />
                </div>
                <form onSubmit={onLinkedin} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    className={`${input} jb-line`}
                    placeholder="linkedin.com/in/tu-nombre"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    inputMode="url"
                    autoComplete="url"
                  />
                  <button className={btnLime} style={{ background: LIME, color: INK }}>Buscar</button>
                </form>
              </div>
            )}

            {step === "scan" && (
              <div className="py-4">
                <div className="flex items-center gap-3">
                  <span className="jb-pulse h-3 w-3 rounded-full" style={{ background: LIME }} />
                  <h2 className="text-2xl font-semibold">Estamos encontrando tus entrevistas…</h2>
                </div>
                {fileName && <p className="mt-2 truncate text-sm" style={{ color: MUTED }}>{fileName}</p>}
                <ul className="mt-6 space-y-3">
                  {SCAN_LINES.map((l, i) => (
                    <li key={l} className="flex items-center gap-3 transition" style={{ opacity: i <= scanI ? 1 : 0.25 }}>
                      <span style={{ color: i < scanI ? LIME : MUTED }}>{i < scanI ? "✓" : "•"}</span> {l}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {step === "email" && (
              <form onSubmit={onEmail}>
                <p className="text-sm font-semibold" style={{ color: LIME }}>Tu agente ya está buscando ✓</p>
                <h2 className="mt-2 text-2xl font-semibold">¿A qué email te avisamos cuando una empresa quiera entrevistarte?</h2>
                <input
                  className={`${input} jb-line mt-5`}
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  autoFocus
                />
                <button disabled={busy} className={`${btnLime} mt-4 w-full`} style={{ background: LIME, color: INK }}>
                  Avísame
                </button>
              </form>
            )}

            {step === "whatsapp" && (
              <form onSubmit={onWa}>
                <h2 className="text-2xl font-semibold">¿Y si el email te llega a spam?</h2>
                <p className="mt-2" style={{ color: MUTED }}>
                  Déjanos tu WhatsApp y te escribimos en cuanto haya una entrevista para ti. Nada de spam, solo entrevistas.
                </p>
                <input
                  className={`${input} jb-line mt-5`}
                  type="tel"
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  autoComplete="tel"
                  autoFocus
                />
                <button className={`${btnLime} mt-4 w-full`} style={{ background: LIME, color: INK }}>Sí, avisadme por WhatsApp</button>
                <button type="button" onClick={() => { setErr(""); setStep("where"); }} className="mt-3 w-full text-sm underline" style={{ color: MUTED }}>
                  Mejor solo por email
                </button>
              </form>
            )}

            {step === "where" && (
              <form onSubmit={onWhere}>
                <h2 className="text-2xl font-semibold">¿Dónde quieres trabajar?</h2>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {([
                    ["remote", "🌍 Remoto"],
                    ["cities", "📍 Ciudades"],
                    ["both", "Ambos"],
                  ] as const).map(([k, l]) => (
                    <button
                      type="button"
                      key={k}
                      onClick={() => setMode(k)}
                      className="rounded-2xl border px-2 py-3 text-sm font-semibold transition jb-line"
                      style={mode === k ? { background: LIME, color: INK, borderColor: LIME } : {}}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                {mode && mode !== "remote" && (
                  <input className={`${input} jb-line mt-3`} placeholder="Madrid, Sevilla, Málaga…" value={cities} onChange={(e) => setCities(e.target.value)} />
                )}
                <input className={`${input} jb-line mt-3`} placeholder="Puesto que buscas (opcional)" value={role} onChange={(e) => setRole(e.target.value)} />
                <button disabled={busy} className={`${btnLime} mt-4 w-full`} style={{ background: LIME, color: INK }}>
                  Activar mi agente
                </button>
              </form>
            )}

            {step === "done" && (
              <div className="py-2 text-center">
                <div className="text-5xl">🌙</div>
                <h2 className="mt-3 text-2xl font-semibold">Listo. Ya puedes irte a dormir.</h2>
                <p className="mt-2" style={{ color: MUTED }}>
                  Tu agente está buscando y aplicando por ti. Te avisaremos{wa.replace(/\D/g, "").length >= 8 ? " por email y WhatsApp" : " por email"} en cuanto una empresa quiera entrevistarte.
                </p>
                {plan === "free" ? (
                  <div className="mt-6 rounded-2xl border p-5 text-left jb-line">
                    <p className="font-semibold">¿Lo quieres asegurado?</p>
                    <p className="mt-1 text-sm" style={{ color: MUTED }}>
                      Con Pro aplicamos sin límite y escribimos directamente al recruiter. Si en un mes no tienes al menos 1 entrevista, te devolvemos el dinero.
                    </p>
                    <button
                      onClick={() => { setPlan("pro"); saveLead({ plan: "pro_interest" }); }}
                      className={`${btnLime} mt-4 w-full`}
                      style={{ background: LIME, color: INK }}
                    >
                      Quiero Pro · 65 €/mes
                    </button>
                  </div>
                ) : (
                  <p className="mt-6 rounded-2xl border p-4 text-sm jb-line" style={{ color: MUTED }}>
                    Has elegido <b style={{ color: MOON }}>Pro</b>. Te escribimos en las próximas horas para activarlo.
                  </p>
                )}
              </div>
            )}

            {err && <p className="mt-3 text-sm" style={{ color: "#FF8A80" }}>{err}</p>}
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como" className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <h2 className="jb-serif text-4xl md:text-5xl">Así trabaja tu agente</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ["01", "Te entiende", "Lee tu CV o tu LinkedIn y saca tu puesto ideal, tu experiencia y lo que te diferencia."],
            ["02", "Busca y aplica", "Cada día rastrea ofertas nuevas, aplica a las que encajan y escribe al recruiter en tu nombre."],
            ["03", "Te avisa", "Cuando una empresa quiere entrevistarte, te llega un email y un WhatsApp. Tú solo te presentas."],
          ].map(([n, t, d]) => (
            <div key={n} className={`${card} jb-line`} style={{ background: NIGHT }}>
              <span className="text-sm font-semibold" style={{ color: LIME }}>{n}</span>
              <h3 className="mt-3 text-xl font-semibold">{t}</h3>
              <p className="mt-2" style={{ color: MUTED }}>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRECIOS */}
      <section id="precios" className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
        <h2 className="jb-serif text-4xl md:text-5xl">Precios simples</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className={`${card} jb-line`} style={{ background: NIGHT }}>
            <h3 className="text-xl font-semibold">Gratis</h3>
            <p className="mt-2 text-4xl font-semibold">0 €</p>
            <ul className="mt-6 space-y-2" style={{ color: MUTED }}>
              <li>✓ Tu agente busca ofertas para ti cada día</li>
              <li>✓ Aplica a hasta 10 ofertas al mes</li>
              <li>✓ Avisos por email y WhatsApp</li>
            </ul>
            <button onClick={() => startWith("free")} className={`${btnLime} mt-8 w-full border jb-line`} style={{ color: MOON }}>
              Empezar gratis
            </button>
          </div>
          <div className={`${card} relative`} style={{ background: MOON, color: INK, borderColor: MOON }}>
            <span className="absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-bold" style={{ background: LIME, color: INK }}>
              GARANTIZADO
            </span>
            <h3 className="text-xl font-semibold">Pro</h3>
            <p className="mt-2 text-4xl font-semibold">
              65 € <span className="text-base font-normal opacity-60">/ mes</span>
            </p>
            <ul className="mt-6 space-y-2 opacity-80">
              <li>✓ Aplicaciones ilimitadas</li>
              <li>✓ Email directo al recruiter en tu nombre</li>
              <li>✓ CV y carta adaptados a cada oferta</li>
              <li>✓ Preparación de cada entrevista</li>
              <li className="font-semibold opacity-100">✓ Al menos 1 entrevista al mes o te devolvemos el dinero</li>
            </ul>
            <button onClick={() => startWith("pro")} className={`${btnLime} mt-8 w-full`} style={{ background: INK, color: LIME }}>
              Quiero Pro
            </button>
            <p className="mt-3 text-xs opacity-60">Cancela cuando quieras.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 pb-24 md:px-6">
        <h2 className="jb-serif text-4xl">Preguntas</h2>
        <div className="mt-8 divide-y jb-line">
          {[
            ["¿Aplicáis de verdad en mi nombre?", "Sí. Solo a ofertas que encajan con tu perfil y tus preferencias de ubicación. Nunca a cualquier cosa."],
            ["¿Cómo funciona la garantía Pro?", "Si en un mes de Pro no consigues al menos 1 entrevista, te devolvemos ese mes íntegro. Sin letra pequeña rara."],
            ["¿Qué hacéis con mi CV?", "Lo usamos solo para buscarte trabajo. No lo vendemos ni lo compartimos con nadie que no sea una empresa a la que aplicamos por ti."],
            ["¿Funciona para trabajo remoto?", "Sí. Puedes elegir solo remoto, solo ciudades concretas o ambos."],
          ].map(([q, a]) => (
            <details key={q} className="group py-5 jb-line">
              <summary className="cursor-pointer list-none text-lg font-semibold">{q}</summary>
              <p className="mt-2" style={{ color: MUTED }}>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t jb-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm md:flex-row md:items-center md:px-6" style={{ color: MUTED }}>
          <Logo />
          <div className="flex gap-5">
            <a href="/bootcamp" className="hover:text-white">Bootcamp</a>
            <a href="mailto:hola@jobersity.com" className="hover:text-white">hola@jobersity.com</a>
          </div>
          <span>© {new Date().getFullYear()} Jobersity</span>
        </div>
      </footer>
    </div>
  );
}
