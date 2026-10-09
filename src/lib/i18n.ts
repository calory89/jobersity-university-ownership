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
};
export function emailSuggestion(email: string): string | null {
  const m = email.trim().toLowerCase().match(/^([^@\s]+)@([^@\s]+)$/);
  if (!m) return null;
  const fix = DOMAIN_FIX[m[2]];
  return fix ? `${m[1]}@${fix}` : null;
}

export const T = {
  es: {
    nav_how: "Cómo funciona", nav_pricing: "Precios", nav_faq: "Preguntas", nav_cta: "Sube tu CV",
    badge: "Tu agente de empleo trabaja 24/7",
    h1a: "Consigue entrevistas de trabajo", h1b: "mientras duermes.",
    sub: "Sube tu CV o pega tu LinkedIn. Nuestro agente busca ofertas que encajan contigo, te prepara cada candidatura con IA, aplicamos por ti y te avisamos cuando una empresa quiere entrevistarte.",
    bullets: ["Sin rellenar formularios eternos", "Remoto o en las ciudades que tú elijas", "Pro: al menos 1 entrevista al mes o te devolvemos el dinero"],
    social: (n: string) => `${n} personas ya tienen su agente buscando`,
    start_title: "Empieza en 1 segundo", start_sub: "Sin registro. Sin tarjeta.",
    upload: "Sube tu CV", upload_hint: "PDF o Word · arrastra o toca aquí", drop_here: "Suéltalo aquí",
    or: "o", li_ph: "linkedin.com/in/tu-nombre", li_btn: "Buscar",
    err_file: "Sube tu CV en PDF o Word.", err_size: "Máximo 10 MB.", err_li: "Pega la URL de tu perfil: linkedin.com/in/tu-nombre",
    scanning: "Estamos encontrando tus entrevistas…",
    scan: ["Leyendo tu perfil", "Detectando tu puesto ideal y tus habilidades", "Buscando ofertas que encajan contigo", "Preparando tus primeras aplicaciones"],
    step: (a: number, b: number) => `Paso ${a} de ${b}`, back: "Atrás",
    agent_on: "Tu agente ya está buscando ✓",
    email_q: "¿A qué email te avisamos cuando una empresa quiera entrevistarte?", email_ph: "tu@email.com", email_btn: "Avísame",
    err_email: "Revisa tu email.", did_you_mean: "¿Querías decir", consent: "Al continuar aceptas nuestra",
    privacy: "política de privacidad", and: "y los", terms: "términos",
    wa_q: "¿Y si el email te llega a spam?", wa_sub: "Opcional: déjanos tu WhatsApp y te escribimos solo si una empresa quiere entrevistarte. Nada de spam.",
    wa_btn: "Sí, avisadme por WhatsApp", wa_skip: "Mejor solo por email", err_wa: "Escribe tu número con prefijo",
    where_q: "¿Dónde quieres trabajar?", remote: "Remoto", cities: "Ciudades", both: "Ambos",
    cities_ph: "Escribe ciudades separadas por comas", err_mode: "Elige una opción.", err_cities: "Dinos en qué ciudades.",
    role_q: "¿Qué puesto buscas?", role_ph: "Ej. Marketing, Ventas, Desarrollador…", seniority: ["Junior", "Intermedio", "Senior", "Manager"],
    activate: "Activar mi agente",
    done_t: "Listo. Ya puedes irte a dormir.",
    done_s: (wa: boolean) => `Tu agente ya está buscando. Entra en tu panel, marca con ♡ las ofertas que te gusten y aplicaremos por ti. Te avisaremos ${wa ? "por email y WhatsApp" : "por email"} en cuanto una empresa quiera entrevistarte.`,
    pro_q: "¿Lo quieres asegurado?", pro_s: "Con Pro aplicamos sin límite, con una carta adaptada a cada oferta. Si en un mes no tienes al menos 1 entrevista, te devolvemos el dinero.",
    pro_btn: "Quiero Pro · 65 €/mes", pro_ok: "Se ha abierto el pago seguro en otra pestaña. En cuanto se confirme, activamos tu Pro.",
    share_t: "¿Conoces a alguien buscando trabajo?", share_msg: "Mira esto: subes tu CV y un agente te busca entrevistas mientras duermes 👉 https://jobersity.com",
    copy: "Copiar enlace", copied: "¡Copiado!",
    how_t: "Así trabaja tu agente",
    how: [
      ["Te entiende y filtra", "Lee tu CV o tu LinkedIn y rastrea miles de ofertas cada día. Solo se queda con las que encajan contigo y pagan lo que pides."],
      ["Un CV a medida para cada oferta", "Para cada puesto creamos un PDF personalizado: tu experiencia reordenada y reescrita para lo que pide esa empresa. Sin inventar nada."],
      ["Directo al reclutador", "Lo enviamos al email directo del reclutador o de quien contrata. Nada de formularios automáticos donde compites con 100+ candidatos y un filtro decide por ti."],
      ["Te avisa", "Cuando una empresa quiere entrevistarte, te avisamos por email (y por WhatsApp si nos lo dejas). Tú solo te presentas."],
    ],
    vs_t: "Buscar trabajo a mano vs. con Jobersity",
    vs: [
      ["Buscar ofertas en 10 webs cada día", "Tu agente lo hace por ti"],
      ["Formularios donde compites con 100+ candidatos", "Tu CV directo al email del reclutador"],
      ["El mismo CV para todas las ofertas", "Un PDF a medida para cada oferta"],
      ["Esperar a que te contesten", "Te avisamos en cuanto te llaman"],
    ],
    vs_a: "A mano", vs_b: "Con Jobersity",
    price_t: "Precios simples", free: "Gratis", per_month: "/ mes",
    free_list: ["Tu agente busca ofertas para ti cada día", "Aplicamos a hasta 10 ofertas al mes", "Nota de tu perfil y asistente IA (12 usos al día)", "Avisos por email"],
    pro_list: ["Aplicaciones ilimitadas", "Carta adaptada a cada oferta con IA", "Asistente IA sin límite: entrevista, CV, LinkedIn y sueldo", "Prioridad: tus mejores ofertas primero", "Ves el estado de cada candidatura en tu panel"],
    pro_guarantee: "Al menos 1 entrevista al mes o te devolvemos el dinero",
    free_cta: "Empezar gratis", pro_cta: "Quiero Pro", cancel: "Pago mes a mes, sin permanencia ni cobros automáticos.", guaranteed: "GARANTIZADO",
    faq_t: "Preguntas frecuentes",
    faq: [
      ["¿Aplicáis de verdad en mi nombre?", "Sí. Para cada oferta creamos un CV en PDF adaptado a ese puesto y una carta, y se lo enviamos al reclutador o a quien contrata, solo a ofertas que encajan con tu perfil y con dónde quieres trabajar. En tu panel ves cada aplicación."],
      ["¿Cómo funciona la garantía Pro?", "Si en un mes de Pro no consigues ninguna entrevista, te devolvemos ese mes entero. Solo pedimos que subas tu CV, que no pauses las candidaturas ese mes y que marques en el panel las entrevistas que te salgan. Luego basta con escribirnos."],
      ["¿Qué hacéis con mi CV?", "Lo usamos solo para buscarte trabajo. No lo vendemos ni lo compartimos con nadie salvo las empresas a las que aplicamos por ti. Puedes pedir que lo borremos cuando quieras."],
      ["¿Funciona para trabajo remoto?", "Sí. Puedes elegir solo remoto, solo ciudades concretas o ambos."],
      ["¿En qué países funciona?", "Buscamos ofertas en cualquier país. Empezamos por España, Latinoamérica y Europa, en español y en inglés."],
      ["¿Qué más hace la IA por mí?", "En tu panel tienes un asistente para cada oferta: te prepara la entrevista, adapta tu CV a esa oferta, escribe el mensaje para el recruiter en LinkedIn, el email de seguimiento y un guion para negociar el sueldo. Y te da una nota de tu perfil con qué cambiar."],
      ["¿Puedo cancelar?", "Sí. Pagas mes a mes y lo dejas cuando quieras: no hay permanencia ni cobros automáticos."],
    ],
    final_t: "Esta noche, mientras duermes, tu agente ya puede estar trabajando.", final_cta: "Sube tu CV gratis",
    footer_bootcamp: "Bootcamp", rights: "Todos los derechos reservados.",
    mobile_cta: "Sube tu CV · gratis",
  },
  en: {
    nav_how: "How it works", nav_pricing: "Pricing", nav_faq: "FAQ", nav_cta: "Upload your CV",
    badge: "Your job agent works 24/7",
    h1a: "Land job interviews", h1b: "while you sleep.",
    sub: "Upload your CV or paste your LinkedIn. Our agent finds jobs that fit you, prepares each application with AI, we apply for you and tell you when a company wants to interview you.",
    bullets: ["No more endless application forms", "Remote or in the cities you choose", "Pro: at least 1 interview a month or your money back"],
    social: (n: string) => `${n} people already have their agent searching`,
    start_title: "Start in 1 second", start_sub: "No sign-up. No card.",
    upload: "Upload your CV", upload_hint: "PDF or Word · drag or tap here", drop_here: "Drop it here",
    or: "or", li_ph: "linkedin.com/in/your-name", li_btn: "Search",
    err_file: "Upload your CV as PDF or Word.", err_size: "10 MB max.", err_li: "Paste your profile URL: linkedin.com/in/your-name",
    scanning: "Finding your interviews…",
    scan: ["Reading your profile", "Detecting your ideal role and skills", "Searching jobs that fit you", "Preparing your first applications"],
    step: (a: number, b: number) => `Step ${a} of ${b}`, back: "Back",
    agent_on: "Your agent is already searching ✓",
    email_q: "Which email should we use to tell you when a company wants to interview you?", email_ph: "you@email.com", email_btn: "Notify me",
    err_email: "Check your email.", did_you_mean: "Did you mean", consent: "By continuing you accept our",
    privacy: "privacy policy", and: "and", terms: "terms",
    wa_q: "What if our email lands in spam?", wa_sub: "Optional: leave your WhatsApp and we'll only message you when a company wants to interview you. No spam.",
    wa_btn: "Yes, WhatsApp me", wa_skip: "Email only, thanks", err_wa: "Enter your number with country code",
    where_q: "Where do you want to work?", remote: "Remote", cities: "Cities", both: "Both",
    cities_ph: "Type cities separated by commas", err_mode: "Pick an option.", err_cities: "Tell us which cities.",
    role_q: "What role are you looking for?", role_ph: "E.g. Marketing, Sales, Developer…", seniority: ["Junior", "Mid", "Senior", "Manager"],
    activate: "Activate my agent",
    done_t: "Done. You can go to sleep now.",
    done_s: (wa: boolean) => `Your agent is already searching. Open your dashboard, tap ♡ on the jobs you like and we'll apply for you. We'll let you know ${wa ? "by email and WhatsApp" : "by email"} as soon as a company wants to interview you.`,
    pro_q: "Want it guaranteed?", pro_s: "With Pro we apply without limits, with a cover letter tailored to each job. If you don't get at least 1 interview in a month, you get your money back.",
    pro_btn: "Go Pro · €65/month", pro_ok: "Secure payment opened in a new tab. As soon as it's confirmed, we'll activate your Pro.",
    share_t: "Know someone looking for a job?", share_msg: "Check this out: upload your CV and an agent finds you interviews while you sleep 👉 https://jobersity.com",
    copy: "Copy link", copied: "Copied!",
    how_t: "How your agent works",
    how: [
      ["It gets you and filters", "Reads your CV or LinkedIn and scans thousands of new jobs every day. It only keeps the ones that fit you and pay what you ask for."],
      ["A tailored CV for every job", "For each role we create a personalized PDF: your experience reordered and rewritten for what that company asks for. Nothing made up."],
      ["Straight to the recruiter", "We send it to the recruiter's or hiring manager's direct email. No automated forms where you compete with 100+ applicants and a filter decides for you."],
      ["It tells you", "When a company wants to interview you, we let you know by email (and WhatsApp if you leave it). You just show up."],
    ],
    vs_t: "Job hunting by hand vs. with Jobersity",
    vs: [
      ["Checking 10 job sites every day", "Your agent does it for you"],
      ["Forms where you compete with 100+ applicants", "Your CV straight to the recruiter's inbox"],
      ["One CV for every job", "A tailored PDF for every job"],
      ["Waiting to hear back", "We tell you the moment they call"],
    ],
    vs_a: "By hand", vs_b: "With Jobersity",
    price_t: "Simple pricing", free: "Free", per_month: "/ month",
    free_list: ["Your agent searches jobs for you every day", "We apply to up to 10 jobs a month", "Profile score and AI assistant (12 uses a day)", "Email alerts"],
    pro_list: ["Unlimited applications", "AI cover letter tailored to each job", "Unlimited AI assistant: interview, CV, LinkedIn and salary", "Priority: your best jobs first", "Track every application in your dashboard"],
    pro_guarantee: "At least 1 interview a month or your money back",
    free_cta: "Start free", pro_cta: "Go Pro", cancel: "Pay month by month, no lock-in, no automatic charges.", guaranteed: "GUARANTEED",
    faq_t: "FAQ",
    faq: [
      ["Do you really apply on my behalf?", "Yes. For each job we create a PDF CV tailored to that role plus a cover letter, and send it to the recruiter or hiring manager, only to jobs that fit your profile and where you want to work. You see every application in your dashboard."],
      ["How does the Pro guarantee work?", "If you don't get a single interview in a month of Pro, we refund that whole month. We only ask that you upload your CV, keep applications switched on that month and mark the interviews you get in your dashboard. Then just email us."],
      ["What do you do with my CV?", "We only use it to find you a job. We never sell it or share it with anyone except the companies we apply to for you. You can ask us to delete it anytime."],
      ["Does it work for remote jobs?", "Yes. Choose remote only, specific cities only, or both."],
      ["Which countries?", "We search jobs in any country. We're starting with Spain, Latin America and Europe, in English and Spanish."],
      ["What else does the AI do for me?", "Your dashboard has an assistant for every job: it preps your interview, tailors your CV to that job, writes your LinkedIn message to the recruiter, your follow-up email and a salary negotiation script. It also scores your profile and tells you what to change."],
      ["Can I cancel?", "Yes. You pay month by month and stop whenever you want: no lock-in, no automatic charges."],
    ],
    final_t: "Tonight, while you sleep, your agent can already be working.", final_cta: "Upload your CV free",
    footer_bootcamp: "Bootcamp", rights: "All rights reserved.",
    mobile_cta: "Upload your CV · free",
  },
};
