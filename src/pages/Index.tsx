import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { saveLeadSafe, uploadCv, utm, leadCount, flushPending, leadId, queueCvForAi, publicStats, firstMatches, track, profilePreview, searchJobs, ProfilePreview, PubJob, linkedinRequest, linkedinStatus, cvProblem, CV_ACCEPT } from "@/lib/jb";
import DemoSearch from "@/components/DemoSearch";
import PhoneInput from "@/components/PhoneInput";
import { SiteFooter } from "@/components/Site";
import { T, Lang, detectCountry, detectLang, emailSuggestion, isDisposable, DIAL, CITIES } from "@/lib/i18n";
import { setMeta } from "@/lib/seo";
import { myPanelId, rememberPanel } from "@/lib/account";
import { proCheckoutUrl, billingNote } from "@/lib/pay";
import { setUserData } from "@/lib/analytics";
import { CONFIG } from "@/config";
import CitySearch, { LANGS } from "@/components/CitySearch";

type Step = "start" | "contact" | "predict" | "done";
type Plan = "free" | "pro";
type Mode = "remote" | "cities" | "both" | "";

const RED = "#E8192C";
const RED_DARK = "#C4111F";
const INK = "#111827";
const MUTED = "#5B6472";
const LINE = "#E5E7EB";
const SOFT = "#FFF4F4";

const FLOW_KEY = "jb_flow_v3";
const NUMBERED: Step[] = ["contact", "predict"];

// "Spanish (native)" -> "es" para preseleccionar idiomas del CV
const LANG_RX: [RegExp, string][] = [[/span|espa|castell/i, "es"], [/engl|ingl/i, "en"], [/germ|deut|alem/i, "de"], [/fren|fran/i, "fr"], [/portu/i, "pt"], [/ital/i, "it"], [/dutch|neder|holand/i, "nl"], [/dan|dansk/i, "da"], [/pol/i, "pl"], [/swed|svens|sueco/i, "sv"]];
function langCodes(xs?: string[] | null): string[] {
  const out = new Set<string>();
  (xs || []).forEach((x) => LANG_RX.forEach(([rx, c]) => rx.test(x) && out.add(c)));
  return [...out];
}

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <a href="/" onClick={onClick} className="flex items-center gap-2 text-[19px] font-extrabold tracking-tight" style={{ color: INK }} aria-label="Jobersity">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill={RED} />
        <path d="M21.5 9.5a8 8 0 1 0 1.6 11.3A6.4 6.4 0 0 1 21.5 9.5z" fill="#fff" />
      </svg>
      jobersity
    </a>
  );
}

function loadFlow(): Record<string, unknown> {
  try {
    return JSON.parse(localStorage.getItem(FLOW_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function Index({ forced }: { forced?: Lang }) {
  const country = useMemo(() => detectCountry(), []);
  const [lang, setLang] = useState<Lang>(() => forced ?? detectLang(country));
  const t = T[lang];
  const saved = useMemo(loadFlow, []);

  const [step, setStep] = useState<Step>(["contact", "predict", "done"].includes(saved.step as string) ? (saved.step as Step) : "start");
  const [plan, setPlan] = useState<Plan>(() => {
    try {
      if (new URLSearchParams(window.location.search).get("plan") === "pro") return "pro";
    } catch {
      /* nada */
    }
    return (saved.plan as Plan) || "free";
  });
  const [panelId, setPanelId] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [linkedin, setLinkedin] = useState("");
  const [fileName, setFileName] = useState((saved.fileName as string) || "");
  const [err, setErr] = useState("");
  const [scanI, setScanI] = useState(0);
  const [name, setName] = useState((saved.name as string) || "");
  const [source, setSource] = useState<"cv" | "linkedin" | "">((saved.source as "cv" | "linkedin") || "");
  const [pv, setPv] = useState<ProfilePreview | null>(null);
  const [waited, setWaited] = useState(false);
  const [picked, setPicked] = useState<string[]>(Array.isArray(saved.picked) ? (saved.picked as string[]) : []);
  const [preview, setPreview] = useState<PubJob[] | null>(null);
  const [liOk, setLiOk] = useState(Boolean(saved.liOk));
  const [pollKey, setPollKey] = useState(0);
  const [pasted, setPasted] = useState("");
  const [email, setEmail] = useState((saved.email as string) || "");
  const [wa, setWa] = useState((saved.wa as string) || `${DIAL[country] || "+34"} `);
  const [waGiven, setWaGiven] = useState(Boolean(saved.waGiven));
  const [mode, setMode] = useState<Mode>(() => {
    try {
      const m = new URLSearchParams(window.location.search).get("mode");
      if (m === "remote" || m === "cities" || m === "both") return m;
    } catch {
      /* nada */
    }
    return (saved.mode as Mode) || "";
  });
  const [cities, setCities] = useState((saved.cities as string) || "");
  const [role, setRole] = useState(() => {
    try {
      const r = new URLSearchParams(window.location.search).get("role");
      if (r) return r.slice(0, 80);
    } catch {
      /* nada */
    }
    return (saved.role as string) || "";
  });
  const [seniority, setSeniority] = useState((saved.seniority as string) || "");
  const [langs, setLangs] = useState<string[]>(() => (Array.isArray(saved.langs) ? (saved.langs as string[]) : lang === "en" ? ["en"] : ["es", "en"]));
  const [cityCc, setCityCc] = useState((saved.cityCc as string) || "");
  const [minSal, setMinSal] = useState<number>(typeof saved.minSal === "number" ? (saved.minSal as number) : 0);
  const [tipI, setTipI] = useState(0);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [stats, setStats] = useState<{ jobs: number; companies: number; spain: number } | null>(null);
  const [first, setFirst] = useState<{ title: string; company: string; location: string; score: number; remote: boolean }[] | null>(null);
  const [proAsked, setProAsked] = useState(Boolean(saved.proAsked));
  const [copied, setCopied] = useState(false);
  const [flowVisible, setFlowVisible] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // idioma: título, descripción y <html lang>
  useEffect(() => {
    const path = window.location.pathname === "/" ? "/" : lang === "es" ? "/es" : "/en";
    setMeta(
      lang === "es" ? "Jobersity · Entrevistas de trabajo mientras duermes" : "Jobersity · Land job interviews while you sleep",
      t.sub,
      path,
      lang,
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      { alt: { es: "/es", en: "/en", "x-default": "/" } },
    );
    try {
      localStorage.setItem("jb_lang", lang);
    } catch {
      /* nada */
    }
  }, [lang, t.sub, t.faq]);

  useEffect(() => {
    setPanelId(myPanelId());
    leadCount().then(setCount);
    publicStats().then(setStats);
    flushPending();
    track("view_home", { ref: utm().ref, src: utm().utm_source });
    if (window.location.hash === "#empezar") setTimeout(() => document.getElementById("empezar")?.scrollIntoView({ block: "center" }), 300);
  }, []);

  // guardar progreso para retomar
  useEffect(() => {
    try {
      localStorage.setItem(FLOW_KEY, JSON.stringify({ step, plan, fileName, email, wa, waGiven, mode, cities, role, seniority, proAsked, langs, cityCc, name, source, picked, liOk, minSal }));
    } catch {
      /* nada */
    }
  }, [step, plan, fileName, email, wa, waGiven, mode, cities, role, seniority, proAsked, langs, cityCc, name, source, picked, liOk, minSal]);

  // al terminar el alta, enseñar las primeras ofertas en cuanto el motor las encuentra (se busca en segundo plano)
  useEffect(() => {
    if (step !== "done") return;
    let stop = false;
    let tries = 0;
    const tick = async () => {
      if (stop) return;
      const m = await firstMatches(leadId());
      if (m.length) return setFirst(m);
      if (++tries < 24) setTimeout(tick, 5000);
    };
    tick();
    return () => {
      stop = true;
    };
  }, [step]);

  // paso 3: la IA lee el CV en segundo plano; mientras, animación de lectura. Cuando está, rellenamos lo que busca.
  useEffect(() => {
    if (step !== "predict") return;
    let stop = false;
    let tries = 0;
    setScanI(0);
    const iv = setInterval(() => setScanI((i) => Math.min(i + 1, 3)), 1400);
    const iv2 = setInterval(() => setTipI((i) => i + 1), 3200);
    const apply = (d: ProfilePreview) => {
      setPv(d);
      if (d.ready) {
        const rs = (d.roles || []).slice(0, 6);
        setPicked((cur) => (cur.length ? cur : rs.slice(0, 3)));
        if (d.seniority && !seniority) setSeniority(d.seniority);
        const lc = langCodes(d.languages);
        if (lc.length) setLangs((cur) => Array.from(new Set([...lc, ...cur])).slice(0, 6));
        const city = (d.location || "").split(/[,(]/)[0].trim();
        if (!mode) setMode(city && !/remot/i.test(city) ? "both" : "remote");
        if (city && !cities && !/remot/i.test(city)) setCities(city);
        if (d.name && !name) setName(d.name);
      }
    };
    const tick = async () => {
      if (stop) return;
      const reads = source === "cv" || (source === "linkedin" && liOk);
      const d = reads ? await profilePreview(leadId()) : null;
      if (d) apply(d);
      let liDead = false;
      if (source === "linkedin" && liOk && !d?.ready && tries % 4 === 3) {
        const ls = await linkedinStatus(leadId());
        liDead = ["empty", "error", "blocked"].includes(ls?.status || "");
      }
      if (!reads || d?.ready || d?.failed || liDead || ++tries > (source === "linkedin" ? 64 : 40)) {
        setWaited(true);
        return;
      }
      setTimeout(tick, 2500);
    };
    tick();
    return () => {
      stop = true;
      clearInterval(iv);
      clearInterval(iv2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, source, liOk, pollKey]);

  // trabajos reales de ejemplo para lo que ha elegido (en vivo, sin esperar al motor)
  const firstPick = picked[0] || role.trim();
  useEffect(() => {
    if (step !== "predict" || firstPick.length < 2) return;
    const where = mode === "remote" ? (lang === "es" ? "remoto" : "remote") : (cities.split(",")[0] || "").trim() || (lang === "es" ? "remoto" : "remote");
    let ok = true;
    const tm = setTimeout(() => searchJobs(firstPick, where, 3).then((r) => ok && setPreview(r)), 350);
    return () => {
      ok = false;
      clearTimeout(tm);
    };
  }, [step, firstPick, mode, cities, lang]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setErr("");
    flowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [step]);

  // CTA fijo en móvil cuando el formulario no se ve
  useEffect(() => {
    const el = flowRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setFlowVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const meta = () => ({ plan, lang, country, utm: utm(), referrer: document.referrer || undefined });

  async function onFile(f?: File | null) {
    setErr("");
    if (!f) return;
    const bad = cvProblem(f, lang);
    if (bad) {
      track("cv_rejected", { ext: f.name.split(".").pop(), mb: Math.round(f.size / 1e5) / 10 });
      return setErr(bad);
    }
    setFileName(f.name);
    setSource("cv");
    setPv(null);
    setPicked([]);
    setStep(step === "predict" ? "predict" : "contact");
    track("cv_upload", { ext: f.name.split(".").pop() });
    const path = await uploadCv(f);
    await saveLeadSafe({ ...meta(), source: "cv", cv_filename: f.name, cv_path: path ?? undefined, last_step: "cv" });
    queueCvForAi(f);
  }

  function submitLinkedin(raw: string) {
    setErr("");
    const v = raw.trim();
    if (!/linkedin\.com\/in\/[^/\s?#]+/i.test(v)) return setErr(t.err_li);
    const url = v.startsWith("http") ? v : `https://${v.replace(/^\/+/, "")}`;
    setLinkedin(url);
    if (source !== "cv") setSource("linkedin");
    setStep("contact");
    track("linkedin");
    saveLeadSafe({ ...meta(), source: source === "cv" ? "cv" : "linkedin", linkedin_url: url, last_step: "linkedin" });
  }

  async function onContact(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    const v = email.trim();
    const digits = wa.replace(/[^\d+]/g, "");
    if (n.length < 2) return setErr(lang === "es" ? "Dinos tu nombre." : "Tell us your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setErr(t.err_email);
    if (isDisposable(v)) return setErr(lang === "es" ? "Ese email es temporal y caduca: usa uno que mires, para no perderte una entrevista." : "That email is temporary and expires: use one you check, so you don't miss an interview.");
    const dial = (DIAL[country] || "").replace(/\D/g, "");
    const waDigits = digits.replace(/\D/g, "");
    const hasWa = waDigits.length > dial.length + 2;
    if (hasWa && waDigits.length < 8) return setErr(t.err_wa);
    setBusy(true);
    setWaGiven(hasWa);
    await saveLeadSafe({ name: n, email: v, whatsapp: hasWa ? digits : undefined, consent: true, last_step: "contact" });
    setUserData(v, hasWa ? digits : undefined);
    track("step_contact");
    if (source === "linkedin" && linkedin) {
      const r = await linkedinRequest(leadId(), linkedin);
      setLiOk(Boolean(r?.ok));
      setWaited(!r?.ok);
      track("linkedin_read", { ok: Boolean(r?.ok), reason: r?.reason });
    }
    setBusy(false);
    setStep("predict");
  }

  async function onPasteProfile(txt: string) {
    const v = txt.trim();
    if (v.length < 200) return setErr(lang === "es" ? "Pega el texto completo de tu perfil (todo lo que sale al seleccionar la página)." : "Paste your whole profile text (everything you get when you select the page).");
    setErr("");
    const ok = await queueCvForAi(new File([v.slice(0, 60000)], "linkedin-perfil.txt", { type: "text/plain" }));
    if (!ok) return setErr(lang === "es" ? "Demasiados intentos. Prueba en un rato o sube tu CV." : "Too many tries. Try again later or upload your CV.");
    track("linkedin_paste");
    setSource("cv");
    setPv(null);
    setPicked([]);
    setWaited(false);
    setPollKey((x) => x + 1);
  }

  function togglePick(r: string) {
    setPicked((cur) => (cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r].slice(0, 5)));
  }

  async function onActivate(e: React.FormEvent) {
    e.preventDefault();
    const roles = [...picked, ...(role.trim() ? [role.trim()] : [])].filter((x, i, a) => a.indexOf(x) === i);
    if (!roles.length) return setErr(lang === "es" ? "Elige o escribe el puesto que buscas." : "Pick or type the role you want.");
    if (!mode) return setErr(t.err_mode);
    if (mode !== "remote" && !cities.trim()) return setErr(t.err_cities);
    if (!langs.length) return setErr(lang === "es" ? "Elige al menos un idioma." : "Pick at least one language.");
    setBusy(true);
    await saveLeadSafe({
      target_role: roles.join(", ").slice(0, 200), seniority: seniority || undefined, languages: langs,
      work_mode: mode, cities: cities.trim() || undefined, country: mode !== "remote" && cityCc ? cityCc : undefined,
      plan, apply_consent: true, last_step: "done", min_salary_eur: minSal || undefined,
    });
    setBusy(false);
    track("signup_done", { plan, mode, role: roles[0].slice(0, 60), ai: Boolean(pv?.ready) });
    rememberPanel(leadId(), email.trim());
    setPanelId(leadId());
    setStep("done");
  }

  function goBack() {
    const order: Step[] = ["start", "contact", "predict"];
    const i = order.indexOf(step);
    setStep(i > 0 ? order[i - 1] : "start");
  }

  async function payPro() {
    setProAsked(true);
    track("pro_click", { from: "home" });
    await saveLeadSafe({ plan: "pro_interest", pro_clicked: true });
    window.location.href = proCheckoutUrl(leadId(), email.trim() || undefined, lang);
  }

  function startWith(p: Plan) {
    setPlan(p);
    if (step === "done" && p === "pro") {
      payPro();
    } else if (step === "done") {
      setStep("start");
    }
    document.getElementById("empezar")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function toggleCity(c: string) {
    const list = cities.split(",").map((x) => x.trim()).filter(Boolean);
    const has = list.some((x) => x.toLowerCase() === c.toLowerCase());
    setCities((has ? list.filter((x) => x.toLowerCase() !== c.toLowerCase()) : [...list, c]).join(", "));
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText("https://jobersity.com/?utm_source=copy&utm_medium=share&utm_campaign=done");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* nada */
    }
  }

  const suggestion = step === "contact" ? emailSuggestion(email) : null;
  const numIdx = NUMBERED.indexOf(step);
  const cityChips = Array.from(new Set([...(CITIES[country] || CITIES._), ...cities.split(",").map((x) => x.trim()).filter(Boolean)]));
  const btn =
    "inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-[15px] font-bold text-white transition hover:brightness-95 active:scale-[.99] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const input =
    "w-full rounded-xl border bg-white px-4 py-3.5 text-[16px] outline-none transition placeholder:text-gray-400 focus:border-[#E8192C] focus:ring-4 focus:ring-[#E8192C]/10";
  const chip = (on: boolean) =>
    `max-w-full break-words rounded-full border px-3.5 py-2 text-left text-sm font-semibold transition ${on ? "text-white" : "bg-white hover:border-gray-400"}`;

  const LangSwitch = (
    <div className="flex overflow-hidden rounded-full border text-xs font-bold" style={{ borderColor: LINE }} role="group" aria-label="Language">
      {(["es", "en"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className="px-2.5 py-1.5 uppercase"
          style={lang === l ? { background: INK, color: "#fff" } : { color: MUTED }}
        >
          {l}
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-white" style={{ color: INK, fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}>
      <style>{`
        @keyframes jbPulse{0%{box-shadow:0 0 0 0 rgba(232,25,44,.35)}100%{box-shadow:0 0 0 16px rgba(232,25,44,0)}}
        .jb-pulse{animation:jbPulse 1.8s ease-out infinite}
        @keyframes jbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        .jb-in{animation:jbIn .18s ease-out both}
        @media (prefers-reduced-motion: reduce){.jb-pulse,.jb-in{animation:none}}
      `}</style>

      <a href="#empezar" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:font-bold">
        {lang === "es" ? "Ir al formulario" : "Skip to the form"}
      </a>
      {/* NAV */}
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur" style={{ borderColor: LINE }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
          <Logo />
          <nav className="flex items-center gap-4 text-sm font-medium" style={{ color: MUTED }} aria-label={lang === "es" ? "Principal" : "Main"}>
            <a href="#como" className="hidden hover:text-black md:inline">{t.nav_how}</a>
            <a href="#precios" className="hidden hover:text-black md:inline">{t.nav_pricing}</a>
            <Link to={lang === "es" ? "/empleos" : "/jobs"} className="hidden hover:text-black lg:inline">{lang === "es" ? "Ofertas" : "Jobs"}</Link>
            <Link to={lang === "es" ? "/nota-cv" : "/cv-score"} className="hidden hover:text-black lg:inline">{lang === "es" ? "Nota de tu CV" : "CV score"}</Link>
            {panelId ? (
              <a href={`/panel/${panelId}`} className="font-semibold hover:text-black">{lang === "es" ? "Mi panel" : "My dashboard"}</a>
            ) : (
              <Link to={lang === "es" ? "/acceso" : "/login"} className="hover:text-black">{lang === "es" ? "Acceder" : "Log in"}</Link>
            )}
            {LangSwitch}
            <button onClick={() => startWith("free")} className="hidden rounded-xl px-4 py-2 font-bold text-white sm:inline-flex" style={{ background: RED }}>
              {t.nav_cta}
            </button>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section style={{ background: `linear-gradient(180deg, ${SOFT} 0%, #fff 70%)` }}>
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 pb-16 pt-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-12 md:px-6 md:pb-24 md:pt-16">
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm" style={{ color: RED }}>
              <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: RED }} />{" "}
              {stats
                ? lang === "es"
                  ? `${stats.jobs.toLocaleString("es-ES")} ofertas activas de ${stats.companies.toLocaleString("es-ES")} empresas · actualizado hoy`
                  : `${stats.jobs.toLocaleString("en-GB")} live jobs from ${stats.companies.toLocaleString("en-GB")} companies · updated today`
                : t.badge}
            </p>
            <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-tight sm:text-[40px] md:text-[64px]">
              {t.h1a} <span style={{ color: RED }}>{t.h1b}</span>
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed md:mt-5 md:text-lg" style={{ color: MUTED }}>
              {t.sub}
            </p>
            <ul className="mt-6 hidden space-y-2.5 md:block">
              {t.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-[15px] font-medium">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: RED }}>✓</span>
                  {b}
                </li>
              ))}
            </ul>
            <a href="#garantia" className="mt-5 inline-flex items-center gap-2 rounded-2xl border bg-white px-4 py-2.5 text-sm font-bold shadow-sm" style={{ borderColor: LINE }}>
              <span aria-hidden>🛡️</span> {lang === "es" ? "Pro: al menos 1 entrevista al mes o te devolvemos ese mes" : "Pro: at least 1 interview a month or that month back"}
            </a>
            {stats && (stats as { interviews?: number }).interviews !== undefined && ((stats as { interviews?: number }).interviews || 0) >= 10 && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold" style={{ background: "#DCFCE7", color: "#166534" }}>
                🎉 {lang === "es" ? `${(stats as { interviews?: number }).interviews} entrevistas conseguidas por usuarios de Jobersity` : `${(stats as { interviews?: number }).interviews} interviews landed by Jobersity users`}
              </p>
            )}
            {CONFIG.reviewsUrl && (
              <a href={CONFIG.reviewsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block text-sm font-bold underline" style={{ color: INK }}>
                {lang === "es" ? "Lee las reseñas verificadas de usuarios →" : "Read verified user reviews →"}
              </a>
            )}
            {count !== null && count >= 25 && (
              <p className="mt-6 text-sm font-medium" style={{ color: MUTED }}>{t.social(count.toLocaleString(lang === "es" ? "es-ES" : "en-GB"))}</p>
            )}
          </div>

          {/* FLOW */}
          <div
            id="empezar"
            ref={flowRef}
            className="relative min-w-0 scroll-mt-24 rounded-3xl border bg-white p-4 sm:p-5 shadow-[0_20px_60px_-20px_rgba(17,24,39,.25)] md:p-7"
            style={{ borderColor: LINE }}
          >
            {plan === "pro" && step !== "done" && (
              <span className="absolute -top-3 right-5 rounded-full px-3 py-1 text-xs font-extrabold text-white" style={{ background: INK }}>
                PRO · 65 €
              </span>
            )}

            {numIdx >= 0 && (
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold" style={{ color: MUTED }}>
                  <button onClick={goBack} className="hover:text-black">← {t.back}</button>
                  <span>{t.step(numIdx + 1, NUMBERED.length)} · {numIdx === 0 ? (lang === "es" ? "Tus datos" : "Your details") : lang === "es" ? "Tu búsqueda" : "Your search"}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full" style={{ background: LINE }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${((numIdx + 1) / NUMBERED.length) * 100}%`, background: RED }} />
                </div>
              </div>
            )}

            <div aria-live="polite">
              {step === "start" && (
                <div>
                  <h2 className="text-[26px] font-extrabold leading-tight">{lang === "es" ? "Sube tu CV o pega tu LinkedIn" : "Upload your CV or paste your LinkedIn"}</h2>
                  <p className="mt-1.5 text-[15px]" style={{ color: MUTED }}>
                    {lang === "es" ? "Tu agente lo lee en segundos y te propone las ofertas que encajan contigo." : "Your agent reads it in seconds and suggests the jobs that fit you."}
                  </p>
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
                    aria-describedby="cv-hint"
                    className="mt-5 flex w-full items-center gap-4 rounded-2xl border-2 border-dashed px-4 py-5 text-left transition hover:bg-[#FFF4F4]"
                    style={{ borderColor: drag ? RED : "#F3B5BB", background: drag ? SOFT : "#fff" }}
                  >
                    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-white" style={{ background: RED }} aria-hidden>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M6 10l6-6 6 6M4 20h16" /></svg>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[17px] font-extrabold">{drag ? t.drop_here : t.upload}</span>
                      <span id="cv-hint" className="block text-sm" style={{ color: MUTED }}>{t.upload_hint} · {lang === "es" ? "o el PDF de tu LinkedIn" : "or your LinkedIn PDF"}</span>
                    </span>
                  </button>
                  <input ref={fileRef} type="file" accept={CV_ACCEPT} className="hidden" aria-label={t.upload} onChange={(e) => onFile(e.target.files?.[0])} />
                  <div className="my-3.5 flex items-center gap-3 text-xs font-semibold uppercase" style={{ color: MUTED }}>
                    <span className="h-px flex-1" style={{ background: LINE }} /> {t.or} <span className="h-px flex-1" style={{ background: LINE }} />
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitLinkedin(linkedin);
                    }}
                  >
                    <label className="mb-1.5 block text-sm font-bold" htmlFor="li">{lang === "es" ? "Tu perfil de LinkedIn" : "Your LinkedIn profile"}</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 rounded bg-[#0A66C2] px-1 text-[12px] font-extrabold text-white" aria-hidden>in</span>
                      <input
                        id="li"
                        className={`${input} py-4 pl-12 pr-[112px]`}
                        style={{ borderColor: LINE }}
                        placeholder={t.li_ph}
                        value={linkedin}
                        onChange={(e) => setLinkedin(e.target.value)}
                        onPaste={(e) => {
                          const v = e.clipboardData.getData("text");
                          if (/linkedin\.com\/in\//i.test(v)) {
                            e.preventDefault();
                            setLinkedin(v);
                            submitLinkedin(v);
                          }
                        }}
                        inputMode="url"
                        autoComplete="url"
                        aria-invalid={Boolean(err) && step === "start"}
                        aria-describedby={err ? "flow-err" : undefined}
                      />
                      <button className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-4 py-2.5 text-sm font-bold text-white" style={{ background: INK }}>
                        {lang === "es" ? "Empezar →" : "Start →"}
                      </button>
                    </div>
                    {linkedin.trim().length > 8 && !/linkedin\.com\/in\/[^/\s?#]+/i.test(linkedin) && (
                      <p className="mt-1.5 text-xs font-semibold" style={{ color: RED_DARK }} role="status">
                        {lang === "es" ? "Tiene que ser la URL de tu perfil: linkedin.com/in/tu-nombre" : "It must be your profile URL: linkedin.com/in/your-name"}
                      </p>
                    )}
                  </form>
                  <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold" style={{ color: MUTED }}>
                    {(lang === "es" ? ["✓ Gratis", "✓ Sin tarjeta", "✓ Listo en 2 minutos"] : ["✓ Free", "✓ No card", "✓ Ready in 2 minutes"]).map((x) => <span key={x}>{x}</span>)}
                  </div>
                  <p className="mt-2 text-center text-xs" style={{ color: MUTED }}>
                    {lang === "es" ? "Tu CV no se publica en ningún sitio. " : "Your CV isn't published anywhere. "}
                    <Link to={lang === "es" ? "/como-aplicamos" : "/how-we-apply"} className="underline">{lang === "es" ? "Cómo lo usamos" : "How we use it"}</Link>
                  </p>
                </div>
              )}

              {step === "contact" && (
                <form onSubmit={onContact} className="jb-in">
                  <p className="flex items-center gap-2 text-sm font-bold" style={{ color: RED }}>
                    <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} />
                    {source === "cv"
                      ? lang === "es" ? "La IA ya está leyendo tu CV…" : "Our AI is reading your CV…"
                      : lang === "es" ? "Perfil recibido ✓" : "Profile received ✓"}
                  </p>
                  <h2 className="mt-1.5 text-[24px] font-extrabold leading-snug">{lang === "es" ? "¿A quién le buscamos trabajo?" : "Who are we finding a job for?"}</h2>
                  <p className="mt-1 text-sm" style={{ color: MUTED }}>{lang === "es" ? "Te avisamos aquí en cuanto una empresa quiera entrevistarte." : "We'll tell you here as soon as a company wants to interview you."}</p>
                  <div className="mt-4 space-y-2.5">
                    <label className="block text-sm font-bold" htmlFor="c-name">{lang === "es" ? "Nombre y apellidos" : "Full name"}</label>
                    <input id="c-name" className={input} style={{ borderColor: LINE }} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" autoFocus aria-describedby={err ? "flow-err" : undefined} />
                    <label className="block text-sm font-bold" htmlFor="c-email">Email</label>
                    <input id="c-email" className={input} style={{ borderColor: LINE }} type="email" inputMode="email" placeholder={t.email_ph} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-describedby={err ? "flow-err" : undefined} />
                    {suggestion && (
                      <button type="button" onClick={() => setEmail(suggestion)} className="text-sm font-semibold underline" style={{ color: RED }}>
                        {t.did_you_mean} {suggestion}?
                      </button>
                    )}
                    <PhoneInput value={wa} onChange={setWa} country={country} lang={lang} borderColor={LINE} />
                    <p className="text-xs" style={{ color: MUTED }}>{lang === "es" ? "WhatsApp es opcional: solo te escribimos si una empresa quiere entrevistarte." : "WhatsApp is optional: we only message you if a company wants to interview you."}</p>
                  </div>
                  <button disabled={busy} className={`${btn} mt-4 w-full text-[16px]`} style={{ background: RED }}>
                    {lang === "es" ? "Ver mis trabajos →" : "See my jobs →"}
                  </button>
                  <p className="mt-3 text-center text-xs" style={{ color: MUTED }}>
                    {lang === "es" ? "Nada de spam: solo te escribimos por entrevistas. " : "No spam: we only message you about interviews. "}
                    {t.consent} <Link to="/privacy" className="underline">{t.privacy}</Link> {t.and} <Link to="/terms" className="underline">{t.terms}</Link>.
                  </p>
                </form>
              )}

              {step === "predict" && (() => {
                const reading = (source === "cv" || (source === "linkedin" && liOk)) && !waited && !pv?.ready;
                const aiRoles = (pv?.ready ? pv.roles : null) || [];
                const first = (name || pv?.name || "").split(" ")[0];
                const SAL = [0, 30000, 50000, 70000, 100000];
                const salLabel = (v: number) => (v ? `${v / 1000}k €+` : lang === "es" ? "Me da igual" : "Any");
                const SalaryChips = (
                  <div className="mt-2 flex flex-wrap gap-2" role="radiogroup">
                    {SAL.map((v) => (
                      <button type="button" role="radio" aria-checked={minSal === v} key={v} onClick={() => setMinSal(v)} className={chip(minSal === v)} style={minSal === v ? { background: INK, borderColor: INK } : { borderColor: LINE }}>
                        {salLabel(v)}
                      </button>
                    ))}
                  </div>
                );
                if (reading) {
                  const tips = lang === "es"
                    ? ["Leyendo tu experiencia y tus logros…", "Detectando los puestos que mejor te encajan…", "Buscando ofertas en tus ciudades y en remoto…", "Comparando tu experiencia con cada oferta…", "Calculando tu % de encaje con cada una…"]
                    : ["Reading your experience and achievements…", "Working out the roles that fit you best…", "Searching jobs in your cities and remote…", "Matching your experience to each job…", "Working out your match % for each one…"];
                  const pct = Math.min(95, 12 + tipI * (source === "linkedin" ? 6 : 11));
                  return (
                    <div className="jb-in py-1">
                      <div className="flex items-center gap-3">
                        <span className="jb-pulse h-3 w-3 flex-none rounded-full" style={{ background: RED }} />
                        <h2 className="min-w-0 text-[21px] font-extrabold leading-snug">{source === "linkedin" ? (lang === "es" ? `Leyendo tu LinkedIn${first ? `, ${first}` : ""}…` : `Reading your LinkedIn${first ? `, ${first}` : ""}…`) : lang === "es" ? `Leyendo tu CV${first ? `, ${first}` : ""}…` : `Reading your CV${first ? `, ${first}` : ""}…`}</h2>
                      </div>
                      {(source === "linkedin" ? linkedin : fileName) && <p className="mt-1 truncate text-sm" style={{ color: MUTED }}>{source === "linkedin" ? linkedin.replace(/^https?:\/\/(www\.)?/, "") : fileName}</p>}
                      <div className="mt-4 h-2 overflow-hidden rounded-full" style={{ background: LINE }}>
                        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: RED }} />
                      </div>
                      <p key={tipI} className="jb-in mt-2 text-sm font-semibold" style={{ color: RED }}>{tips[tipI % tips.length]}</p>
                      {stats && (
                        <p className="mt-1 text-xs" style={{ color: MUTED }}>
                          {lang === "es"
                            ? `Revisando ${stats.jobs.toLocaleString("es-ES")} ofertas de ${stats.companies.toLocaleString("es-ES")} empresas`
                            : `Checking ${stats.jobs.toLocaleString("en-GB")} jobs from ${stats.companies.toLocaleString("en-GB")} companies`}
                          {source === "linkedin" ? (lang === "es" ? " · tarda hasta 2 minutos" : " · takes up to 2 minutes") : ""}
                        </p>
                      )}
                      <div className="mt-5 rounded-2xl border p-4" style={{ borderColor: LINE }}>
                        <p className="text-sm font-bold">{lang === "es" ? "Mientras tanto: ¿cuánto quieres ganar como mínimo?" : "Meanwhile: what's the least you'd take?"}</p>
                        <p className="mt-0.5 text-xs" style={{ color: MUTED }}>{lang === "es" ? "Al año, bruto. Solo te enviamos a ofertas que lo cumplan (o que no digan sueldo)." : "Per year, gross. We only apply to jobs that meet it (or don't state pay)."}</p>
                        {SalaryChips}
                      </div>
                      <ul className="mt-4 space-y-2.5">
                        {t.scan.map((l, i) => (
                          <li key={l} className="flex items-center gap-3 text-sm font-medium transition-opacity" style={{ opacity: i <= scanI ? 1 : 0.3 }}>
                            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-bold" style={i < scanI ? { background: RED, color: "#fff" } : { background: LINE, color: MUTED }}>
                              {i < scanI ? "✓" : i + 1}
                            </span>
                            {l}
                          </li>
                        ))}
                      </ul>
                      {tipI >= 19 && (
                        <p className="mt-4 rounded-xl p-3 text-sm" style={{ background: "#F8FAFC" }}>
                          {lang === "es" ? "Está tardando más de lo normal. Puedes elegir tu puesto ahora o cerrar la página: seguimos y te avisamos por email." : "This is taking longer than usual. Choose your role now or close the page: we'll carry on and email you."}
                        </p>
                      )}
                      <button type="button" onClick={() => setWaited(true)} className="mt-4 text-sm font-semibold underline" style={{ color: MUTED }}>
                        {lang === "es" ? "Elegir mi puesto ahora" : "Choose my role now"}
                      </button>
                    </div>
                  );
                }
                return (
                  <form onSubmit={onActivate} className="jb-in">
                    {pv?.ready ? (
                      <>
                        <p className="text-sm font-bold" style={{ color: RED }}>✨ {lang === "es" ? "Esto es lo que buscas, según tu CV" : "Here's what you're looking for, from your CV"}</p>
                        <h2 className="mt-1 text-[22px] font-extrabold leading-snug">{first ? `${lang === "es" ? "Hola" : "Hi"} ${first} 👋` : pv.headline}</h2>
                        {pv.headline && first && <p className="mt-0.5 text-sm font-semibold">{pv.headline}</p>}
                        <p className="mt-1 text-xs" style={{ color: MUTED }}>
                          {[pv.seniority, pv.years ? `${pv.years} ${lang === "es" ? "años de experiencia" : "years' experience"}` : "", pv.location].filter(Boolean).join(" · ")}
                        </p>
                      </>
                    ) : (
                      <>
                        <h2 className="text-[22px] font-extrabold leading-snug">{lang === "es" ? `${first ? `${first}, ¿qué` : "¿Qué"} trabajo buscas?` : `${first ? `${first}, what` : "What"} job are you after?`}</h2>
                        {source === "linkedin" && (
                          <div className="mt-2 rounded-2xl border p-3" style={{ borderColor: LINE }}>
                            <p className="text-sm font-bold">{lang === "es" ? "Hazlo en 10 segundos: pega tu perfil" : "Do it in 10 seconds: paste your profile"}</p>
                            <p className="mt-0.5 text-xs" style={{ color: MUTED }}>
                              {lang === "es" ? "Abre tu perfil de LinkedIn, selecciona todo (Ctrl+A o ⌘A), copia y pégalo aquí. La IA adivina el resto." : "Open your LinkedIn profile, select all (Ctrl+A or ⌘A), copy and paste it here. Our AI works out the rest."}
                            </p>
                            <textarea
                              className={`${input} mt-2 h-20 resize-none text-sm`}
                              style={{ borderColor: LINE }}
                              placeholder={lang === "es" ? "Pega aquí el texto de tu perfil…" : "Paste your profile text here…"}
                              value={pasted}
                              onChange={(e) => setPasted(e.target.value)}
                              onPaste={(e) => {
                                const v = e.clipboardData.getData("text");
                                if (v.trim().length >= 200) {
                                  e.preventDefault();
                                  setPasted(v);
                                  onPasteProfile(v);
                                }
                              }}
                            />
                            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                              <button type="button" onClick={() => fileRef.current?.click()} className="font-bold underline" style={{ color: RED }}>{lang === "es" ? "o sube tu CV / PDF de LinkedIn" : "or upload your CV / LinkedIn PDF"}</button>
                              {pasted.trim().length > 0 && <button type="button" onClick={() => onPasteProfile(pasted)} className="rounded-lg px-3 py-1.5 font-bold text-white" style={{ background: INK }}>{lang === "es" ? "Leer perfil" : "Read profile"}</button>}
                            </div>
                          </div>
                        )}
                        {pv?.failed && <p className="mt-1 text-sm" style={{ color: MUTED }}>{lang === "es" ? "No hemos podido leer tu CV. Dinos el puesto y seguimos." : "We couldn't read your CV. Tell us the role and we'll carry on."}</p>}
                      </>
                    )}

                    <p className="mt-4 text-sm font-bold">{aiRoles.length ? (lang === "es" ? "Puestos que te proponemos según tu CV" : "Roles we suggest from your CV") : lang === "es" ? "Puesto" : "Role"}</p>
                    {aiRoles.length > 0 && <p className="text-xs" style={{ color: MUTED }}>{lang === "es" ? "Marca hasta 5. Puedes añadir otro abajo." : "Pick up to 5. You can add another below."}</p>}
                    {aiRoles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {aiRoles.slice(0, 6).map((r) => {
                          const on = picked.includes(r);
                          return (
                            <button type="button" key={r} onClick={() => togglePick(r)} className={chip(on)} style={on ? { background: RED, borderColor: RED } : { borderColor: LINE }} aria-pressed={on}>
                              {on ? "✓ " : "+ "}{r}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <input className={`${input} mt-2`} style={{ borderColor: LINE }} placeholder={aiRoles.length ? (lang === "es" ? "¿Otro puesto? Escríbelo (opcional)" : "Another role? Type it (optional)") : t.role_ph} value={role} onChange={(e) => setRole(e.target.value)} aria-label={t.role_q} />

                    <p className="mt-4 text-sm font-bold">{t.where_q}</p>
                    <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup">
                      {([["remote", `🌍 ${t.remote}`], ["cities", `📍 ${t.cities}`], ["both", t.both]] as const).map(([k, l]) => (
                        <button type="button" role="radio" aria-checked={mode === k} key={k} onClick={() => setMode(k)} className="rounded-xl border px-2 py-3 text-sm font-bold transition" style={mode === k ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: LINE }}>
                          {l}
                        </button>
                      ))}
                    </div>
                    {mode && mode !== "remote" && (
                      <div className="jb-in mt-2.5">
                        <div className="flex flex-wrap gap-2">
                          {cityChips.map((c) => {
                            const on = cities.toLowerCase().split(",").map((x) => x.trim()).includes(c.toLowerCase());
                            return (
                              <button type="button" key={c} onClick={() => toggleCity(c)} className={chip(on)} style={on ? { background: INK, borderColor: INK } : { borderColor: LINE }}>
                                {c}
                              </button>
                            );
                          })}
                        </div>
                        <CitySearch lang={lang} className="mt-2" onPick={(c) => {
                          if (!cities.toLowerCase().split(",").map((x) => x.trim()).includes(c.name.toLowerCase())) toggleCity(c.name);
                          if (c.cc && !cityCc) setCityCc(c.cc);
                        }} />
                      </div>
                    )}

                    <p className="mt-4 text-sm font-bold">{lang === "es" ? "Sueldo mínimo al año (bruto, en euros)" : "Minimum yearly salary (gross, in euros)"}</p>
                    <p className="text-xs" style={{ color: MUTED }}>{lang === "es" ? "Las ofertas que no publican sueldo se incluyen igualmente." : "Jobs that don't publish pay are still included."}</p>
                    {SalaryChips}

                    <details className="mt-3 text-sm" open={!pv?.ready}>
                      <summary className="cursor-pointer select-none font-bold">{lang === "es" ? "Nivel e idiomas" : "Level & languages"}{langs.length ? <span className="font-normal" style={{ color: MUTED }}> · {[seniority, langs.join(", ").toUpperCase()].filter(Boolean).join(" · ")}</span> : null}</summary>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {t.seniority.map((x) => (
                          <button type="button" key={x} onClick={() => setSeniority(seniority === x ? "" : x)} className={chip(seniority === x)} style={seniority === x ? { background: INK, borderColor: INK } : { borderColor: LINE }}>{x}</button>
                        ))}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {LANGS.map(([k, l]) => {
                          const on = langs.includes(k);
                          return (
                            <button type="button" key={k} onClick={() => setLangs(on ? langs.filter((x) => x !== k) : [...langs, k])} className={chip(on)} style={on ? { background: INK, borderColor: INK } : { borderColor: LINE }} aria-pressed={on}>
                              {on ? "✓ " : ""}{l}
                            </button>
                          );
                        })}
                      </div>
                    </details>

                    {preview && preview.length > 0 && (
                      <div className="mt-4 rounded-2xl p-3" style={{ background: SOFT }}>
                        <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: RED }}>{lang === "es" ? "Trabajos reales para ti, ahora mismo" : "Real jobs for you, right now"}</p>
                        <div className="mt-2 space-y-1.5">
                          {preview.slice(0, 3).map((j) => (
                            <div key={j.id} className="rounded-xl bg-white px-3 py-2">
                              <p className="truncate text-sm font-bold">{j.title}</p>
                              <p className="truncate text-xs" style={{ color: MUTED }}>{[j.company, j.location, j.remote ? t.remote : "", (j.salary || "").replace(/\d{4,}/g, (n) => `${Math.round(Number(n) / 1000)}k`).replace(/\/(año|year)/i, "")].filter(Boolean).join(" · ")}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <button disabled={busy} className={`${btn} mt-4 w-full text-[16px]`} style={{ background: RED }}>
                      🌙 {lang === "es" ? "Activar mi agente: buscad mientras duermo" : "Activate my agent: search while I sleep"}
                    </button>
                    <p className="mt-3 rounded-xl p-3 text-center text-[13px] leading-relaxed" style={{ background: "#F8FAFC", color: INK }}>
                      {lang === "es"
                        ? `Al activar, autorizas a Jobersity a enviar un CV adaptado y una carta a las ofertas que encajen contigo (75 % o más), hasta ${CONFIG.freeAppsPerMonth} al mes en el plan gratis. Lo pausas cuando quieras desde tu panel.`
                        : `By activating, you authorise Jobersity to send a tailored CV and letter to jobs that fit you (75%+), up to ${CONFIG.freeAppsPerMonth} a month on the free plan. Pause it anytime from your dashboard.`}
                    </p>
                  </form>
                );
              })()}

              {step === "done" && (
                <div className="jb-in text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl" style={{ background: SOFT }}>🌙</div>
                  <h2 className="mt-3 text-2xl font-extrabold">{t.done_t}</h2>
                  <p className="mt-2" style={{ color: MUTED }}>{t.done_s(waGiven)}</p>
                  <div className="mt-4 space-y-2 text-left">
                    {first === null || first.length === 0 ? (
                      <p className="flex items-center justify-center gap-2 rounded-xl p-3 text-sm font-semibold" style={{ background: SOFT, color: RED_DARK }}>
                        <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} />
                        {lang === "es" ? "Buscando tus primeras ofertas…" : "Finding your first jobs…"}
                      </p>
                    ) : (
                      <>
                        <p className="text-center text-xs font-bold uppercase tracking-wide" style={{ color: RED }}>{lang === "es" ? "Tus primeras ofertas" : "Your first matches"}</p>
                        {first.map((m) => (
                          <div key={m.title + m.company} className="rounded-xl border p-3" style={{ borderColor: LINE }}>
                            <div className="flex items-start justify-between gap-2">
                              <b className="text-sm leading-snug">{m.title}</b>
                              <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: SOFT, color: RED_DARK }}>{m.score}%</span>
                            </div>
                            <p className="mt-0.5 truncate text-xs" style={{ color: MUTED }}>{[m.company, m.location, m.remote ? (lang === "es" ? "Remoto" : "Remote") : ""].filter(Boolean).join(" · ")}</p>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                  <a href={`/panel/${leadId()}`} className={`${btn} mt-5 w-full`} style={{ background: INK }}>
                    {lang === "es" ? "Ver mi panel →" : "Open my dashboard →"}
                  </a>
                  <p className="mt-2 text-xs" style={{ color: MUTED }}>
                    {lang === "es" ? "Este navegador ya recuerda tu panel. Para entrar desde otro sitio, usa «Acceder» con tu email." : "This browser now remembers your dashboard. To open it elsewhere, use “Log in” with your email."}{" "}
                    <button
                      type="button"
                      className="font-bold underline"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(`https://jobersity.com/panel/${leadId()}`);
                          setLinkCopied(true);
                          setTimeout(() => setLinkCopied(false), 1500);
                        } catch {
                          /* nada */
                        }
                      }}
                    >
                      {linkCopied ? (lang === "es" ? "¡Copiado!" : "Copied!") : lang === "es" ? "Copiar enlace" : "Copy link"}
                    </button>
                  </p>
                  {proAsked ? (
                    <div className="mt-4 rounded-2xl p-4 text-sm font-semibold" style={{ background: SOFT, color: RED_DARK }}>
                      {t.pro_ok}{" "}
                      <a href={proCheckoutUrl(leadId(), email.trim() || undefined, lang)} className="underline">{lang === "es" ? "Volver al pago" : "Back to payment"}</a>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-2xl border p-5 text-left" style={{ borderColor: LINE }}>
                      <p className="font-extrabold">{t.pro_q}</p>
                      <p className="mt-1 text-sm" style={{ color: MUTED }}>{t.pro_s}</p>
                      <button
                        onClick={payPro}
                        className={`${btn} mt-4 w-full`}
                        style={{ background: RED }}
                      >
                        {t.pro_btn}
                      </button>
                      <p className="mt-2 text-center text-xs" style={{ color: MUTED }}>{billingNote(lang)}</p>
                    </div>
                  )}
                  <div className="mt-5 border-t pt-4" style={{ borderColor: LINE }}>
                    <p className="text-sm font-bold">{t.share_t}</p>
                    <p className="mt-0.5 text-xs" style={{ color: MUTED }}>{lang === "es" ? "Si 3 personas se apuntan con tu enlace del panel, te regalamos 1 mes de Pro." : "If 3 people join with your dashboard link, you get 1 month of Pro free."}</p>
                    <div className="mt-3 flex justify-center gap-2">
                      <a className="rounded-xl px-3.5 py-2 text-sm font-bold text-white" style={{ background: "#1FAF55" }} href={`https://wa.me/?text=${encodeURIComponent(t.share_msg)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                      <a className="rounded-xl px-3.5 py-2 text-sm font-bold text-white" style={{ background: "#0A66C2" }} href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent("https://jobersity.com/?utm_source=linkedin&utm_medium=share&utm_campaign=done")}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                      <button onClick={copyLink} className="rounded-xl border px-3.5 py-2 text-sm font-bold" style={{ borderColor: LINE }}>{copied ? t.copied : t.copy}</button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {err && (
              <p id="flow-err" role="alert" className="mt-3 text-sm font-semibold" style={{ color: RED_DARK }}>
                {err}
              </p>
            )}
          </div>
        </div>
      </section>

      <DemoSearch
        lang={lang}
        defaultWhere={(CITIES[country] || [])[0] || (lang === "es" ? "remoto" : "remote")}
        onStart={(r) => {
          if (r) setRole(r);
          setStep("start");
          document.getElementById("empezar")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
      />

      {/* CÓMO FUNCIONA */}
      <section id="como" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 md:px-6 md:py-20">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-[44px]">{t.how_t}</h2>
        <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
          {lang === "es" ? "Tú decides si aplicamos por ti y lo pausas cuando quieras. " : "You decide whether we apply for you and can pause anytime. "}
          <Link to={lang === "es" ? "/como-aplicamos" : "/how-we-apply"} className="font-bold underline" style={{ color: INK }}>{lang === "es" ? "Ver el proceso completo" : "See the full process"}</Link>
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {t.how.map(([h, d], i) => (
            <div key={h} className="rounded-2xl border p-6" style={{ borderColor: LINE }}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: RED }}>{i + 1}</span>
              <h3 className="mt-4 text-xl font-extrabold">{h}</h3>
              <p className="mt-2 leading-relaxed" style={{ color: MUTED }}>{d}</p>
            </div>
          ))}
        </div>
        <figure className="mx-auto mt-10 max-w-2xl rounded-2xl border bg-white p-5 shadow-sm" style={{ borderColor: LINE }}>
          <figcaption className="text-xs font-extrabold uppercase tracking-widest" style={{ color: RED_DARK }}>{lang === "es" ? "Ejemplo: así le llega tu candidatura a la empresa" : "Example: how your application reaches the company"}</figcaption>
          <div className="mt-3 space-y-1 border-b pb-3 text-sm" style={{ borderColor: LINE }}>
            <p><span style={{ color: MUTED }}>{lang === "es" ? "Asunto:" : "Subject:"}</span> <b>{lang === "es" ? "Candidatura a Técnica de marketing digital · Laura Gómez" : "Application for Digital Marketing Specialist · Laura Gómez"}</b></p>
          </div>
          <div className="mt-3 space-y-2 text-[15px] leading-relaxed" style={{ color: "#374151" }}>
            <p>{lang === "es" ? "Hola, Marta:" : "Hi Marta,"}</p>
            <p>{lang === "es" ? "Os escribo por la oferta de Técnica de marketing digital. Llevo 4 años en campañas de pago y SEO para ecommerce; en el último año reduje el coste por cliente un 22 % reorganizando las campañas de Google Ads." : "I'm writing about the Digital Marketing Specialist role. I've spent 4 years on paid and SEO campaigns for ecommerce; last year I cut cost per customer by 22% by restructuring our Google Ads campaigns."}</p>
            <p>{lang === "es" ? "Adjunto mi CV, adaptado a lo que pedís en la oferta. ¿Os encaja hablar esta semana?" : "My CV is attached, tailored to what the role asks for. Could we talk this week?"}</p>
            <p>Laura</p>
          </div>
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold" style={{ background: "#F3F4F6" }}>📎 {lang === "es" ? "CV_Laura_Gomez_Marketing_digital.pdf" : "CV_Laura_Gomez_Digital_Marketing.pdf"}</p>
          <p className="mt-3 text-xs" style={{ color: MUTED }}>{lang === "es" ? "Persona y empresa inventadas para el ejemplo. Cada carta sale solo de lo que pone tu CV." : "Person and company made up for this example. Each letter only uses what's in your CV."}</p>
        </figure>
      </section>

      {/* COMPARATIVA */}
      <section className="px-4 pb-16 md:px-6 md:pb-20">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border" style={{ borderColor: LINE }}>
          <h2 className="px-6 pt-6 text-2xl font-extrabold md:text-3xl">{t.vs_t}</h2>
          <div className="mt-4 hidden grid-cols-2 border-t text-sm font-bold uppercase tracking-wide sm:grid" style={{ borderColor: LINE }}>
            <div className="px-6 py-3" style={{ color: MUTED }}>{t.vs_a}</div>
            <div className="px-6 py-3" style={{ color: RED_DARK, background: SOFT }}>{t.vs_b}</div>
          </div>
          {t.vs.map(([a, b]) => (
            <div key={a} className="grid border-t text-[15px] sm:grid-cols-2" style={{ borderColor: LINE }}>
              <div className="px-6 pb-1 pt-4 text-sm sm:py-4 sm:text-[15px]" style={{ color: MUTED }}><span className="sr-only">{t.vs_a}: </span>✕ {a}</div>
              <div className="px-6 pb-4 pt-1 font-semibold sm:py-4" style={{ background: SOFT }}><span className="sr-only">{t.vs_b}: </span>✓ {b}</div>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-6 flex max-w-4xl justify-center">
          <a href="#empezar" onClick={() => track("cta_click", { from: "vs" })} className="rounded-xl px-6 py-3.5 font-bold text-white" style={{ background: RED }}>{t.final_cta} →</a>
        </div>
      </section>

      {/* GARANTÍA */}
      <section id="garantia" className="mx-auto max-w-5xl scroll-mt-20 px-4 pb-16 md:px-6 md:pb-20">
        <div className="grid gap-6 rounded-3xl border p-6 md:grid-cols-[1fr_1.3fr] md:p-10" style={{ borderColor: LINE }}>
          <div>
            <p className="text-5xl" aria-hidden>🛡️</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">{lang === "es" ? "La garantía, sin letra pequeña" : "The guarantee, no small print"}</h2>
            <p className="mt-2" style={{ color: MUTED }}>
              {lang === "es" ? "Si en un mes de Pro no consigues ninguna entrevista, te devolvemos ese mes entero." : "If you don't get a single interview in a month of Pro, we refund that whole month."}
            </p>
          </div>
          <ol className="space-y-3">
            {(lang === "es"
              ? [
                  ["Sube tu CV", "La IA tiene que poder leer tu perfil para elegir bien las ofertas."],
                  ["Deja activadas las candidaturas", "Si las pausas durante el mes, ese mes no cuenta."],
                  ["Marca tus entrevistas en el panel", "Cuenta cualquier llamada o entrevista con una empresa a la que hayas aplicado con nosotros, también una primera llamada de selección."],
                  ["¿0 entrevistas al acabar el mes?", "Pulsa «Reclamar garantía» en tu panel y te devolvemos ese mes en un máximo de 10 días laborables."],
                ]
              : [
                  ["Upload your CV", "Our AI needs to read your profile to pick the right jobs."],
                  ["Keep applications switched on", "If you pause them during the month, that month doesn't count."],
                  ["Mark your interviews in your dashboard", "Any call or interview with a company you applied to through us counts, including a first screening call."],
                  ["0 interviews at the end of the month?", "Tap “Claim guarantee” in your dashboard and we refund that month within 10 working days."],
                ]
            ).map(([h, d], i) => (
              <li key={h} className="flex gap-3">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: RED }}>{i + 1}</span>
                <div>
                  <p className="font-bold">{h}</p>
                  <p className="text-sm" style={{ color: MUTED }}>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PRECIOS */}
      <section id="precios" className="scroll-mt-20 py-16 md:py-20" style={{ background: "#FAFAFA" }}>
        <div className="mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-center text-3xl font-extrabold tracking-tight md:text-[44px]">{t.price_t}</h2>
          <p className="mt-3 text-center" style={{ color: MUTED }}>
            <Link to={lang === "es" ? "/precios" : "/pricing"} className="font-bold underline" style={{ color: INK }}>{lang === "es" ? "Ver la comparativa completa" : "See the full comparison"}</Link>
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="flex flex-col rounded-3xl border bg-white p-7" style={{ borderColor: LINE }}>
              <h3 className="text-lg font-extrabold">{t.free}</h3>
              <p className="mt-2 text-5xl font-extrabold">0 €</p>
              <ul className="mt-6 flex-1 space-y-3">
                {t.free_list.map((x) => (
                  <li key={x} className="flex gap-2.5"><span style={{ color: RED }} aria-hidden>✓</span>{x}</li>
                ))}
              </ul>
              <button onClick={() => startWith("free")} className={`${btn} mt-8 w-full border-2`} style={{ color: INK, borderColor: INK }}>{t.free_cta}</button>
            </div>
            <div className="relative flex flex-col rounded-3xl p-7 text-white" style={{ background: RED }}>
              <span className="absolute -top-3 left-7 rounded-full bg-white px-3 py-1 text-xs font-extrabold" style={{ color: RED }}>{t.guaranteed}</span>
              <h3 className="text-lg font-extrabold">Pro</h3>
              <p className="mt-2 text-5xl font-extrabold">
                65 € <span className="text-base font-semibold opacity-80">{t.per_month}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {t.pro_list.map((x) => (
                  <li key={x} className="flex gap-2.5"><span aria-hidden>✓</span>{x}</li>
                ))}
                <li className="flex gap-2.5 rounded-xl bg-white/15 p-3 font-extrabold"><span aria-hidden>🛡️</span><a href="#garantia" className="underline-offset-2 hover:underline">{t.pro_guarantee}</a></li>
              </ul>
              <button onClick={() => startWith("pro")} className={`${btn} mt-8 w-full`} style={{ background: "#fff", color: RED }}>{t.pro_cta}</button>
              <p className="mt-3 text-center text-xs opacity-90">{billingNote(lang)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16 md:px-6 md:py-20">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-[44px]">{t.faq_t}</h2>
        <div className="mt-8 divide-y border-y" style={{ borderColor: LINE }}>
          {t.faq.map(([q, a]) => (
            <details key={q} className="group py-5" style={{ borderColor: LINE }}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
                {q}
                <span className="text-2xl font-normal transition group-open:rotate-45" style={{ color: RED }}>+</span>
              </summary>
              <p className="mt-2 leading-relaxed" style={{ color: MUTED }}>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto max-w-5xl rounded-3xl px-6 py-12 text-center text-white md:py-16" style={{ background: INK }}>
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight md:text-4xl">{t.final_t}</h2>
          <button onClick={() => startWith("free")} className={`${btn} mt-7`} style={{ background: RED }}>{t.final_cta}</button>
        </div>
      </section>

      <div className="pb-24 md:pb-0">
        <SiteFooter lang={lang} onLang={setLang} />
      </div>

      {/* CTA fijo móvil */}
      {!flowVisible && step !== "done" && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 p-3 backdrop-blur md:hidden" style={{ borderColor: LINE, paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}>
          <button onClick={() => startWith(plan)} className={`${btn} w-full`} style={{ background: RED }}>
            {step === "start" ? t.mobile_cta : lang === "es" ? "Continuar →" : "Continue →"}
          </button>
        </div>
      )}
    </div>
  );
}
