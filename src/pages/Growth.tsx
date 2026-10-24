import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Shell, CopyText, RED, INK, MUTED, LINE, SOFT } from "@/components/Site";
import { setMeta } from "@/lib/seo";
import { DocView } from "@/components/AiTools";
import { aiTool, AiDoc, b2bLead, leadId, profileReady, queueCvForAi, saveLeadSafe, track, uploadCv, utm, cvProblem, CV_ACCEPT } from "@/lib/jb";
import { rememberPanel } from "@/lib/account";
import { setUserData } from "@/lib/analytics";
import { detectCountry, detectLang, Lang } from "@/lib/i18n";
import { CONFIG } from "@/config";

function useLang(forced?: Lang): Lang {
  const [l] = useState<Lang>(() => forced ?? detectLang(detectCountry()));
  return l;
}

const WAIT_TIPS: Record<Lang, string[]> = {
  es: [
    "Un recruiter dedica unos segundos a la primera lectura: lo que va arriba es lo que cuenta.",
    "Los logros con números («+30 % de ventas») pesan más que las tareas («encargado de ventas»).",
    "Adapta el titular del CV al puesto que buscas, no al que tienes.",
    "Quita la foto, la fecha de nacimiento y el DNI si buscas en España o fuera: no suman y pueden restar.",
  ],
  en: [
    "Recruiters skim a CV in seconds on the first pass: what's at the top is what counts.",
    "Achievements with numbers (“+30% sales”) beat duties (“responsible for sales”).",
    "Match your CV headline to the job you want, not the one you have.",
    "Leave out your photo and date of birth: they rarely help and can hurt.",
  ],
};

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
  const [drag, setDrag] = useState(false);
  const [fileName, setFileName] = useState("");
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
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: es ? "Nota de CV de Jobersity" : "Jobersity CV score",
        applicationCategory: "BusinessApplication",
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        url: `https://jobersity.com${es ? "/nota-cv" : "/cv-score"}`,
      },
      { alt: { es: "/nota-cv", en: "/cv-score", "x-default": "/nota-cv" } },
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
    const bad = cvProblem(f, lang);
    if (bad) return setMsg(bad);
    setFileName(f.name);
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
        return setMsg(
          es
            ? "La IA no ha podido leer el texto de tu CV. Suele pasar con PDFs escaneados (una foto del documento): expórtalo de nuevo desde Word o Google Docs como PDF."
            : "Our AI couldn't read the text in your CV. This usually happens with scanned PDFs (a photo of the document): export it again from Word or Google Docs as PDF.",
        );
      }
    }
    setPhase("scoring");
    const d = await aiTool(id, "score", null);
    setDoc(d);
    setPhase(d.status === "done" ? "done" : "error");
    if (d.status !== "done") setMsg(d.error === "limit" ? (es ? "Has hecho muchas notas hoy. Vuelve mañana." : "You've run many scores today. Come back tomorrow.") : es ? "No ha salido bien. Inténtalo de nuevo en un momento." : "That didn't work. Please try again in a moment.");
    else track("cvscore_done", { score: (d.content as { score?: number })?.score });
  }

  async function saveEmail(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setMsg(es ? "Revisa el email: falta algo (p. ej. nombre@gmail.com)." : "Check the email: something's missing (e.g. name@gmail.com).");
    await saveLeadSafe({ email: v, consent: true, last_step: "cv_score_email" });
    setUserData(v);
    track("step_email", { from: "cvscore" });
    rememberPanel(id, v);
    setSaved(true);
    setMsg("");
  }

  const c = doc?.status === "done" ? (doc.content as Record<string, unknown> & { score?: number; verdict?: string }) : null;
  const score = typeof c?.score === "number" ? c.score : null;
  const color = score === null ? INK : score >= 75 ? "#15803D" : score >= 55 ? "#B45309" : RED;
  const tips = WAIT_TIPS[lang];

  return (
    <Shell lang={lang}>
      <div className="mx-auto max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: RED }}>{es ? "Gratis · sin registro · unos 60 segundos" : "Free · no sign-up · about 60 seconds"}</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{es ? "¿Cuánto vale tu CV?" : "How good is your CV?"}</h1>
        <p className="mt-3 text-lg" style={{ color: MUTED }}>
          {es
            ? "La IA lo lee como un recruiter y te da una nota de 0 a 100, lo que ya funciona y 5 cambios concretos para conseguir más entrevistas."
            : "Our AI reads it like a recruiter and gives you a 0-100 score, what already works and 5 concrete changes to land more interviews."}
        </p>

        {phase === "start" && (
          <>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                onFile(e.dataTransfer.files?.[0]);
              }}
              className="mt-8 flex w-full flex-col items-center rounded-3xl border-2 border-dashed px-4 py-12 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ borderColor: RED, background: drag ? "#FFE4E6" : SOFT }}
              aria-describedby="cvs-hint"
            >
              <span className="text-4xl" aria-hidden>📄</span>
              <span className="mt-3 text-xl font-extrabold">{drag ? (es ? "Suelta tu CV aquí" : "Drop your CV here") : es ? "Sube tu CV y mira tu nota" : "Upload your CV and see your score"}</span>
              <span id="cvs-hint" className="mt-1 text-sm" style={{ color: MUTED }}>{es ? "PDF o Word (.docx), hasta 4,5 MB · también vale el PDF de tu LinkedIn" : "PDF or Word (.docx), up to 4.5 MB · your LinkedIn PDF works too"}</span>
            </button>
            <p className="mt-3 text-center text-xs" style={{ color: MUTED }}>{es ? "Tu CV no se publica en ningún sitio ni se comparte con empresas sin tu permiso." : "Your CV isn't published anywhere or shared with companies without your permission."}</p>
          </>
        )}
        <input ref={fileRef} type="file" accept={CV_ACCEPT} className="hidden" aria-label="CV" onChange={(e) => onFile(e.target.files?.[0])} />

        {(phase === "reading" || phase === "scoring") && (
          <div className="mt-8 rounded-3xl border p-6" style={{ borderColor: LINE }} aria-live="polite">
            {fileName && <p className="mb-2 truncate text-sm" style={{ color: MUTED }}>📄 {fileName}</p>}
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
            <p className="mt-4 rounded-xl p-3 text-sm" style={{ background: "#F8FAFC" }}>💡 {tips[Math.floor(secs / 8) % tips.length]}</p>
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
                <span className="absolute inset-0 flex items-center justify-center text-3xl font-extrabold tabular-nums" aria-label={es ? `Nota ${score} de 100` : `Score ${score} out of 100`}>{score}</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: MUTED }}>{es ? "Tu nota" : "Your score"}</p>
                <p className="mt-1 text-lg font-extrabold leading-snug">{c.verdict}</p>
              </div>
            </div>

            <div className="mt-5 rounded-3xl p-6 text-white" style={{ background: INK }}>
              {!saved ? (
                <form onSubmit={saveEmail}>
                  <p className="text-lg font-extrabold">{es ? "¿Quieres que este CV te consiga entrevistas?" : "Want this CV to land you interviews?"}</p>
                  <p className="mt-1 text-sm opacity-85">
                    {es
                      ? "Déjanos tu email: guardamos tu nota en tu panel y tu agente de Jobersity empieza a buscarte ofertas que encajan con este CV. Sin volver a subirlo."
                      : "Leave your email: we save your score in your dashboard and your Jobersity agent starts finding jobs that fit this CV. No need to upload it again."}
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <label className="sr-only" htmlFor="cvs-em">Email</label>
                    <input id="cvs-em" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={es ? "tu@email.com" : "you@email.com"} className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3 text-[16px] text-black outline-none" autoComplete="email" />
                    <button className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Activar mi agente gratis" : "Activate my agent free"}</button>
                  </div>
                  <p className="mt-2 text-xs opacity-75">
                    {es ? "Al continuar aceptas la " : "By continuing you accept the "}
                    <Link to={es ? "/privacidad" : "/privacy"} className="underline">{es ? "privacidad" : "privacy policy"}</Link>
                    {es ? " y los " : " and "}
                    <Link to={es ? "/terminos" : "/terms"} className="underline">{es ? "términos" : "terms"}</Link>.
                  </p>
                </form>
              ) : (
                <div>
                  <p className="text-lg font-extrabold">✓ {es ? "Listo. Tu agente ya está buscando." : "Done. Your agent is already searching."}</p>
                  <p className="mt-1 text-sm opacity-85">{es ? "En tu panel decides si quieres que apliquemos por ti." : "In your dashboard you decide whether we apply for you."}</p>
                  <a href={`/panel/${id}`} className="mt-3 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Ver mi panel →" : "Open my dashboard →"}</a>
                </div>
              )}
            </div>

            <div className="mt-6 rounded-3xl border p-6" style={{ borderColor: LINE }}>
              <DocView content={Object.fromEntries(Object.entries(c).filter(([k]) => k !== "score" && k !== "verdict"))} lang={lang} />
              <p className="mt-4 text-xs" style={{ color: MUTED }}>{es ? "La IA solo usa lo que pone tu CV. Revisa cada sugerencia antes de aplicarla." : "Our AI only uses what's in your CV. Review each suggestion before using it."}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
              <button onClick={() => { setPhase("start"); setDoc(null); setFileName(""); }} className="rounded-lg border px-3 py-2 font-bold" style={{ borderColor: LINE }}>
                {es ? "Sube la versión corregida y compara" : "Upload the fixed version and compare"}
              </button>
              {(score || 0) >= 70 && (
                <>
                  <span className="ml-2 font-bold">{es ? "Compártelo:" : "Share it:"}</span>
                  <a className="rounded-lg px-3 py-2 font-bold text-white" style={{ background: "#1FAF55" }} target="_blank" rel="noopener noreferrer"
                    href={`https://wa.me/?text=${encodeURIComponent(es ? `Mi CV ha sacado un ${score}/100. ¿Y el tuyo? 👉 https://jobersity.com/nota-cv?utm_source=whatsapp&utm_medium=share&utm_campaign=cvscore` : `My CV scored ${score}/100. What about yours? 👉 https://jobersity.com/cv-score?utm_source=whatsapp&utm_medium=share&utm_campaign=cvscore`)}`}>WhatsApp</a>
                  <a className="rounded-lg px-3 py-2 font-bold text-white" style={{ background: "#0A66C2" }} target="_blank" rel="noopener noreferrer"
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(es ? "https://jobersity.com/nota-cv?utm_source=linkedin&utm_medium=share&utm_campaign=cvscore" : "https://jobersity.com/cv-score?utm_source=linkedin&utm_medium=share&utm_campaign=cvscore")}`}>LinkedIn</a>
                </>
              )}
            </div>
          </div>
        )}

        {msg && <p role="alert" className="mt-4 text-sm font-semibold" style={{ color: RED }}>{msg}</p>}
        {phase === "error" && (
          <button onClick={() => { setPhase("start"); setMsg(""); }} className="mt-3 rounded-xl border px-4 py-2 font-bold" style={{ borderColor: LINE }}>{es ? "Probar con otro archivo" : "Try another file"}</button>
        )}

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {(es
            ? [["🔒", "Privado", "Solo lo usamos para darte la nota y, si quieres, buscarte trabajo. Puedes borrarlo cuando quieras."], ["🎯", "Honesto", "La IA no inventa nada: solo usa lo que pone tu CV."], ["⚡", "Rápido", "Sin registro y sin tarjeta. Unos 60 segundos."]]
            : [["🔒", "Private", "We only use it to score it and, if you want, find you a job. Delete it anytime."], ["🎯", "Honest", "Our AI invents nothing: it only uses what's in your CV."], ["⚡", "Fast", "No sign-up, no card. About 60 seconds."]]
          ).map(([i, h, d]) => (
            <div key={h} className="rounded-2xl border p-4" style={{ borderColor: LINE }}>
              <p className="text-2xl" aria-hidden>{i}</p>
              <p className="mt-1 font-extrabold">{h}</p>
              <p className="mt-1 text-sm" style={{ color: MUTED }}>{d}</p>
            </div>
          ))}
        </div>
      </div>
      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-2xl font-extrabold">{es ? "Qué mira la nota de tu CV" : "What your CV score looks at"}</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5" style={{ color: "#374151" }}>
          {(es
            ? ["Claridad en los primeros segundos: titular, resumen y puesto que buscas.", "Logros con cifras frente a listas de tareas.", "Palabras clave de los puestos que buscas, tal como las escriben las ofertas.", "Formato legible para los programas de selección (ATS): texto seleccionable, secciones claras, sin tablas complejas.", "Longitud, huecos sin explicar, faltas y datos de contacto."]
            : ["Clarity in the first seconds: headline, summary and the role you want.", "Achievements with numbers versus task lists.", "Keywords from the roles you want, as job ads write them.", "A format applicant tracking systems (ATS) can read: selectable text, clear sections, no complex tables.", "Length, unexplained gaps, typos and contact details."]
          ).map((x) => <li key={x}>{x}</li>)}
        </ul>
        <p className="mt-3 text-sm" style={{ color: MUTED }}>{es ? "La nota es una guía para mejorar, no un juicio sobre ti. Si subes el mismo CV, la IA puede variar unos puntos; fíjate sobre todo en los cambios que propone." : "The score is a guide to improve, not a judgement of you. The same CV can vary by a few points; focus on the changes it suggests."}</p>
        <Link to={es ? "/guias/como-hacer-un-cv" : "/guides/how-to-write-a-cv"} className="mt-3 inline-block font-bold underline">{es ? "Guía: cómo hacer un CV que consiga entrevistas" : "Guide: how to write a CV that gets interviews"}</Link>
      </section>
    </Shell>
  );
}

// ---------------------------------------------------------------------------
// /empresas · /business — outplacement: la empresa paga Jobersity a quien sale
// ---------------------------------------------------------------------------
const FREEMAIL = /@(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|me|aol|proton(mail)?|gmx|yandex|mail)\.[a-z.]+$/i;

export function Empresas({ forced }: { forced?: Lang }) {
  const lang = useLang(forced);
  const es = lang === "es";
  const [f, setF] = useState({ company: "", name: "", email: "", phone: "", employees: "", message: "" });
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [err, setErr] = useState("");
  const [people, setPeople] = useState(10);
  const [months, setMonths] = useState(3);

  useEffect(() => {
    setMeta(
      es ? "Outplacement con IA para empresas | Jobersity" : "AI outplacement for companies | Jobersity",
      es
        ? `Cuando alguien sale de tu empresa, Jobersity le busca trabajo, le prepara las candidaturas y las entrevistas con IA. Desde ${CONFIG.b2bPriceEur} € por persona y mes. Informe para RR. HH.`
        : `When someone leaves your company, Jobersity finds them a job and preps their applications and interviews with AI. From €${CONFIG.b2bPriceEur} per person per month. HR report included.`,
      es ? "/empresas" : "/business",
      lang,
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: es ? "Outplacement con IA" : "AI outplacement",
        provider: { "@type": "Organization", name: "Jobersity" },
        offers: { "@type": "Offer", price: String(CONFIG.b2bPriceEur), priceCurrency: "EUR", description: es ? "por persona y mes, mínimo 3 meses" : "per person per month, 3-month minimum" },
      },
      { alt: { es: "/empresas", en: "/business", "x-default": "/empresas" } },
    );
    track("view_b2b");
  }, [es, lang]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (f.company.trim().length < 2) {
      setState("err");
      return setErr(es ? "Escribe el nombre de la empresa." : "Enter the company name.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) {
      setState("err");
      return setErr(es ? "Revisa el email: falta algo." : "Check the email: something's missing.");
    }
    if (FREEMAIL.test(f.email.trim())) {
      setState("err");
      return setErr(es ? "Usa tu email de empresa (no Gmail, Hotmail…), así te preparamos la propuesta con los datos de tu empresa." : "Use your company email (not Gmail, Outlook…) so we can prepare the proposal for your company.");
    }
    setState("busy");
    const ok = await b2bLead({ ...f, lang });
    track("b2b_lead", { employees: f.employees });
    setState(ok ? "ok" : "err");
    if (!ok) setErr(es ? "No se ha podido enviar. Escríbenos directamente al email de abajo." : "It couldn't be sent. Email us directly at the address below.");
  }

  const input = "w-full rounded-xl border bg-white px-4 py-3 text-[16px] outline-none focus:border-[#E8192C]";
  const label = "text-sm font-bold";
  const plans = es
    ? [["Por persona", `${CONFIG.b2bPriceEur} €`, "por persona y mes, mínimo 3 meses", ["Agente que busca y aplica cada día", "Asistente IA: entrevista, CV, LinkedIn, sueldo", "Simulacros de entrevista con voz", "Informe mensual para RR. HH."]], ["Plan de salida", "A medida", "para ERE, reestructuraciones y cierres", ["Todo lo anterior para toda la plantilla afectada", "Sesión de bienvenida en remoto", "Panel de seguimiento para la empresa", "Factura a nombre de la empresa"]]]
    : [["Per person", `€${CONFIG.b2bPriceEur}`, "per person per month, 3-month minimum", ["Agent that finds and applies every day", "AI assistant: interview, CV, LinkedIn, salary", "Voice mock interviews", "Monthly HR report"]], ["Exit plan", "Custom", "for layoffs, restructurings and closures", ["Everything above for every affected employee", "Remote welcome session", "Tracking dashboard for the company", "Invoice to the company"]]];
  const total = people * months * CONFIG.b2bPriceEur;
  const fmt = (n: number) => n.toLocaleString(es ? "es-ES" : "en-GB");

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
      <div className="mt-6 flex flex-wrap gap-3">
        <a href="#propuesta" className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Pedir propuesta" : "Request a proposal"}</a>
        {CONFIG.b2bBookingUrl && (
          <a href={CONFIG.b2bBookingUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl border px-5 py-3 font-bold" style={{ borderColor: INK }}>{es ? "Reservar una llamada de 20 min" : "Book a 20-min call"}</a>
        )}
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {plans.map(([h, p, sub, list]) => (
          <div key={String(h)} className="rounded-3xl border p-6" style={{ borderColor: LINE }}>
            <p className="font-extrabold">{String(h)}</p>
            <p className="mt-2 text-4xl font-extrabold">{String(p)}</p>
            <p className="text-sm" style={{ color: MUTED }}>{String(sub)}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {(list as string[]).map((x) => <li key={x} className="flex gap-2"><span style={{ color: RED }} aria-hidden>✓</span>{x}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <section className="mt-8 rounded-3xl p-6" style={{ background: "#F8FAFC" }} aria-labelledby="calc-t">
        <h2 id="calc-t" className="text-xl font-extrabold">{es ? "Calcula el coste" : "Estimate the cost"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>{es ? `Personas: ${people}` : `People: ${people}`}</span>
            <input type="range" min={1} max={200} value={people} onChange={(e) => setPeople(Number(e.target.value))} className="mt-2 w-full" style={{ accentColor: RED }} />
          </label>
          <label className="block">
            <span className={label}>{es ? `Meses: ${months}` : `Months: ${months}`}</span>
            <input type="range" min={3} max={12} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="mt-2 w-full" style={{ accentColor: RED }} />
          </label>
        </div>
        <p className="mt-4 text-3xl font-extrabold tabular-nums">{fmt(total)} €</p>
        <p className="text-sm" style={{ color: MUTED }}>
          {es ? `${people} × ${months} meses × ${CONFIG.b2bPriceEur} €. Sin IVA. Para más de 20 personas preparamos un precio de plan de salida.` : `${people} × ${months} months × €${CONFIG.b2bPriceEur}. Excl. VAT. For more than 20 people we quote an exit-plan price.`}
        </p>
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.1fr]">
        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold">{es ? "Por qué funciona" : "Why it works"}</h2>
          <ul className="mt-4 space-y-3">
            {(es
              ? ["Miles de ofertas nuevas cada día de portales de empleo y de las webs de empleo de las propias empresas.", "Cada candidatura se prepara para esa oferta, sin inventar nada.", "La persona practica la entrevista con IA antes de hacerla.", "Ves el avance sin ver datos privados: ofertas, candidaturas y entrevistas por mes."]
              : ["Thousands of new jobs every day from job boards and companies' own career pages.", "Every application is tailored to that job, with nothing invented.", "People rehearse the interview with AI before doing it.", "You see progress without private data: jobs, applications and interviews per month."]
            ).map((x) => <li key={x} className="flex gap-3"><span className="mt-0.5 font-extrabold" style={{ color: RED }} aria-hidden>→</span><span>{x}</span></li>)}
          </ul>
          <h2 className="mt-8 text-xl font-extrabold">{es ? "Privacidad del empleado" : "Employee privacy"}</h2>
          <p className="mt-2 text-sm" style={{ color: MUTED }}>
            {es
              ? "La empresa solo ve cifras agregadas (ofertas, candidaturas y entrevistas por mes). El CV, las empresas a las que aplica cada persona y sus conversaciones son suyos. Cada persona da su propio consentimiento y puede borrar sus datos cuando quiera."
              : "The company only sees aggregate figures (jobs, applications and interviews per month). Each person's CV, the companies they apply to and their conversations stay theirs. Each person gives their own consent and can delete their data anytime."}
          </p>
          {es && (
            <>
              <h2 className="mt-8 text-xl font-extrabold">Despidos colectivos en España</h2>
              <p className="mt-2 text-sm" style={{ color: MUTED }}>
                En un despido colectivo que afecte a más de 50 personas, el Estatuto de los Trabajadores (art. 51.10) obliga a ofrecer un plan de recolocación externa de al menos 6 meses con una empresa autorizada. Jobersity puede complementar ese plan con el agente y el asistente de IA para cada persona; pregúntanos cómo encaja en el tuyo.
              </p>
            </>
          )}
        </div>
        <form id="propuesta" onSubmit={send} className="scroll-mt-24 rounded-3xl border p-6" style={{ borderColor: LINE }} noValidate>
          {state === "ok" ? (
            <div className="py-6 text-center" role="status">
              <p className="text-2xl" aria-hidden>✅</p>
              <p className="mt-2 text-lg font-extrabold">{es ? "Recibido. Te escribimos en 1 día laborable." : "Got it. We'll get back to you within 1 working day."}</p>
              {CONFIG.b2bBookingUrl && <a href={CONFIG.b2bBookingUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: INK }}>{es ? "O reserva ya una llamada" : "Or book a call now"}</a>}
            </div>
          ) : (
            <>
              <p className="text-lg font-extrabold">{es ? "Pide una propuesta" : "Request a proposal"}</p>
              <div className="mt-4 grid gap-3">
                <label className="block"><span className={label}>{es ? "Empresa" : "Company"}</span><input id="b2b-company" className={`${input} mt-1`} style={{ borderColor: LINE }} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} autoComplete="organization" /></label>
                <label className="block"><span className={label}>{es ? "Tu nombre y cargo" : "Your name and role"}</span><input id="b2b-name" className={`${input} mt-1`} style={{ borderColor: LINE }} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
                <label className="block"><span className={label}>{es ? "Email de trabajo" : "Work email"}</span><input id="b2b-email" type="email" inputMode="email" className={`${input} mt-1`} style={{ borderColor: LINE }} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
                <label className="block"><span className={label}>{es ? "Teléfono (opcional)" : "Phone (optional)"}</span><input id="b2b-phone" type="tel" inputMode="tel" className={`${input} mt-1`} style={{ borderColor: LINE }} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" /></label>
                <label className="block"><span className={label}>{es ? "¿Cuántas personas salen?" : "How many people are leaving?"}</span>
                  <select id="b2b-emp" className={`${input} mt-1`} style={{ borderColor: LINE }} value={f.employees} onChange={(e) => setF({ ...f, employees: e.target.value })}>
                    <option value="">{es ? "Elige" : "Choose"}</option>
                    {["1-5", "6-20", "21-100", "100+"].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label className="block"><span className={label}>{es ? "Qué necesitas (opcional)" : "What you need (optional)"}</span><textarea id="b2b-msg" rows={3} className={`${input} mt-1`} style={{ borderColor: LINE }} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
              </div>
              {err && <p className="mt-2 text-sm font-semibold" style={{ color: RED }} role="alert">{err}</p>}
              <button disabled={state === "busy"} className="mt-4 w-full rounded-xl px-5 py-3.5 font-bold text-white disabled:opacity-60" style={{ background: RED }}>{state === "busy" ? (es ? "Enviando…" : "Sending…") : es ? "Enviar" : "Send"}</button>
              <p className="mt-3 text-xs" style={{ color: MUTED }}>
                Equinox Investment Group LLC · <CopyText text={CONFIG.contactEmail} lang={lang} />
              </p>
            </>
          )}
        </form>
      </div>
    </Shell>
  );
}
