import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Shell, CopyText, RED, INK, MUTED, LINE, SOFT } from "@/components/Site";
import { setMeta } from "@/lib/seo";
import { track } from "@/lib/jb";
import { billingNote } from "@/lib/pay";
import { CONFIG } from "@/config";
import type { Lang } from "@/lib/i18n";

type Page = "pricing" | "how" | "help" | "about";

const PATHS: Record<Page, Record<Lang, string>> = {
  pricing: { es: "/precios", en: "/pricing" },
  how: { es: "/como-aplicamos", en: "/how-we-apply" },
  help: { es: "/ayuda", en: "/help" },
  about: { es: "/sobre-nosotros", en: "/about" },
};

// Comparativa línea a línea de los dos planes
function rows(es: boolean): [string, string, string][] {
  return [
    [es ? "Búsqueda diaria de ofertas que encajan contigo" : "Daily search for jobs that fit you", "✓", "✓"],
    [es ? "Candidaturas enviadas por ti" : "Applications sent for you", es ? `Hasta ${CONFIG.freeAppsPerMonth} al mes` : `Up to ${CONFIG.freeAppsPerMonth} a month`, es ? "Sin límite mensual" : "No monthly cap"],
    [es ? "CV adaptado a cada oferta" : "CV tailored to each job", "✓", "✓"],
    [es ? "Carta adaptada a cada oferta con IA" : "AI cover letter for each job", "—", "✓"],
    [es ? "Asistente IA (entrevista, CV, mensaje al recruiter, seguimiento, sueldo)" : "AI assistant (interview, CV, recruiter message, follow-up, salary)", es ? `${CONFIG.freeAiPerDay} usos al día` : `${CONFIG.freeAiPerDay} uses a day`, es ? `${CONFIG.proAiPerDay} usos al día` : `${CONFIG.proAiPerDay} uses a day`],
    [es ? "Simulacro de entrevista con voz" : "Voice mock interview", "✓", "✓"],
    [es ? "Nota de tu CV y qué cambiar" : "CV score and what to change", "✓", "✓"],
    [es ? "Prioridad en la cola de envío" : "Priority in the send queue", "—", "✓"],
    [es ? "Avisos por email (y WhatsApp si nos lo dejas)" : "Email alerts (and WhatsApp if you share it)", "✓", "✓"],
    [es ? "Garantía: al menos 1 entrevista al mes o te devolvemos el mes" : "Guarantee: at least 1 interview a month or that month back", "—", "✓"],
  ];
}

function Pricing({ lang }: { lang: Lang }) {
  const es = lang === "es";
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Precios" : "Pricing"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>
        {es ? "Empieza gratis. Pásate a Pro cuando quieras que apliquemos sin límite y con garantía." : "Start free. Go Pro when you want us to apply without limits and with a guarantee."}
      </p>
      <div className="mt-8 overflow-x-auto rounded-2xl border" style={{ borderColor: LINE }}>
        <table className="w-full min-w-[520px] text-left text-sm">
          <caption className="sr-only">{es ? "Comparativa de planes" : "Plan comparison"}</caption>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              <th scope="col" className="p-4" />
              <th scope="col" className="p-4"><span className="block text-base font-extrabold">{es ? "Gratis" : "Free"}</span><span className="text-2xl font-extrabold">0 €</span></th>
              <th scope="col" className="p-4" style={{ background: SOFT }}><span className="block text-base font-extrabold" style={{ color: RED }}>Pro</span><span className="text-2xl font-extrabold">{CONFIG.proPriceEur} €</span><span className="font-semibold" style={{ color: MUTED }}> {es ? "/ mes" : "/ month"}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows(es).map(([f, a, b]) => (
              <tr key={f} className="border-t" style={{ borderColor: LINE }}>
                <th scope="row" className="p-4 font-semibold">{f}</th>
                <td className="p-4" style={{ color: a === "—" ? MUTED : INK }}>{a === "✓" ? <span aria-label={es ? "Incluido" : "Included"}>✓</span> : a === "—" ? <span aria-label={es ? "No incluido" : "Not included"}>—</span> : a}</td>
                <td className="p-4 font-semibold" style={{ background: SOFT }}>{b === "✓" ? <span aria-label={es ? "Incluido" : "Included"}>✓</span> : b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link to={`${es ? "/es" : "/en"}#empezar`} onClick={() => track("pricing_cta", { plan: "free" })} className="rounded-xl border-2 px-5 py-3 text-center font-bold" style={{ borderColor: INK }}>{es ? "Empezar gratis" : "Start free"}</Link>
        <Link to={`${es ? "/es" : "/en"}?plan=pro#empezar`} onClick={() => track("pricing_cta", { plan: "pro" })} className="rounded-xl px-5 py-3 text-center font-bold text-white" style={{ background: RED }}>{es ? "Empezar con Pro" : "Start with Pro"}</Link>
      </div>
      <p className="mt-3 text-sm" style={{ color: MUTED }}>{billingNote(lang)} {es ? "Primero te das de alta gratis; pagas Pro desde tu panel cuando quieras." : "You sign up free first; you pay for Pro from your dashboard whenever you want."}</p>

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border p-6" style={{ borderColor: LINE }}>
          <h2 className="text-xl font-extrabold">🛡️ {es ? "La garantía Pro" : "The Pro guarantee"}</h2>
          <p className="mt-2 text-sm" style={{ color: MUTED }}>
            {es
              ? "Si en un mes de Pro no consigues ninguna entrevista, te devolvemos ese mes. Cuenta cualquier llamada, videollamada o reunión con una empresa a la que hayas aplicado con nosotros, incluida una primera llamada de selección."
              : "If you don't get a single interview in a month of Pro, we refund that month. Any call, video call or meeting with a company you applied to through us counts, including a first screening call."}
          </p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {(es
              ? ["Tu CV subido para que la IA elija bien.", "Candidaturas activas todo el mes (sin pausar).", "Marca en tu panel cada entrevista que te salga.", "Reclámala desde el panel en los 15 días siguientes; devolvemos en máx. 10 días laborables."]
              : ["Your CV uploaded so our AI picks well.", "Applications on all month (not paused).", "Mark every interview you get in your dashboard.", "Claim it from your dashboard within 15 days; refunded within 10 working days."]
            ).map((x) => <li key={x} className="flex gap-2"><span style={{ color: RED }} aria-hidden>✓</span>{x}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border p-6" style={{ borderColor: LINE }}>
          <h2 className="text-xl font-extrabold">{es ? "Preguntas sobre el pago" : "Payment questions"}</h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div><dt className="font-bold">{es ? "¿Hay permanencia?" : "Is there a lock-in?"}</dt><dd style={{ color: MUTED }}>{es ? "No. Lo dejas cuando quieras." : "No. Stop whenever you want."}</dd></div>
            <div><dt className="font-bold">{es ? "¿Qué pasa si vuelvo al plan gratis?" : "What happens if I go back to the free plan?"}</dt><dd style={{ color: MUTED }}>{es ? `Tu panel, tus candidaturas enviadas y tus entrevistas se quedan como están. Desde ese momento se aplican los límites del plan gratis: hasta ${CONFIG.freeAppsPerMonth} candidaturas al mes y ${CONFIG.freeAiPerDay} usos de IA al día.` : `Your dashboard, sent applications and interviews stay as they are. From then on the free plan limits apply: up to ${CONFIG.freeAppsPerMonth} applications a month and ${CONFIG.freeAiPerDay} AI uses a day.`}</dd></div>
            <div><dt className="font-bold">{es ? "¿Puedo pedir factura?" : "Can I get an invoice?"}</dt><dd style={{ color: MUTED }}>{es ? "Sí, a tu nombre o al de tu empresa. Pídela respondiendo al email de pago." : "Yes, in your name or your company's. Ask by replying to the payment email."}</dd></div>
            <div><dt className="font-bold">{es ? "¿Puedo desistir?" : "Can I withdraw?"}</dt><dd style={{ color: MUTED }}>{es ? "Si estás en la UE, tienes 14 días para desistir." : "If you're in the EU, you have 14 days to withdraw."}</dd></div>
            <div><dt className="font-bold">{es ? "¿Qué pasa con los usos de IA?" : "What about AI uses?"}</dt><dd style={{ color: MUTED }}>{es ? `Cada documento que pides cuenta como un uso; volver a verlo no. Gratis: ${CONFIG.freeAiPerDay} al día; Pro: ${CONFIG.proAiPerDay}.` : `Each document you request counts as one use; viewing it again doesn't. Free: ${CONFIG.freeAiPerDay} a day; Pro: ${CONFIG.proAiPerDay}.`}</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}

function How({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const steps: [string, string][] = es
    ? [
        ["Buscamos ofertas cada día", "Recogemos ofertas de portales y agregadores de empleo (Adzuna, Himalayas, Arbeitnow, Get on Board) y de las páginas de empleo de empresas que usan Greenhouse o Ashby. Descartamos las que no encajan con tu puesto, tu sitio, tus idiomas o tu sueldo mínimo."],
        ["Puntuamos el encaje", "La IA compara cada oferta con tu CV y le da un porcentaje. Solo preparamos candidaturas para las de 75 % o más, y en tu panel ves por qué encaja cada una."],
        ["Preparamos tu CV y tu carta", "Para cada oferta, la IA reordena y reescribe tu experiencia para lo que pide esa empresa. No añade nada que no esté en tu CV. En tu panel puedes leer la carta antes de que salga."],
        ["Lo enviamos con tu permiso", "Solo enviamos candidaturas si activas «Aplicad por mí», y puedes pausarlo cuando quieras. Nuestro equipo envía cada candidatura al contacto de la oferta. Si una oferta solo admite candidaturas en su propio portal, la tienes en tu panel con el enlace para aplicar tú."],
        ["Te avisamos y te preparamos", "Cuando una empresa responde, márcalo en el panel: te ayudamos a preparar la entrevista con preguntas probables, un simulacro con voz y un guion para negociar el sueldo."],
      ]
    : [
        ["We look for jobs every day", "We collect jobs from job boards and aggregators (Adzuna, Himalayas, Arbeitnow, Get on Board) and from career pages of companies that use Greenhouse or Ashby. We drop those that don't fit your role, location, languages or minimum salary."],
        ["We score the fit", "Our AI compares each job with your CV and gives it a percentage. We only prepare applications for those at 75% or more, and your dashboard shows why each one fits."],
        ["We prepare your CV and letter", "For each job, the AI reorders and rewrites your experience for what that company asks for. It adds nothing that isn't in your CV. You can read the letter in your dashboard before it goes out."],
        ["We send it with your permission", "We only send applications if you turn on “Apply for me”, and you can pause it anytime. Our team sends each application to the job's contact. If a job only accepts applications through its own portal, it's in your dashboard with the link to apply yourself."],
        ["We tell you and prep you", "When a company replies, mark it in your dashboard: we help you prepare the interview with likely questions, a voice mock interview and a salary negotiation script."],
      ];
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Cómo enviamos tus candidaturas" : "How we send your applications"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>{es ? "Sin cajas negras: esto es exactamente lo que hace tu agente." : "No black boxes: this is exactly what your agent does."}</p>
      <ol className="mt-8 space-y-4">
        {steps.map(([h, d], i) => (
          <li key={h} className="flex gap-4 rounded-2xl border p-5" style={{ borderColor: LINE }}>
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: RED }}>{i + 1}</span>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold">{h}</h2>
              <p className="mt-1" style={{ color: MUTED }}>{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <section className="mt-10 rounded-2xl p-6" style={{ background: "#F8FAFC" }}>
        <h2 className="text-xl font-extrabold">{es ? "Lo que nunca hacemos" : "What we never do"}</h2>
        <ul className="mt-3 space-y-2">
          {(es
            ? ["Inventar experiencia, títulos o cifras en tu CV.", "Aplicar sin tu permiso, o seguir aplicando si lo pausas.", "Vender tu CV o compartirlo con nadie más que las empresas a las que aplicas.", "Aplicar a ofertas fuera de tus preferencias."]
            : ["Invent experience, degrees or figures in your CV.", "Apply without your permission, or keep applying if you pause.", "Sell your CV or share it with anyone but the companies you apply to.", "Apply to jobs outside your preferences."]
          ).map((x) => <li key={x} className="flex gap-2"><span style={{ color: RED }} aria-hidden>✕</span>{x}</li>)}
        </ul>
        <p className="mt-4 text-sm" style={{ color: MUTED }}>
          {es ? "¿No quieres que apliquemos en tu empresa actual? Dínoslo y la excluimos: " : "Don't want us to apply at your current company? Tell us and we'll exclude it: "}
          <CopyText text={CONFIG.contactEmail} lang={lang} />
        </p>
      </section>
      <Link to={`${es ? "/es" : "/en"}#empezar`} className="mt-8 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Activar mi agente gratis" : "Activate my agent free"}</Link>
    </>
  );
}

function Help({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const groups: [string, [string, string][]][] = es
    ? [
        ["Empezar", [
          ["¿Qué formatos de CV aceptáis?", "PDF, Word (.docx) o texto, hasta 4,5 MB. Si tu CV es un .doc antiguo o un PDF escaneado (una foto), expórtalo de nuevo como PDF desde Word o Google Docs."],
          ["¿Puedo usar mi LinkedIn en lugar del CV?", "Sí: en LinkedIn ve a tu perfil → Más → Guardar en PDF y súbelo. También puedes pegar el texto de tu perfil."],
          ["¿Cuánto tarda?", "La IA lee tu CV en unos 60 segundos. Las primeras ofertas suelen aparecer en tu panel en menos de una hora."],
        ]],
        ["Mi panel", [
          ["He perdido el enlace de mi panel", "Entra en «Acceder» desde cualquier página. Si ya lo abriste en este navegador, aparece directamente."],
          ["¿Cómo dejo de recibir candidaturas?", "En tu panel, «Pausar candidaturas». Puedes reactivarlo cuando quieras."],
          ["¿Cómo cambio el puesto o las ciudades?", "En tu panel, «Editar búsqueda»."],
          ["¿Cómo borro mi cuenta?", "Al final de tu panel, «Borrar mi cuenta y todos mis datos»."],
        ]],
        ["Pro y garantía", [
          ["¿Cómo reclamo la garantía?", "Desde tu panel, botón «Reclamar garantía», en los 15 días siguientes al fin del mes."],
          ["¿Cómo cancelo Pro?", "No hay permanencia. Escríbenos y lo cancelamos ese mismo día."],
        ]],
      ]
    : [
        ["Getting started", [
          ["Which CV formats do you accept?", "PDF, Word (.docx) or text, up to 4.5 MB. If your CV is an old .doc or a scanned PDF (a photo), export it again as PDF from Word or Google Docs."],
          ["Can I use LinkedIn instead of a CV?", "Yes: on LinkedIn go to your profile → More → Save to PDF and upload it. You can also paste your profile text."],
          ["How long does it take?", "Our AI reads your CV in about 60 seconds. The first jobs usually show up in your dashboard within an hour."],
        ]],
        ["My dashboard", [
          ["I lost my dashboard link", "Use “Log in” from any page. If you opened it in this browser before, it shows up straight away."],
          ["How do I stop applications?", "In your dashboard, “Pause applications”. Turn it back on anytime."],
          ["How do I change the role or cities?", "In your dashboard, “Edit search”."],
          ["How do I delete my account?", "At the bottom of your dashboard, “Delete my account and all my data”."],
        ]],
        ["Pro and guarantee", [
          ["How do I claim the guarantee?", "From your dashboard, the “Claim guarantee” button, within 15 days of the end of the month."],
          ["How do I cancel Pro?", "There's no lock-in. Email us and we cancel it the same day."],
        ]],
      ];
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Centro de ayuda" : "Help centre"}</h1>
      <p className="mt-3" style={{ color: MUTED }}>{es ? "Respuestas cortas a lo que más nos preguntan." : "Short answers to what we're asked most."}</p>
      {groups.map(([g, qs]) => (
        <section key={g} className="mt-8">
          <h2 className="text-xl font-extrabold">{g}</h2>
          <div className="mt-3 divide-y border-y" style={{ borderColor: LINE }}>
            {qs.map(([q, a]) => (
              <details key={q} className="py-3">
                <summary className="cursor-pointer font-bold">{q}</summary>
                <p className="mt-1" style={{ color: MUTED }}>{a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <section className="mt-10 rounded-2xl border p-6" style={{ borderColor: LINE }}>
        <h2 className="text-xl font-extrabold">{es ? "¿No está tu duda?" : "Didn't find it?"}</h2>
        <p className="mt-2" style={{ color: MUTED }}>{es ? "Escríbenos y te respondemos en 1 día laborable:" : "Email us and we'll reply within 1 working day:"} <CopyText text={CONFIG.contactEmail} lang={lang} /></p>
      </section>
    </>
  );
}

function About({ lang }: { lang: Lang }) {
  const es = lang === "es";
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Quiénes somos" : "About us"}</h1>
      <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed" style={{ color: "#374151" }}>
        <p>{es ? "Buscar trabajo se ha convertido en otro trabajo: revisar decenas de webs, rellenar los mismos formularios y adaptar el CV una y otra vez para no recibir respuesta." : "Looking for work has become a job in itself: checking dozens of sites, filling in the same forms and rewriting your CV again and again, often for no reply."}</p>
        <p>{es ? "Jobersity hace esa parte por ti. Un agente con IA busca cada día las ofertas que encajan contigo, prepara una candidatura adaptada para cada una sin inventar nada y, con tu permiso, la envía. Tú te quedas con lo que importa: las entrevistas." : "Jobersity does that part for you. An AI agent finds the jobs that fit you every day, prepares a tailored application for each without inventing anything and, with your permission, sends it. You keep what matters: the interviews."}</p>
        <p>{es ? "Jobersity es un producto de Equinox Investment Group LLC. Trabajamos en español y en inglés, empezando por España, Latinoamérica y Europa." : "Jobersity is a product of Equinox Investment Group LLC. We work in Spanish and English, starting with Spain, Latin America and Europe."}</p>
      </div>
      <p className="mt-8" style={{ color: MUTED }}>{es ? "Contacto: " : "Contact: "}<CopyText text={CONFIG.contactEmail} lang={lang} /></p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={es ? "/como-aplicamos" : "/how-we-apply"} className="rounded-xl border px-5 py-3 font-bold" style={{ borderColor: INK }}>{es ? "Cómo enviamos las candidaturas" : "How we send applications"}</Link>
        <Link to={`${es ? "/es" : "/en"}#empezar`} className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Probar gratis" : "Try it free"}</Link>
      </div>
    </>
  );
}

const META: Record<Page, Record<Lang, [string, string]>> = {
  pricing: {
    es: ["Precios: gratis o Pro con garantía de entrevista | Jobersity", `Plan gratuito con hasta ${CONFIG.freeAppsPerMonth} candidaturas al mes, o Pro por ${CONFIG.proPriceEur} €/mes: candidaturas sin límite, carta con IA y al menos 1 entrevista al mes o te devolvemos el mes.`],
    en: ["Pricing: free or Pro with an interview guarantee | Jobersity", `Free plan with up to ${CONFIG.freeAppsPerMonth} applications a month, or Pro for €${CONFIG.proPriceEur}/month: unlimited applications, AI cover letters and at least 1 interview a month or that month back.`],
  },
  how: {
    es: ["Cómo enviamos tus candidaturas | Jobersity", "Qué hace exactamente tu agente: de dónde salen las ofertas, cómo se puntúa el encaje, cómo se prepara tu CV sin inventar nada y cuándo se envía."],
    en: ["How we send your applications | Jobersity", "Exactly what your agent does: where jobs come from, how fit is scored, how your CV is prepared without inventing anything and when it's sent."],
  },
  help: {
    es: ["Centro de ayuda | Jobersity", "Respuestas sobre formatos de CV, tu panel, cómo pausar candidaturas, la garantía Pro y cómo borrar tu cuenta."],
    en: ["Help centre | Jobersity", "Answers on CV formats, your dashboard, pausing applications, the Pro guarantee and deleting your account."],
  },
  about: {
    es: ["Quiénes somos | Jobersity", "Jobersity es un agente de empleo con IA de Equinox Investment Group LLC que busca ofertas, prepara candidaturas y te ayuda con las entrevistas."],
    en: ["About us | Jobersity", "Jobersity is an AI job agent by Equinox Investment Group LLC that finds jobs, prepares applications and helps you with interviews."],
  },
};

export default function Info({ page, forced }: { page: Page; forced: Lang }) {
  const lang = forced;
  useEffect(() => {
    const [t, d] = META[page][lang];
    setMeta(t, d, PATHS[page][lang], lang, undefined, { alt: { es: PATHS[page].es, en: PATHS[page].en, "x-default": PATHS[page].es } });
    track("view_info", { page });
  }, [page, lang]);
  return (
    <Shell lang={lang}>
      {page === "pricing" && <Pricing lang={lang} />}
      {page === "how" && <How lang={lang} />}
      {page === "help" && <Help lang={lang} />}
      {page === "about" && <About lang={lang} />}
    </Shell>
  );
}
