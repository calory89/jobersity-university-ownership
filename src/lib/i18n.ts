// Jobersity — idioma y país. Español para países hispanohablantes, inglés para el resto.
export type Lang = "es" | "en";

const ES_COUNTRIES = new Set([
  "ES", "MX", "AR", "CO", "CL", "PE", "VE", "EC", "GT", "CU", "BO", "DO", "HN", "PY", "SV", "NI", "CR", "PA", "UY", "PR", "GQ",
]);

// Zona horaria → país, solo para los casos habituales (sin llamadas a servicios externos)
const TZ_COUNTRY: Record<string, string> = {
  "Europe/Madrid": "ES", "Atlantic/Canary": "ES", "Africa/Ceuta": "ES",
  "America/Mexico_City": "MX", "America/Cancun": "MX", "America/Monterrey": "MX", "America/Tijuana": "MX",
  "America/Argentina/Buenos_Aires": "AR", "America/Bogota": "CO", "America/Santiago": "CL", "America/Lima": "PE",
  "America/Caracas": "VE", "America/Guayaquil": "EC", "America/Montevideo": "UY", "America/Asuncion": "PY",
  "America/La_Paz": "BO", "America/Santo_Domingo": "DO", "America/Panama": "PA", "America/Costa_Rica": "CR",
  "America/Guatemala": "GT", "America/El_Salvador": "SV", "America/Tegucigalpa": "HN", "America/Managua": "NI",
  "America/Havana": "CU", "America/Puerto_Rico": "PR",
  "Europe/London": "GB", "Europe/Dublin": "IE", "Europe/Copenhagen": "DK", "Europe/Berlin": "DE", "Europe/Paris": "FR",
  "Europe/Amsterdam": "NL", "Europe/Lisbon": "PT", "Europe/Rome": "IT", "Europe/Stockholm": "SE", "Europe/Oslo": "NO",
  "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US",
  "America/Toronto": "CA", "America/Vancouver": "CA", "Australia/Sydney": "AU", "Asia/Singapore": "SG", "Asia/Dubai": "AE",
};

export const DIAL: Record<string, string> = {
  ES: "+34", MX: "+52", AR: "+54", CO: "+57", CL: "+56", PE: "+51", VE: "+58", EC: "+593", UY: "+598", PY: "+595",
  BO: "+591", DO: "+1", PA: "+507", CR: "+506", GT: "+502", SV: "+503", HN: "+504", NI: "+505", CU: "+53", PR: "+1",
  GB: "+44", IE: "+353", DK: "+45", DE: "+49", FR: "+33", NL: "+31", PT: "+351", IT: "+39", SE: "+46", NO: "+47",
  US: "+1", CA: "+1", AU: "+61", SG: "+65", AE: "+971",
};

export const CITIES: Record<string, string[]> = {
  ES: ["Madrid", "Barcelona", "Valencia", "Sevilla", "Málaga", "Bilbao"],
  MX: ["CDMX", "Guadalajara", "Monterrey", "Querétaro", "Puebla"],
  AR: ["Buenos Aires", "Córdoba", "Rosario", "Mendoza"],
  CO: ["Bogotá", "Medellín", "Cali", "Barranquilla"],
  CL: ["Santiago", "Valparaíso", "Concepción"],
  PE: ["Lima", "Arequipa", "Trujillo"],
  GB: ["London", "Manchester", "Birmingham", "Edinburgh"],
  US: ["New York", "San Francisco", "Austin", "Miami", "Chicago"],
  DK: ["Copenhagen", "Aarhus", "Odense", "Aalborg"],
  DE: ["Berlin", "Munich", "Hamburg", "Frankfurt"],
  _: ["London", "Berlin", "Amsterdam", "Lisbon", "Dubai"],
};

export function detectCountry(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
  } catch {
    /* nada */
  }
  const l = (navigator.languages?.[0] || navigator.language || "").split("-")[1];
  return l ? l.toUpperCase() : "";
}

export function detectLang(country: string): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "es" || q === "en") return q;
    const p = window.location.pathname;
    if (p.startsWith("/es")) return "es";
    if (p.startsWith("/en")) return "en";
    const saved = localStorage.getItem("jb_lang");
    if (saved === "es" || saved === "en") return saved;
  } catch {
    /* nada */
  }
  const nav = (navigator.languages?.[0] || navigator.language || "").toLowerCase();
  if (nav.startsWith("es")) return "es";
  if (ES_COUNTRIES.has(country) && !nav) return "es";
  return "en";
}

// errores tipográficos comunes en emails
const DOMAIN_FIX: Record<string, string> = {
  "gmial.com": "gmail.com", "gmal.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmail.co": "gmail.com",
  "gmail.es": "gmail.com", "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.co": "hotmail.com",
  "outlok.com": "outlook.com", "outllok.com": "outlook.com", "yaho.com": "yahoo.com", "yahoo.co": "yahoo.com", "icloud.co": "icloud.com",
  "hotmial.es": "hotmail.es", "hotmal.es": "hotmail.es", "hotmai.es": "hotmail.es", "outlok.es": "outlook.es", "yaho.es": "yahoo.es",
  "gmail.om": "gmail.com", "gmail.cm": "gmail.com", "gnail.com": "gmail.com", "hotmail.om": "hotmail.com", "icloud.om": "icloud.com",
  "yahoo.com.mxx": "yahoo.com.mx", "hotmail.com.mxx": "hotmail.com.mx", "prodigy.net.mxx": "prodigy.net.mx",
};
export function emailSuggestion(email: string): string | null {
  const m = email.trim().toLowerCase().match(/^([^@\s]+)@([^@\s]+)$/);
  if (!m) return null;
  const fix = DOMAIN_FIX[m[2]];
  if (fix) return `${m[1]}@${fix}`;
  // terminaciones mal escritas: .con, .cmo, .comm, .co.es → .com / .es
  const tld = m[2].replace(/\.(con|cmo|ocm|comm|cm)$/, ".com").replace(/\.(ess|se)$/, ".es").replace(/\.(mxx|xm)$/, ".mx");
  return tld !== m[2] ? `${m[1]}@${tld}` : null;
}

// Emails de usar y tirar: no sirven para avisarte de una entrevista
const DISPOSABLE = /@(mailinator|guerrillamail|10minutemail|tempmail|temp-mail|yopmail|trashmail|sharklasers|getnada|dispostable|maildrop|throwawaymail|fakeinbox|mintemail)\./i;
export function isDisposable(email: string): boolean {
  return DISPOSABLE.test(email.trim());
}

export const T = {
  es: {
    nav_how: "Cómo funciona", nav_pricing: "Precios", nav_faq: "Preguntas", nav_cta: "Sube tu CV",
    badge: "Tu agente de empleo trabaja 24/7",
    h1a: "Consigue entrevistas de trabajo", h1b: "mientras duermes.",
    sub: "Sube tu CV o tu LinkedIn. Tu agente busca cada día las ofertas que encajan contigo, prepara una candidatura a medida para cada una y, con tu permiso, la envía. Tú solo vas a las entrevistas.",
    bullets: ["Un CV a medida para cada oferta, sin inventar nada", "España, Latinoamérica, Europa, EE. UU. o en remoto", "Tú decides si aplicamos por ti, y lo pausas cuando quieras"],
    social: (n: string) => `${n} personas ya tienen su agente buscando`,
    start_title: "Empieza gratis", start_sub: "Sin tarjeta. Solo tu email para avisarte.",
    upload: "Sube tu CV", upload_hint: "PDF o Word (.docx), hasta 4,5 MB", drop_here: "Suelta tu CV aquí",
    or: "o", li_ph: "linkedin.com/in/tu-nombre", li_btn: "Buscar",
    err_file: "Sube tu CV en PDF o Word (.docx).", err_size: "Máximo 4,5 MB.", err_li: "Pega la URL de tu perfil: linkedin.com/in/tu-nombre",
    scanning: "Estamos encontrando tus entrevistas…",
    scan: ["Leyendo tu perfil", "Detectando tu puesto ideal y tus habilidades", "Buscando ofertas que encajan contigo", "Preparando tus primeras candidaturas"],
    step: (a: number, b: number) => `Paso ${a} de ${b}`, back: "Atrás",
    agent_on: "Tu agente ya está buscando ✓",
    email_q: "¿A qué email te avisamos cuando una empresa quiera entrevistarte?", email_ph: "tu@email.com", email_btn: "Avísame",
    err_email: "Revisa el email: falta algo (p. ej. nombre@gmail.com).", did_you_mean: "¿Querías decir", consent: "Al continuar aceptas nuestra",
    privacy: "política de privacidad", and: "y los", terms: "términos",
    wa_q: "¿Y si el email te llega a spam?", wa_sub: "Opcional: déjanos tu WhatsApp y te escribimos solo si una empresa quiere entrevistarte. Nada de spam.",
    wa_btn: "Sí, avisadme por WhatsApp", wa_skip: "Mejor solo por email", err_wa: "Revisa el número: escríbelo con prefijo (p. ej. +34 600 000 000) o déjalo vacío.",
    where_q: "¿Dónde quieres trabajar?", remote: "Remoto", cities: "Ciudades", both: "Ambos",
    cities_ph: "Escribe ciudades separadas por comas", err_mode: "Elige una opción.", err_cities: "Dinos en qué ciudades.",
    role_q: "¿Qué puesto buscas?", role_ph: "Ej. Marketing, Ventas, Desarrollador…", seniority: ["Junior", "Intermedio", "Senior", "Manager"],
    activate: "Activar mi agente",
    done_t: "Listo. Ya puedes irte a dormir.",
    done_s: (wa: boolean) => `Tu agente ya está buscando. En tu panel ves cada oferta y su % de encaje; marca con ♡ las que más te gusten. Te avisaremos ${wa ? "por email y WhatsApp" : "por email"} en cuanto una empresa quiera entrevistarte.`,
    pro_q: "¿Lo quieres asegurado?", pro_s: "Con Pro aplicamos sin límite mensual, con una carta adaptada a cada oferta. Si en un mes no tienes al menos 1 entrevista, te devolvemos ese mes.",
    pro_btn: "Quiero Pro · 65 €/mes", pro_ok: "Cuando completes el pago activamos tu Pro y te lo confirmamos por email.",
    share_t: "¿Conoces a alguien buscando trabajo?", share_msg: "Mira esto: subes tu CV y un agente te busca entrevistas mientras duermes 👉 https://jobersity.com/?utm_source=whatsapp&utm_medium=share&utm_campaign=done",
    copy: "Copiar enlace", copied: "¡Copiado!",
    how_t: "Así trabaja tu agente",
    how: [
      ["Te entiende y filtra", "Lee tu CV o tu LinkedIn y revisa miles de ofertas nuevas cada día. Solo se queda con las que encajan contigo (75 % o más) y pagan lo que pides."],
      ["Un CV a medida para cada oferta", "Para cada puesto creamos un PDF personalizado: tu experiencia reordenada y reescrita para lo que pide esa empresa. Sin inventar nada."],
      ["Lo enviamos por ti", "Con tu permiso, nuestro equipo envía cada candidatura al contacto de la oferta. Si una oferta solo admite su propio portal, te la dejamos lista en tu panel para que apliques en un minuto."],
      ["Te prepara para la entrevista", "Cuando una empresa quiere entrevistarte, te avisamos por email (y por WhatsApp si nos lo dejas) y te ayudamos a prepararla con IA: preguntas probables, simulacro con voz y guion de sueldo."],
    ],
    vs_t: "Buscar trabajo a mano vs. con Jobersity",
    vs: [
      ["Buscar ofertas en 10 webs cada día", "Tu agente lo hace por ti"],
      ["Rellenar el mismo formulario una y otra vez", "Candidaturas preparadas y enviadas por ti"],
      ["El mismo CV para todas las ofertas", "Un PDF a medida para cada oferta"],
      ["Perder la pista de dónde aplicaste", "Cada candidatura y su estado en tu panel"],
    ],
    vs_a: "A mano", vs_b: "Con Jobersity",
    price_t: "Precios simples", free: "Gratis", per_month: "/ mes",
    free_list: ["Tu agente busca ofertas para ti cada día", "Aplicamos por ti a hasta 10 ofertas al mes", "CV a medida para cada oferta", "Nota de tu CV y asistente IA (12 usos al día)", "Avisos por email"],
    pro_list: ["Candidaturas sin límite mensual", "Carta adaptada a cada oferta con IA", "Asistente IA: 80 usos al día (entrevista, CV, LinkedIn y sueldo)", "Prioridad en la cola de envío: tus mejores ofertas salen antes"],
    pro_guarantee: "Al menos 1 entrevista al mes o te devolvemos ese mes",
    free_cta: "Empezar gratis", pro_cta: "Quiero Pro", cancel: "Sin permanencia.", guaranteed: "CON GARANTÍA",
    faq_t: "Preguntas frecuentes",
    faq: [
      ["¿Aplicáis de verdad en mi nombre?", "Sí, si lo activas. Para cada oferta con un encaje del 75 % o más preparamos un CV adaptado a ese puesto y una carta; nuestro equipo la envía al contacto de la oferta. En tu panel ves cada candidatura y puedes pausarlas cuando quieras."],
      ["¿Las empresas no descartan las candidaturas automáticas?", "No es un envío masivo: solo aplicamos a ofertas que encajan contigo, con un CV y una carta escritos para esa oferta concreta, y las envía nuestro equipo una a una."],
      ["¿Y si no me gusta lo que prepara la IA?", "En tu panel puedes leer cada carta antes de que salga y pausar las candidaturas en cualquier momento. La IA no añade nada que no esté en tu CV."],
      ["¿Mi empresa actual puede enterarse?", "Solo aplicamos a ofertas que encajan con tu búsqueda. Si quieres que excluyamos tu empresa actual (o cualquier otra), dínoslo y no le enviaremos nada."],
      ["¿Cómo funciona la garantía Pro?", "Si en un mes de Pro no consigues ninguna entrevista, te devolvemos ese mes entero. Solo pedimos que subas tu CV, que no pauses las candidaturas ese mes y que marques en el panel las entrevistas que te salgan. Cuenta cualquier llamada o reunión con una empresa a la que aplicaste con nosotros, también una primera llamada de selección. Se reclama con un botón en tu panel."],
      ["¿Qué hacéis con mi CV?", "Lo usamos solo para buscarte trabajo. No lo vendemos ni lo compartimos con nadie salvo las empresas a las que aplicamos por ti. Puedes borrarlo tú mismo desde tu panel cuando quieras."],
      ["¿Funciona para trabajo remoto?", "Sí. Puedes elegir solo remoto, solo ciudades concretas o ambos."],
      ["¿En qué se diferencia de LinkedIn Easy Apply o InfoJobs?", "Allí eres tú quien busca y aplica una a una, con el mismo CV para todas. Aquí tu agente busca cada día en varios portales a la vez, adapta el CV y la carta a cada oferta y lleva el seguimiento por ti."],
      ["¿En qué países funciona?", "Buscamos ofertas en cualquier país. Empezamos por España, Latinoamérica y Europa, en español y en inglés."],
      ["¿Qué más hace la IA por mí?", "En tu panel tienes un asistente para cada oferta: te prepara la entrevista, adapta tu CV a esa oferta, escribe el mensaje para el recruiter en LinkedIn, el email de seguimiento y un guion para negociar el sueldo. Y te da una nota de tu perfil con qué cambiar."],
      ["¿Y si prefiero aplicar yo?", "No actives las candidaturas: tu agente te enseña cada día las ofertas que encajan contigo y te prepara el CV y la carta para cada una, y tú decides cuáles envías. Puedes activarlas cuando quieras."],
      ["¿Puedo cancelar?", "Sí. Pagas mes a mes y lo dejas cuando quieras: no hay permanencia."],
    ],
    final_t: "Esta noche, mientras duermes, tu agente ya puede estar trabajando.", final_cta: "Sube tu CV gratis",
    footer_bootcamp: "Bootcamp", rights: "Todos los derechos reservados.",
    mobile_cta: "Sube tu CV · gratis",
  },
  en: {
    nav_how: "How it works", nav_pricing: "Pricing", nav_faq: "FAQ", nav_cta: "Upload your CV",
    badge: "Your job agent works 24/7",
    h1a: "Get job interviews", h1b: "while you sleep.",
    sub: "Upload your CV or LinkedIn. Your agent finds the jobs that fit you every day, prepares a tailored application for each and, with your permission, sends it. You just go to the interviews.",
    bullets: ["A tailored CV for every job, nothing made up", "Europe, the US, Latin America or remote", "You decide whether we apply for you, and pause anytime"],
    social: (n: string) => `${n} people already have their agent searching`,
    start_title: "Start free", start_sub: "No card. Just your email so we can tell you.",
    upload: "Upload your CV", upload_hint: "PDF or Word (.docx), up to 4.5 MB", drop_here: "Drop your CV here",
    or: "or", li_ph: "linkedin.com/in/your-name", li_btn: "Search",
    err_file: "Upload your CV as PDF or Word (.docx).", err_size: "4.5 MB max.", err_li: "Paste your profile URL: linkedin.com/in/your-name",
    scanning: "Finding your interviews…",
    scan: ["Reading your profile", "Detecting your ideal role and skills", "Searching jobs that fit you", "Preparing your first applications"],
    step: (a: number, b: number) => `Step ${a} of ${b}`, back: "Back",
    agent_on: "Your agent is already searching ✓",
    email_q: "Which email should we use to tell you when a company wants to interview you?", email_ph: "you@email.com", email_btn: "Notify me",
    err_email: "Check the email: something's missing (e.g. name@gmail.com).", did_you_mean: "Did you mean", consent: "By continuing you accept our",
    privacy: "privacy policy", and: "and", terms: "terms",
    wa_q: "What if our email lands in spam?", wa_sub: "Optional: leave your WhatsApp and we'll only message you when a company wants to interview you. No spam.",
    wa_btn: "Yes, WhatsApp me", wa_skip: "Email only, thanks", err_wa: "Check the number: include the country code (e.g. +44 7700 900000) or leave it empty.",
    where_q: "Where do you want to work?", remote: "Remote", cities: "Cities", both: "Both",
    cities_ph: "Type cities separated by commas", err_mode: "Pick an option.", err_cities: "Tell us which cities.",
    role_q: "What role are you looking for?", role_ph: "E.g. Marketing, Sales, Developer…", seniority: ["Junior", "Mid", "Senior", "Manager"],
    activate: "Activate my agent",
    done_t: "Done. You can go to sleep now.",
    done_s: (wa: boolean) => `Your agent is already searching. Your dashboard shows each job and its match %; tap ♡ on the ones you like most. We'll let you know ${wa ? "by email and WhatsApp" : "by email"} as soon as a company wants to interview you.`,
    pro_q: "Want it guaranteed?", pro_s: "With Pro we apply with no monthly cap, with a cover letter tailored to each job. If you don't get at least 1 interview in a month, we refund that month.",
    pro_btn: "Go Pro · €65/month", pro_ok: "Once you complete the payment we activate your Pro and confirm by email.",
    share_t: "Know someone looking for a job?", share_msg: "Check this out: upload your CV and an agent finds you interviews while you sleep 👉 https://jobersity.com/?utm_source=whatsapp&utm_medium=share&utm_campaign=done",
    copy: "Copy link", copied: "Copied!",
    how_t: "How your agent works",
    how: [
      ["It gets you and filters", "Reads your CV or LinkedIn and checks thousands of new jobs every day. It only keeps the ones that fit you (75%+) and pay what you ask for."],
      ["A tailored CV for every job", "For each role we create a personalized PDF: your experience reordered and rewritten for what that company asks for. Nothing made up."],
      ["We send it for you", "With your permission, our team sends each application to the job's contact. If a job only accepts its own portal, it's ready in your dashboard so you can apply in a minute."],
      ["It preps you for the interview", "When a company wants to interview you, we tell you by email (and WhatsApp if you share it) and help you prepare with AI: likely questions, a voice mock interview and a salary script."],
    ],
    vs_t: "Job hunting by hand vs. with Jobersity",
    vs: [
      ["Checking 10 job sites every day", "Your agent does it for you"],
      ["Filling in the same form again and again", "Applications prepared and sent for you"],
      ["One CV for every job", "A tailored PDF for every job"],
      ["Losing track of where you applied", "Every application and its status in your dashboard"],
    ],
    vs_a: "By hand", vs_b: "With Jobersity",
    price_t: "Simple pricing", free: "Free", per_month: "/ month",
    free_list: ["Your agent searches jobs for you every day", "We apply for you to up to 10 jobs a month", "A tailored CV for every job", "CV score and AI assistant (12 uses a day)", "Email alerts"],
    pro_list: ["No monthly cap on applications", "AI cover letter tailored to each job", "AI assistant: 80 uses a day (interview, CV, LinkedIn and salary)", "Priority in the send queue: your best jobs go out first"],
    pro_guarantee: "At least 1 interview a month or that month back",
    free_cta: "Start free", pro_cta: "Go Pro", cancel: "No lock-in.", guaranteed: "GUARANTEED",
    faq_t: "FAQ",
    faq: [
      ["Do you really apply on my behalf?", "Yes, if you turn it on. For each job with a 75%+ match we prepare a CV tailored to that role and a cover letter; our team sends it to the job's contact. You see every application in your dashboard and can pause anytime."],
      ["Don't companies reject automated applications?", "This isn't mass mailing: we only apply to jobs that fit you, with a CV and letter written for that specific job, sent one by one by our team."],
      ["What if I don't like what the AI writes?", "In your dashboard you can read each letter before it goes out and pause applications anytime. The AI adds nothing that isn't in your CV."],
      ["Can my current employer find out?", "We only apply to jobs that fit your search. If you want us to exclude your current company (or any other), tell us and we won't send them anything."],
      ["How does the Pro guarantee work?", "If you don't get a single interview in a month of Pro, we refund that whole month. We only ask that you upload your CV, keep applications on that month and mark the interviews you get in your dashboard. Any call or meeting with a company you applied to through us counts, including a first screening call. Claim it with a button in your dashboard."],
      ["What do you do with my CV?", "We only use it to find you a job. We never sell it or share it with anyone except the companies we apply to for you. You can delete it yourself from your dashboard anytime."],
      ["Does it work for remote jobs?", "Yes. Choose remote only, specific cities only, or both."],
      ["How is this different from LinkedIn Easy Apply or Indeed?", "There, you search and apply one by one with the same CV for everything. Here your agent searches several job boards every day, tailors the CV and letter to each job and keeps track for you."],
      ["Which countries?", "We search jobs in any country. We're starting with Spain, Latin America and Europe, in English and Spanish."],
      ["What else does the AI do for me?", "Your dashboard has an assistant for every job: it preps your interview, tailors your CV to that job, writes your LinkedIn message to the recruiter, your follow-up email and a salary negotiation script. It also scores your profile and tells you what to change."],
      ["What if I'd rather apply myself?", "Don't turn applications on: your agent shows you the jobs that fit every day and prepares the CV and letter for each, and you decide which to send. You can turn them on anytime."],
      ["Can I cancel?", "Yes. You pay month by month and stop whenever you want: no lock-in."],
    ],
    final_t: "Tonight, while you sleep, your agent can already be working.", final_cta: "Upload your CV free",
    footer_bootcamp: "Bootcamp", rights: "All rights reserved.",
    mobile_cta: "Upload your CV · free",
  },
};
