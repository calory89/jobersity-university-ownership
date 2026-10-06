import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Shell, setMeta } from "@/pages/Jobs";
import { DocView } from "@/components/AiTools";
import { aiTool, AiDoc, b2bLead, leadId, profileReady, queueCvForAi, saveLeadSafe, track, uploadCv, utm } from "@/lib/jb";
import { detectCountry, detectLang, Lang } from "@/lib/i18n";

const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#ECECEC";
const SOFT = "#FFF4F4";

function useLang(forced?: Lang): Lang {
  const [l] = useState<Lang>(() => forced ?? detectLang(detectCountry()));
  return l;
}

// ---------------------------------------------------------------------------
// /nota-cv · /cv-score — herramienta gratis "¿Cuánto vale tu CV?" (gancho para anuncios y redes)
// ---------------------------------------------------------------------------
type Phase = "start" | "reading" | "scoring" | "done" | "error";

export function CvScore({ forced }: { forced?: Lang }) {
  const lang = useLang(forced);
  const es = lang === "es";
  const [phase, setPhase] = useState<Phase>("start");
  const [doc, setDoc] = useState<AiDoc | null>(null);
  const [secs, setSecs] = useState(0);
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const id = leadId();

  useEffect(() => {
    setMeta(
      es ? "¿Cuánto vale tu CV? Nota gratis con IA en 1 minuto | Jobersity" : "How good is your CV? Free AI score in 1 minute | Jobersity",
      es
        ? "Sube tu CV y la IA te da una nota de 0 a 100, tus puntos fuertes, 5 cambios concretos para conseguir más entrevistas y tu titular de LinkedIn reescrito. Gratis y sin registro."
        : "Upload your CV and our AI gives you a 0-100 score, your strengths, 5 concrete changes to get more interviews and a rewritten LinkedIn headline. Free, no sign-up.",
      es ? "/nota-cv" : "/cv-score",
      lang,
    );
    track("view_cvscore");
  }, [es, lang]);

  useEffect(() => {
    if (phase !== "reading" && phase !== "scoring") return;
    const iv = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [phase]);

  async function onFile(f?: File | null) {
    setMsg("");
    if (!f) return;
    if (!/\.(pdf|docx|txt)$/i.test(f.name)) return setMsg(es ? "Sube tu CV en PDF o Word (.docx)." : "Upload your CV as PDF or Word (.docx).");
    if (f.size > 4_500_000) return setMsg(es ? "Máximo 4,5 MB." : "4.5 MB max.");
    setPhase("reading");
    setSecs(0);
    track("cvscore_upload");
    const path = await uploadCv(f, id);
    await saveLeadSafe({ source: "cv_score", cv_filename: f.name, cv_path: path ?? undefined, lang, country: detectCountry(), utm: utm(), referrer: document.referrer || undefined, last_step: "cv_score" });
    const ok = await queueCvForAi(f, id);
    if (!ok) {
      setPhase("error");
      return setMsg(es ? "No hemos podido leer ese archivo. Prueba con un PDF." : "We couldn't read that file. Try a PDF.");
    }
    // la IA lee el CV en segundo plano (≈1 min); luego pedimos la nota
    for (let k = 0; k < 60; k++) {
      await new Promise((r) => setTimeout(r, 3000));
      const p = await profileReady(id);
      if (p?.ready) break;
      if (p?.failed) {
        setPhase("error");
        return setMsg(es ? "La IA no ha podido leer tu CV. Prueba con otro PDF (que no sea una imagen escaneada)." : "Our AI couldn't read your CV. Try another PDF (not a scanned image).");
      }
    }
    setPhase("scoring");
    const d = await aiTool(id, "score", null);
    setDoc(d);
    setPhase(d.status === "done" ? "done" : "error");
    if (d.status !== "done") setMsg(es ? "No ha salido bien. Inténtalo de nuevo en un momento." : "That didn't work. Please try again in a moment.");
    else track("cvscore_done", { score: (d.content as { score?: number })?.score });
  }

  async function saveEmail(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setMsg(es ? "Revisa tu email." : "Check your email.");
    await saveLeadSafe({ email: v, consent: true, last_step: "cv_score_email" });
    track("step_email", { from: "cvscore" });
    setSaved(true);
  }

  const c = doc?.status === "done" ? (doc.content as Record<string, unknown> & { score?: number; verdict?: string }) : null;
  const score = typeof c?.score === "number" ? c.score : null;
  const color = score === null ? INK : score >= 75 ? "#16A34A" : score >= 55 ? "#D97706" : RED;

  return (
    <Shell lang={lang}>
      <div className="mx-auto max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: RED }}>{es ? "Gratis · sin registro · 1 minuto" : "Free · no sign-up · 1 minute"}</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{es ? "¿Cuánto vale tu CV?" : "How good is your CV?"}</h1>
        <p className="mt-3 text-lg" style={{ color: MUTED }}>
          {es
            ? "La IA lo lee como un recruiter y te da una nota de 0 a 100, lo que ya funciona y 5 cambios concretos para conseguir más entrevistas."
            : "Our AI reads it like a recruiter and gives you a 0-100 score, what already works and 5 concrete changes to land more interviews."}
        </p>

        {phase === "start" && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFile(e.dataTransfer.files?.[0]);
            }}
            className="mt-8 flex w-full flex-col items-center rounded-3xl border-2 border-dashed px-4 py-12 text-center"
            style={{ borderColor: RED, background: SOFT }}
          >
            <span className="text-4xl" aria-hidden>📄</span>
            <span className="mt-3 text-xl font-extrabold">{es ? "Sube tu CV y mira tu nota" : "Upload your CV and see your score"}</span>
            <span className="mt-1 text-sm" style={{ color: MUTED }}>{es ? "PDF o Word · también vale el PDF de tu LinkedIn" : "PDF or Word · your LinkedIn PDF works too"}</span>
          </button>
        )}
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" className="hidden" aria-label="CV" onChange={(e) => onFile(e.target.files?.[0])} />

        {(phase === "reading" || phase === "scoring") && (
          <div className="mt-8 rounded-3xl border p-6" style={{ borderColor: LINE }} aria-live="polite">
            {[
              [es ? "Subiendo tu CV" : "Uploading your CV", true],
              [es ? "La IA está leyendo tu experiencia" : "Our AI is reading your experience", phase === "scoring"],
              [es ? "Calculando tu nota y tus mejoras" : "Working out your score and fixes", false],
            ].map(([l, done], k) => (
              <p key={k} className="flex items-center gap-3 py-1.5 font-semibold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold" style={done ? { background: RED, color: "#fff" } : { background: LINE, color: MUTED }}>{done ? "✓" : k + 1}</span>
                {String(l)}
              </p>
            ))}
            <p className="mt-3 text-sm" style={{ color: MUTED }}>{es ? `Suele tardar entre 30 y 90 segundos · ${secs} s` : `Usually 30-90 seconds · ${secs}s`}</p>
          </div>
        )}

        {phase === "done" && c && (
          <div className="mt-8">
            <div className="flex items-center gap-5 rounded-3xl border p-6" style={{ borderColor: LINE }}>
              <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90" aria-hidden>
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke={LINE} strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke={color} strokeWidth="3" strokeDasharray={`${((score || 0) / 100) * 97.4} 97.4`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-3xl font-extrabold tabular-nums">{score}</span>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: MUTED }}>{es ? "Tu nota" : "Your score"}</p>
                <p className="mt-1 text-lg font-extrabold leading-snug">{c.verdict}</p>
              </div>
            </div>

            <div className="mt-5 rounded-3xl p-6 text-white" style={{ background: INK }}>
              {!saved ? (
                <form onSubmit={saveEmail}>
                  <p className="text-lg font-extrabold">{es ? "¿Quieres que tu CV consiga entrevistas solo?" : "Want your CV to land interviews on its own?"}</p>
                  <p className="mt-1 text-sm opacity-80">
                    {es ? "Déjanos tu email: guardamos tu nota y tu agente de Jobersity empieza a buscarte ofertas que encajan con este CV." : "Leave your email: we save your score and your Jobersity agent starts finding jobs that fit this CV."}
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <label className="sr-only" htmlFor="cvs-em">Email</label>
                    <input id="cvs-em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={es ? "tu@email.com" : "you@email.com"} className="min-w-0 flex-1 rounded-xl px-4 py-3 text-[16px] text-black outline-none" autoComplete="email" />
                    <button className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Activar mi agente gratis" : "Activate my agent free"}</button>
                  </div>
                  <p className="mt-2 text-xs opacity-70">
                    {es ? "Al continuar aceptas la " : "By continuing you accept the "}
                    <Link to="/privacy" className="underline">{es ? "privacidad" : "privacy policy"}</Link>
                    {es ? " y los " : " and "}
                    <Link to="/terms" className="underline">{es ? "términos" : "terms"}</Link>.
                  </p>
                </form>
              ) : (
                <div>
                  <p className="text-lg font-extrabold">✓ {es ? "Listo. Tu agente ya está buscando." : "Done. Your agent is already searching."}</p>
                  <a href={`/panel/${id}`} className="mt-3 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Ver mi panel →" : "Open my dashboard →"}</a>
                </div>
              )}
            </div>

            <div className="mt-6 rounded-3xl border p-6" style={{ borderColor: LINE }}>
              <DocView content={Object.fromEntries(Object.entries(c).filter(([k]) => k !== "score" && k !== "verdict"))} lang={lang} />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-bold">{es ? "Compártelo:" : "Share it:"}</span>
              <a className="rounded-lg px-3 py-2 font-bold text-white" style={{ background: "#1FAF55" }} target="_blank" rel="noopener noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(es ? `Mi CV ha sacado un ${score}/100 😅 ¿Y el tuyo? 👉 https://jobersity.com/nota-cv` : `My CV scored ${score}/100 😅 What about yours? 👉 https://jobersity.com/cv-score`)}`}>WhatsApp</a>
              <a className="rounded-lg px-3 py-2 font-bold text-white" style={{ background: "#0A66C2" }} target="_blank" rel="noopener noreferrer"
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(es ? "https://jobersity.com/nota-cv" : "https://jobersity.com/cv-score")}`}>LinkedIn</a>
            </div>
          </div>
        )}

        {msg && <p role="alert" className="mt-4 text-sm font-semibold" style={{ color: RED }}>{msg}</p>}
        {phase === "error" && (
          <button onClick={() => { setPhase("start"); setMsg(""); }} className="mt-3 rounded-xl border px-4 py-2 font-bold" style={{ borderColor: LINE }}>{es ? "Probar otra vez" : "Try again"}</button>
        )}

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {(es
            ? [["🔒", "Privado", "Solo lo usamos para darte la nota y, si quieres, buscarte trabajo. Puedes borrarlo cuando quieras."], ["🎯", "Honesto", "La IA no inventa nada: solo usa lo que pone tu CV."], ["⚡", "1 minuto", "Sin registro y sin tarjeta."]]
            : [["🔒", "Private", "We only use it to score it and, if you want, find you a job. Delete it anytime."], ["🎯", "Honest", "Our AI invents nothing: it only uses what's in your CV."], ["⚡", "1 minute", "No sign-up, no card."]]
          ).map(([i, h, d]) => (
            <div key={h} className="rounded-2xl border p-4" style={{ borderColor: LINE }}>
              <p className="text-2xl" aria-hidden>{i}</p>
              <p className="mt-1 font-extrabold">{h}</p>
              <p className="mt-1 text-sm" style={{ color: MUTED }}>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------------------
// /empresas · /business — outplacement: la empresa paga Jobersity a quien sale
// ---------------------------------------------------------------------------
export function Empresas({ forced }: { forced?: Lang }) {
  const lang = useLang(forced);
  const es = lang === "es";
  const [f, setF] = useState({ company: "", name: "", email: "", phone: "", employees: "", message: "" });
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");

  useEffect(() => {
    setMeta(
      es ? "Outplacement con IA para empresas | Jobersity" : "AI outplacement for companies | Jobersity",
      es
        ? "Cuando alguien sale de tu empresa, Jobersity le busca trabajo, le prepara las candidaturas y las entrevistas con IA. Desde 99 € por persona y mes. Informe para RR. HH."
        : "When someone leaves your company, Jobersity finds them a job and preps their applications and interviews with AI. From €99 per person per month. HR report included.",
      es ? "/empresas" : "/business",
      lang,
    );
    track("view_b2b");
  }, [es, lang]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()) || f.company.trim().length < 2) return setState("err");
    setState("busy");
    const ok = await b2bLead({ ...f, lang });
    track("b2b_lead", { employees: f.employees });
    setState(ok ? "ok" : "err");
  }

  const input = "w-full rounded-xl border bg-white px-4 py-3 text-[16px] outline-none focus:border-[#E8192C]";
  const plans = es
    ? [["Por persona", "99 €", "por persona y mes, mínimo 3 meses", ["Agente que busca y aplica cada día", "Asistente IA: entrevista, CV, LinkedIn, sueldo", "Simulacros de entrevista con voz", "Informe mensual para RR. HH."]], ["Plan de salida", "A medida", "para ERE, reestructuraciones y cierres", ["Todo lo anterior para toda la plantilla afectada", "Sesión de bienvenida en remoto", "Panel de seguimiento para la empresa", "Factura a nombre de la empresa"]]]
    : [["Per person", "€99", "per person per month, 3-month minimum", ["Agent that finds and applies every day", "AI assistant: interview, CV, LinkedIn, salary", "Voice mock interviews", "Monthly HR report"]], ["Exit plan", "Custom", "for layoffs, restructurings and closures", ["Everything above for every affected employee", "Remote welcome session", "Tracking dashboard for the company", "Invoice to the company"]]];

  return (
    <Shell lang={lang}>
      <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: RED }}>{es ? "Para empresas y RR. HH." : "For companies and HR"}</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
        {es ? "Cuando alguien sale de tu empresa, que encuentre trabajo rápido." : "When someone leaves your company, help them land fast."}
      </h1>
      <p className="mt-4 max-w-2xl text-lg" style={{ color: MUTED }}>
        {es
          ? "Outplacement con IA: cada persona tiene un agente que le busca ofertas, prepara sus candidaturas y sus entrevistas. Tú cuidas tu marca empleadora y recibes un informe mensual."
          : "AI outplacement: each person gets an agent that finds jobs, prepares their applications and their interviews. You protect your employer brand and get a monthly report."}
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {plans.map(([h, p, sub, list]) => (
          <div key={String(h)} className="rounded-3xl border p-6" style={{ borderColor: LINE }}>
            <p className="font-extrabold">{String(h)}</p>
            <p className="mt-2 text-4xl font-extrabold">{String(p)}</p>
            <p className="text-sm" style={{ color: MUTED }}>{String(sub)}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {(list as string[]).map((x) => <li key={x} className="flex gap-2"><span style={{ color: RED }}>✓</span>{x}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="text-2xl font-extrabold">{es ? "Por qué funciona" : "Why it works"}</h2>
          <ul className="mt-4 space-y-3">
            {(es
              ? ["Miles de ofertas nuevas cada día de las webs de empleo de las propias empresas.", "Cada candidatura se prepara para esa oferta, sin inventar nada.", "La persona practica la entrevista con IA antes de hacerla.", "Ves el avance sin ver datos privados: ofertas, candidaturas y entrevistas por mes."]
              : ["Thousands of new jobs every day from companies' own career pages.", "Every application is tailored to that job, with nothing invented.", "People rehearse the interview with AI before doing it.", "You see progress without private data: jobs, applications and interviews per month."]
            ).map((x) => <li key={x} className="flex gap-3"><span className="mt-0.5 font-extrabold" style={{ color: RED }}>→</span><span>{x}</span></li>)}
          </ul>
        </div>
        <form onSubmit={send} className="rounded-3xl border p-6" style={{ borderColor: LINE }}>
          {state === "ok" ? (
            <div className="py-6 text-center">
              <p className="text-2xl">✅</p>
              <p className="mt-2 text-lg font-extrabold">{es ? "Recibido. Te escribimos en 24 horas." : "Got it. We'll get back to you within 24 hours."}</p>
            </div>
          ) : (
            <>
              <p className="text-lg font-extrabold">{es ? "Pide una propuesta" : "Request a proposal"}</p>
              <div className="mt-4 grid gap-2.5">
                <input aria-label="empresa" className={input} style={{ borderColor: LINE }} placeholder={es ? "Empresa" : "Company"} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} />
                <input aria-label="nombre" className={input} style={{ borderColor: LINE }} placeholder={es ? "Tu nombre y cargo" : "Your name and role"} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
                <input aria-label="email" type="email" className={input} style={{ borderColor: LINE }} placeholder={es ? "Email de trabajo" : "Work email"} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
                <input aria-label="teléfono" type="tel" className={input} style={{ borderColor: LINE }} placeholder={es ? "Teléfono (opcional)" : "Phone (optional)"} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
                <select aria-label="personas" className={input} style={{ borderColor: LINE }} value={f.employees} onChange={(e) => setF({ ...f, employees: e.target.value })}>
                  <option value="">{es ? "¿Cuántas personas salen?" : "How many people are leaving?"}</option>
                  {["1-5", "6-20", "21-100", "100+"].map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
                <textarea aria-label="mensaje" rows={3} className={input} style={{ borderColor: LINE }} placeholder={es ? "Cuéntanos qué necesitas (opcional)" : "Tell us what you need (optional)"} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
              </div>
              {state === "err" && <p className="mt-2 text-sm font-semibold" style={{ color: RED }}>{es ? "Revisa la empresa y el email." : "Check the company and the email."}</p>}
              <button disabled={state === "busy"} className="mt-4 w-full rounded-xl px-5 py-3.5 font-bold text-white disabled:opacity-60" style={{ background: RED }}>{state === "busy" ? "…" : es ? "Enviar" : "Send"}</button>
              <p className="mt-2 text-xs" style={{ color: MUTED }}>Equinox Investment Group LLC · hello@jobersity.com</p>
            </>
          )}
        </form>
      </div>
    </Shell>
  );
}
