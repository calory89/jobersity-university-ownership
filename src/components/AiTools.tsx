import { useEffect, useRef, useState } from "react";
import { aiTool, AiKind, AiDoc, track } from "@/lib/jb";
import { CONFIG } from "@/config";
import type { Lang } from "@/lib/i18n";

const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#5B6472";
const LINE = "#E5E7EB";
const SOFT = "#FFF4F4";

export const TOOLS: Record<Lang, { k: AiKind; icon: string; label: string; hint: string }[]> = {
  es: [
    { k: "prep", icon: "🎯", label: "Preparar la entrevista", hint: "Preguntas probables y cómo responderlas con tu experiencia" },
    { k: "tailor", icon: "📄", label: "CV para esta oferta", hint: "Resumen y logros reescritos para esta oferta, sin inventar nada" },
    { k: "linkedin", icon: "💬", label: "Mensaje al recruiter", hint: "A quién buscar en LinkedIn y qué escribirle" },
    { k: "followup", icon: "📨", label: "Email de seguimiento", hint: "Si no te contestan en 5-7 días" },
    { k: "negotiate", icon: "💶", label: "Negociar el salario", hint: "Guion y argumentos para pedir más" },
  ],
  en: [
    { k: "prep", icon: "🎯", label: "Prepare the interview", hint: "Likely questions and how to answer with your experience" },
    { k: "tailor", icon: "📄", label: "CV for this job", hint: "Summary and achievements rewritten for this job, nothing invented" },
    { k: "linkedin", icon: "💬", label: "Message the recruiter", hint: "Who to find on LinkedIn and what to write" },
    { k: "followup", icon: "📨", label: "Follow-up email", hint: "If they don't reply in 5-7 days" },
    { k: "negotiate", icon: "💶", label: "Negotiate salary", hint: "Script and arguments to ask for more" },
  ],
};

const LABELS: Record<Lang, Record<string, string>> = {
  es: {
    role_summary: "Qué necesita de verdad el puesto", likely_questions: "Preguntas que te harán", stories: "Historias que debes preparar", questions_to_ask: "Preguntas para hacer tú", watch_out: "Puntos débiles y cómo tratarlos",
    known: "Lo que dice la oferta del sueldo", approach: "Estrategia", script: "Qué decir, en orden", leverage: "Tus argumentos", beyond_salary: "Además del sueldo, negocia", avoid: "Evita",
    who: "A quién escribir", connection_note: "Nota para la invitación", message: "Mensaje cuando acepte", search_query: "Búsqueda en LinkedIn",
    subject: "Asunto", email: "Email", second: "Segundo seguimiento (a los 10 días)",
    headline: "Titular", summary: "Resumen para esta oferta", bullets: "Logros reescritos", keywords: "Palabras clave que debes incluir", missing: "Lo que piden y tu CV no demuestra (no lo añadas si no es verdad)",
    score: "Nota", verdict: "Veredicto", strengths: "Puntos fuertes", fixes: "Qué cambiar", linkedin_headline: "Titular de LinkedIn mejorado", summary_rewrite: "Extracto (About) mejorado", best_roles: "Puestos a los que deberías apuntar",
    good: "Lo que ha funcionado", improve: "Qué mejorar", better_answer: "Una respuesta más fuerte", follow_up: "Siguiente pregunta que te harían",
    q: "Pregunta", tip: "Cómo responder", fix: "Cambio", why: "Por qué", gap: "Punto", story: "Historia",
  },
  en: {
    role_summary: "What the role really needs", likely_questions: "Questions you'll get", stories: "Stories to prepare", questions_to_ask: "Questions to ask them", watch_out: "Weak spots and how to handle them",
    known: "What the posting says about pay", approach: "Strategy", script: "What to say, in order", leverage: "Your arguments", beyond_salary: "Beyond salary, negotiate", avoid: "Avoid",
    who: "Who to contact", connection_note: "Invitation note", message: "Message once they accept", search_query: "LinkedIn search",
    subject: "Subject", email: "Email", second: "Second follow-up (day 10)",
    headline: "Headline", summary: "Summary for this job", bullets: "Rewritten achievements", keywords: "Keywords to include", missing: "Asked for but not shown in your CV (don't add it unless true)",
    score: "Score", verdict: "Verdict", strengths: "Strengths", fixes: "What to change", linkedin_headline: "Better LinkedIn headline", summary_rewrite: "Better About section", best_roles: "Roles you should target",
    good: "What worked", improve: "What to improve", better_answer: "A stronger answer", follow_up: "Likely follow-up question",
    q: "Question", tip: "How to answer", fix: "Change", why: "Why", gap: "Point", story: "Story",
  },
};

function toText(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return v.map((x) => `• ${toText(x)}`).join("\n");
  if (typeof v === "object") return Object.values(v as Record<string, unknown>).map(toText).filter(Boolean).join(" — ");
  return "";
}

function Copy({ text, lang }: { text: string; lang: Lang }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        } catch {
          /* nada */
        }
      }}
      className="shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-bold"
      style={{ borderColor: LINE, color: ok ? "#166534" : MUTED }}
    >
      {ok ? (lang === "es" ? "Copiado" : "Copied") : lang === "es" ? "Copiar" : "Copy"}
    </button>
  );
}

function Value({ v, lang }: { v: unknown; lang: Lang }) {
  const L = LABELS[lang];
  if (v == null || v === "") return <p className="text-sm" style={{ color: MUTED }}>—</p>;
  if (typeof v === "string" || typeof v === "number") return <p className="whitespace-pre-line text-sm leading-relaxed">{String(v)}</p>;
  if (Array.isArray(v))
    return (
      <ul className="space-y-2">
        {v.map((x, i) => (
          <li key={i} className="flex gap-2 text-sm leading-relaxed">
            <span style={{ color: RED }}>•</span>
            <div className="min-w-0 flex-1">
              {typeof x === "object" && x !== null ? (
                Object.entries(x as Record<string, unknown>).map(([k, y]) => (
                  <p key={k} className={k === "q" || k === "fix" || k === "gap" ? "font-semibold" : ""} style={k === "tip" || k === "why" ? { color: MUTED } : undefined}>
                    {k === "q" || k === "fix" || k === "gap" || k === "story" ? "" : k === "tip" || k === "why" ? "→ " : `${L[k] || k}: `}
                    {toText(y)}
                  </p>
                ))
              ) : (
                <span>{String(x)}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    );
  return <p className="text-sm">{toText(v)}</p>;
}

export function DocView({ content, lang }: { content: unknown; lang: Lang }) {
  const L = LABELS[lang];
  if (!content || typeof content !== "object") return null;
  return (
    <div className="space-y-4">
      {Object.entries(content as Record<string, unknown>).map(([k, v]) => (
        <div key={k}>
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: INK }}>{L[k] || k.replace(/_/g, " ")}</p>
            <Copy text={toText(v)} lang={lang} />
          </div>
          <Value v={v} lang={lang} />
        </div>
      ))}
    </div>
  );
}

function errText(e: string | undefined, lang: Lang): string {
  const es = lang === "es";
  if (e === "limit") return es ? "Has llegado al límite de hoy. Vuelve mañana o pásate a Pro para tener muchas más." : "You've hit today's limit. Come back tomorrow or go Pro for many more.";
  if (e === "need_cv") return es ? "Primero sube tu CV para que la IA lo lea." : "Upload your CV first so our AI can read it.";
  return es ? "No ha salido bien. Inténtalo otra vez en un momento." : "That didn't work. Please try again in a moment.";
}

export function AiToolsBox({ lead, match, lang }: { lead: string; match: number; lang: Lang }) {
  const [active, setActive] = useState<AiKind | null>(null);
  const [docs, setDocs] = useState<Partial<Record<AiKind, AiDoc>>>({});
  const [busy, setBusy] = useState<AiKind | null>(null);
  const [secs, setSecs] = useState(0);
  const [mock, setMock] = useState(false);

  async function run(k: AiKind, refresh = false) {
    setMock(false);
    setActive(k);
    if (docs[k]?.status === "done" && !refresh) return;
    setBusy(k);
    setSecs(0);
    track("ai_tool", { kind: k }, lead);
    const d = await aiTool(lead, k, match, refresh, () => setSecs((s) => s + 2.5));
    setDocs((x) => ({ ...x, [k]: d }));
    setBusy(null);
  }

  const doc = active ? docs[active] : undefined;
  return (
    <div className="mt-3 rounded-xl border p-3" style={{ borderColor: LINE, background: "#FCFCFD" }}>
      <p className="mb-1 text-xs font-extrabold uppercase tracking-wide" style={{ color: RED }}>🤖 {lang === "es" ? "Tu asistente para esta oferta" : "Your assistant for this job"}</p>
      <p className="mb-2 text-[11px]" style={{ color: MUTED }}>
        {lang === "es"
          ? `Cada documento nuevo cuenta como 1 uso (gratis: ${CONFIG.freeAiPerDay} al día · Pro: ${CONFIG.proAiPerDay}). Son propuestas: revísalas antes de usarlas.`
          : `Each new document counts as 1 use (free: ${CONFIG.freeAiPerDay} a day · Pro: ${CONFIG.proAiPerDay}). They're suggestions: review before using.`}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {TOOLS[lang].map((t) => (
          <button
            key={t.k}
            type="button"
            title={t.hint}
            onClick={() => run(t.k)}
            className="rounded-lg border px-2.5 py-1.5 text-xs font-bold transition"
            style={active === t.k ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: LINE, background: "#fff" }}
          >
            {t.icon} {t.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => { setActive(null); setMock(true); track("ai_tool", { kind: "mock_open" }, lead); }}
          className="rounded-lg border px-2.5 py-1.5 text-xs font-bold transition"
          style={mock ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: RED, background: "#fff", color: RED }}
        >
          🎙️ {lang === "es" ? "Simulacro de entrevista" : "Mock interview"}
        </button>
      </div>
      {mock && (
        <div className="mt-3 rounded-lg border bg-white p-3" style={{ borderColor: LINE }}>
          <MockInterview lead={lead} match={match} lang={lang} />
        </div>
      )}
      {active && !mock && (
        <div className="mt-3 rounded-lg border bg-white p-3" style={{ borderColor: LINE }} aria-live="polite">
          {busy === active ? (
            <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: RED }}>
              <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} />
              {lang === "es" ? `La IA lo está preparando… ${Math.round(secs)} s` : `Our AI is preparing it… ${Math.round(secs)}s`}
            </p>
          ) : doc?.status === "done" ? (
            <>
              <p className="mb-3 text-xs" style={{ color: MUTED }}>{TOOLS[lang].find((x) => x.k === active)?.hint}</p>
              <DocView content={doc.content} lang={lang} />
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs" style={{ color: MUTED }}>
                <button type="button" onClick={() => run(active, true)} className="font-bold underline">
                  {lang === "es" ? "Generar otra versión (1 uso)" : "Generate another version (1 use)"}
                </button>
                <span>{lang === "es" ? "¿Te ha servido?" : "Was it useful?"}</span>
                <button type="button" aria-label={lang === "es" ? "Sí, útil" : "Yes, useful"} onClick={() => track("ai_feedback", { kind: active, v: 1 }, lead)} className="rounded border px-1.5" style={{ borderColor: LINE }}>👍</button>
                <button type="button" aria-label={lang === "es" ? "No, poco útil" : "No, not useful"} onClick={() => track("ai_feedback", { kind: active, v: -1 }, lead)} className="rounded border px-1.5" style={{ borderColor: LINE }}>👎</button>
              </div>
            </>
          ) : doc ? (
            <p className="text-sm font-semibold" style={{ color: RED }}>{errText(doc.error, lang)}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

type SR = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

// Simulacro de entrevista: la IA hace las preguntas probables de ESTA oferta y puntúa tus respuestas (escritas o habladas)
export function MockInterview({ lead, match, lang }: { lead: string; match: number; lang: Lang }) {
  const es = lang === "es";
  const [qs, setQs] = useState<string[] | null>(null);
  const [err, setErr] = useState("");
  const [i, setI] = useState(0);
  const [ans, setAns] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<AiDoc | null>(null);
  const [rec, setRec] = useState(false);
  const [scores, setScores] = useState<number[]>([]);
  const srRef = useRef<SR | null>(null);
  const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  const SRC = W.SpeechRecognition || W.webkitSpeechRecognition;

  useEffect(() => {
    let off = false;
    aiTool(lead, "prep", match).then((d) => {
      if (off) return;
      const c = d.content as { likely_questions?: { q?: string }[] } | undefined;
      const list = (c?.likely_questions || []).map((x) => (typeof x === "string" ? x : x?.q || "")).filter(Boolean);
      if (d.status === "done" && list.length) setQs(list.slice(0, 6));
      else setErr(errText(d.error, lang));
    });
    return () => {
      off = true;
      srRef.current?.stop();
    };
  }, [lead, match, lang]);

  function mic() {
    if (!SRC) return;
    if (rec) {
      srRef.current?.stop();
      return;
    }
    const r = new SRC();
    r.lang = es ? "es-ES" : "en-GB";
    r.interimResults = false;
    r.continuous = true;
    const base = ans ? ans.trim() + " " : "";
    let said = "";
    r.onresult = (e) => {
      for (let k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) said += e.results[k][0].transcript + " ";
      setAns((base + said).trim());
    };
    r.onend = () => setRec(false);
    r.onerror = () => setRec(false);
    srRef.current = r;
    setRec(true);
    r.start();
  }

  async function evaluate() {
    if (!qs || ans.trim().length < 3) return;
    srRef.current?.stop();
    setBusy(true);
    track("ai_tool", { kind: "answer" }, lead);
    const d = await aiTool(lead, "answer", match, true, undefined, { question: qs[i], answer: ans.trim() });
    setRes(d);
    const sc = (d.content as { score?: number } | undefined)?.score;
    if (typeof sc === "number") setScores((x) => [...x, sc]);
    setBusy(false);
  }

  function next() {
    setI((x) => x + 1);
    setAns("");
    setRes(null);
  }

  if (err) return <p className="text-sm font-semibold" style={{ color: RED }}>{err}</p>;
  if (!qs) return <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: RED }}><span className="h-2 w-2 animate-pulse rounded-full" style={{ background: RED }} />{es ? "Preparando las preguntas de esta oferta…" : "Preparing this job's questions…"}</p>;
  if (i >= qs.length) {
    const avg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;
    return (
      <div className="text-center">
        <p className="text-lg font-extrabold">{es ? "¡Simulacro terminado!" : "Mock interview done!"}</p>
        {avg !== null && <p className="mt-1 text-sm" style={{ color: MUTED }}>{es ? `Nota media: ${avg}/10` : `Average score: ${avg}/10`}</p>}
        <button type="button" onClick={() => { setI(0); setScores([]); setAns(""); setRes(null); }} className="mt-3 rounded-lg border px-3 py-1.5 text-sm font-bold" style={{ borderColor: LINE }}>{es ? "Repetir" : "Start again"}</button>
      </div>
    );
  }
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: MUTED }}>{es ? `Pregunta ${i + 1} de ${qs.length}` : `Question ${i + 1} of ${qs.length}`}</p>
      <p className="mt-1 font-bold leading-snug">{qs[i]}</p>
      {!res && (
        <>
          <label className="sr-only" htmlFor={`mock-${match}`}>{es ? "Tu respuesta" : "Your answer"}</label>
          <textarea id={`mock-${match}`} value={ans} onChange={(e) => setAns(e.target.value)} rows={4} placeholder={es ? "Responde como en la entrevista real (o pulsa el micro y habla)…" : "Answer as you would in the real interview (or tap the mic and speak)…"} className="mt-2 w-full rounded-lg border p-3 text-sm outline-none focus:border-[#E8192C]" style={{ borderColor: LINE }} />
          <div className="mt-2 flex flex-wrap gap-2">
            {SRC && (
              <button type="button" onClick={mic} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={rec ? { background: RED, color: "#fff" } : { background: "#F3F4F6", color: INK }}>
                {rec ? (es ? "⏹ Parar" : "⏹ Stop") : es ? "🎙️ Hablar" : "🎙️ Speak"}
              </button>
            )}
            <button type="button" disabled={busy || ans.trim().length < 3} onClick={evaluate} className="rounded-lg px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50" style={{ background: INK }}>
              {busy ? (es ? "Evaluando… (≈20 s)" : "Scoring… (≈20s)") : es ? "Evaluar mi respuesta" : "Score my answer"}
            </button>
            <button type="button" onClick={next} className="text-sm font-semibold underline" style={{ color: MUTED }}>{es ? "Saltar" : "Skip"}</button>
          </div>
        </>
      )}
      {res && (
        <div className="mt-3">
          {res.status === "done" ? <DocView content={res.content} lang={lang} /> : <p className="text-sm font-semibold" style={{ color: RED }}>{errText(res.error, lang)}</p>}
          <button type="button" onClick={next} className="mt-3 rounded-lg px-3 py-1.5 text-sm font-bold text-white" style={{ background: RED }}>{es ? "Siguiente pregunta →" : "Next question →"}</button>
        </div>
      )}
    </div>
  );
}

// Nota del perfil (0-100) con mejoras concretas
export function ProfileScore({ lead, lang, hasCv }: { lead: string; lang: Lang; hasCv: boolean }) {
  const [doc, setDoc] = useState<AiDoc | null>(null);
  const [busy, setBusy] = useState(false);
  const es = lang === "es";
  const c = doc?.status === "done" ? (doc.content as { score?: number; verdict?: string }) : null;
  async function run(refresh = false) {
    setBusy(true);
    track("ai_tool", { kind: "score" }, lead);
    setDoc(await aiTool(lead, "score", null, refresh));
    setBusy(false);
  }
  if (!hasCv) return null;
  return (
    <div className="mt-4 rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: RED }}>📈 {es ? "Nota de tu CV" : "Your CV score"}</p>
          <p className="mt-1 text-sm" style={{ color: MUTED }}>
            {es ? "Cuánto te ayuda tu CV a conseguir entrevistas y qué cambiar para subirla." : "How much your CV helps you get interviews, and what to change to raise it."}
          </p>
        </div>
        {c?.score != null ? (
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14">
              <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90" aria-hidden>
                <circle cx="18" cy="18" r="15.5" fill="none" stroke={LINE} strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke={c.score >= 75 ? "#16A34A" : c.score >= 55 ? "#D97706" : RED} strokeWidth="3.5" strokeDasharray={`${(c.score / 100) * 97.4} 97.4`} strokeLinecap="round" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">{c.score}</span>
            </div>
          </div>
        ) : (
          <button type="button" disabled={busy} onClick={() => run()} className="rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60" style={{ background: INK }}>
            {busy ? (es ? "Analizando… (≈20 s)" : "Analysing… (≈20s)") : es ? "Calcular mi nota gratis" : "Get my free score"}
          </button>
        )}
      </div>
      {doc?.status === "done" && (
        <details className="mt-3" open>
          <summary className="cursor-pointer text-sm font-bold">{c?.verdict}</summary>
          <div className="mt-3">
            <DocView content={Object.fromEntries(Object.entries(doc.content as Record<string, unknown>).filter(([k]) => k !== "score" && k !== "verdict"))} lang={lang} />
          </div>
        </details>
      )}
      {doc && doc.status !== "done" && !busy && <p className="mt-2 text-sm font-semibold" style={{ color: RED }}>{errText(doc.error, lang)}</p>}
    </div>
  );
}

export const SOFT_BG = SOFT;
