// Jobersity: limpieza y relevancia de ofertas en el cliente y en el prerender.
// La base trae títulos con espacios, empresas con prefijos raros y sueldos imposibles; aquí se corrigen
// antes de mostrarlos, y se ordenan las ofertas para que lo que no es del puesto no salga arriba.
// Sin dependencias del navegador: lo usa también scripts/prerender.mjs.

export type RawJob = { id: number; title: string; company: string; location: string; remote: boolean; posted_at: string | null; source: string; salary: string | null; score?: number };

const DAY = 86400000;

// "Brand Marketing Lead " -> "Brand Marketing Lead"; "SENIOR DATA ANALYST (m/f/d)" -> "Senior Data Analyst"
const ENT: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
export const decodeEntities = (s: string) =>
  String(s || "").replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCharCode(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m));

export function cleanTitle(t: string): string {
  let s = decodeEntities(String(t || "")).replace(/\s+/g, " ").trim();
  s = s.replace(/\s*[([]\s*(m|f|w|h|d|x|v)\s*(\/\s*(m|f|w|h|d|x|v)\s*)+[)\]]\s*/gi, " ").trim();
  s = s.replace(/\s*[-|·]\s*(urgente|urgent|asap)\s*!*$/i, "").replace(/^(urgente|urgent)\s*[:!-]\s*/i, "");
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const upper = letters.replace(/[^A-ZÀ-Þ]/g, "").length;
  if (letters.length > 6 && upper / letters.length > 0.7) {
    s = s.toLowerCase().replace(/(^|[\s(-])([a-zà-ÿ])/g, (_m, a, b) => a + b.toUpperCase());
    s = s.replace(/\b(Y|De|Del|La|El|En|Of|And|The|For|In|To)\b/g, (w, _x, i) => (i === 0 ? w : w.toLowerCase()));
    s = s.replace(/\b(Seo|Sem|Crm|Erp|Sap|Hr|It|Ai|Ui|Ux|Qa|B2b|B2c|Saas|Aws|Gcp)\b/g, (w) => w.toUpperCase());
  }
  return s.replace(/\s+/g, " ").trim();
}

// "6000 Accenture S.L. Company" -> "Accenture S.L."; "Amazon Inc." se queda igual
export function cleanCompany(c: string): string {
  let s = decodeEntities(String(c || "")).replace(/\s+/g, " ").trim();
  s = s.replace(/^\d{2,}\s+(?=[A-Za-zÀ-ÿ])/, "");
  s = s.replace(/\s+(company|compañía|empresa)$/i, "");
  s = s.replace(/\b(S\.?L\.?U?\.?|S\.?A\.?U?\.?|GmbH|Ltd\.?|LLC|Inc\.?)(\s+\1)+$/i, "$1");
  s = s.replace(/[,\s]+$/g, "");
  return s.trim();
}

// Devuelve el sueldo tal cual si es creíble; null si es un rango imposible ("1349-934000 EUR/año")
export function cleanSalary(raw: string | null): string | null {
  if (!raw) return null;
  const s = raw.replace(/\./g, "").replace(/,(\d{3})/g, "$1");
  const nums = (s.match(/\d{3,7}/g) || []).map(Number).filter((n) => n > 0);
  if (!nums.length) return raw.trim() || null;
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  const yearly = !/mes|month|hora|hour|día|day|week|semana/i.test(s);
  if (hi > 1500000) return null;
  if (yearly && hi >= 5000 && lo > 0 && lo < 5000) return null; // mezcla de sueldo mensual y anual
  if (lo > 0 && hi / lo > 3.5) return null; // horquilla sin sentido
  return raw.replace(/\s+/g, " ").trim();
}

export function cleanJob<T extends RawJob>(j: T): T {
  return { ...j, title: cleanTitle(j.title), company: cleanCompany(j.company), salary: cleanSalary(j.salary), location: String(j.location || "").replace(/\s+/g, " ").trim() };
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Palabras que debe tener el título para contar como "de este puesto", en los idiomas de las ofertas
const ROLE_TERMS: [RegExp, RegExp, RegExp?][] = [
  // [búsqueda, títulos que encajan, títulos que nunca encajan]
  [/^(marketing|mercadotecnia)/, /marketing|seo|sem\b|content|contenido|brand|marca|growth|social media|redes sociales|community|crm|ppc|paid|media|comunicaci|communication|campaign|campa|pr\b|influencer|ecommerce|e-commerce|performance/, /^(head of )?sales\b|vendor specialist|account executive/],
  [/^(ventas|sales|comercial)/, /sales|ventas|vendedor|comercial|account (executive|manager)|business develop|desarrollo de negocio|sdr\b|bdr\b|key account|retail|dependient|asesor|agente comercial|delegad/],
  [/^(desarrollador|developer|software|programador|frontend|backend|full ?stack|devops)/, /develop|desarroll|programad|software|engineer|ingenier|frontend|front-end|backend|back-end|full ?stack|devops|sre\b|\b(java|python|react|node|php|\.net|golang|ruby|ios|android)\b|mobile|web/],
  [/^(atencion al cliente|customer (support|service|success)|soporte)/, /atenci[oó]n al cliente|customer|soporte|support|service desk|help ?desk|call center|contact center|teleoperad|agente|recepcion|cliente/],
  [/^(camarer|waiter|waitress|hosteler)/, /camarer|waiter|waitress|barista|bartender|barman|\bserver\b|hosteler|sala|restaurante|restaurant|ayudante de camarer|jefe de sala|maitre|runner/, /sql|dba|database|developer|engineer|software|cloud|sales/],
  [/^(disenador|designer|diseno|design)/, /dise[nñ]|design|ux|ui\b|grafic|graphic|creativ|visual|motion|ilustrad|illustrat|product design|art director/],
  [/^(administrativ|admin|office)/, /administrativ|admin|office|oficina|secretari|recepcion|back ?office|auxiliar|asistente|assistant|gesti[oó]n documental|data entry/],
  [/^(data|datos|analista de datos|data analyst|data scien)/, /data|datos|analyst|analista|bi\b|business intelligence|scien|machine learning|\bml\b|\bai\b|estad[ií]stic|sql|power bi|tableau|analytics/],
  [/^(recursos humanos|rrhh|hr\b|recruit|reclut|talent)/, /recursos humanos|rrhh|\bhr\b|human resources|recruit|reclut|selecci[oó]n|talent|people|personal|n[oó]mina|payroll/],
  [/^(contable|accountant|contabilidad|accounting)/, /contab|contable|account(ant|ing)|finanz|financ|fiscal|tax|auditor|audit|controller|tesorer|treasur|bookkeep/],
  [/^(enfermer|nurse|nursing)/, /enfermer|nurse|nursing|auxiliar de enfermer|tcae|sanitari|cl[ií]nic|clinical|healthcare|matron|midwife|care/],
  [/^(logistica|logistics|almacen|warehouse)/, /log[ií]stic|almac[eé]n|warehouse|supply chain|transport|mozo|carretiller|picking|operari|distribuci|shipping|freight|driver|conductor|repartid|compras|procurement/],
  [/^(product manager|product owner|producto)/, /product (manager|owner|lead|director)|producto|\bpm\b|\bpo\b|product management/],
  [/^(ingenier|engineer)/, /ingenier|engineer|t[eé]cnic|technical|mec[aá]nic|mechanical|el[eé]ctric|industrial|civil|calidad|quality|mantenimiento|maintenance|proyect|project/],
  [/^(project manager|jefe de proyecto|gestor de proyecto)/, /project|proyect|programme|program manager|pmo|scrum|delivery/],
  [/^(recruiter)/, /recruit|talent|sourcer|selecci|reclut|hr\b|people/],
];

export function roleMatcher(q: string): ((title: string) => boolean) | null {
  const k = norm(q).trim();
  const hit = ROLE_TERMS.find(([re]) => re.test(k));
  if (hit) {
    const [, ok, never] = hit;
    return (t) => {
      const n = norm(t);
      return ok.test(n) && !(never && never.test(n));
    };
  }
  // sin diccionario: que el título contenga al menos una palabra de 4+ letras de la búsqueda
  const words = k.split(/[^a-z0-9]+/).filter((w) => w.length >= 4).map((w) => w.slice(0, Math.max(4, w.length - 2)));
  if (!words.length) return null;
  return (t) => {
    const n = norm(t);
    return words.some((w) => n.includes(w));
  };
}

// Orden: primero las del puesto (más recientes antes dentro de la misma semana), luego el resto como "relacionadas"
export function rankJobs<T extends RawJob>(jobs: T[], q: string, now = Date.now()): { main: T[]; related: T[] } {
  const m = roleMatcher(q);
  const strong = ROLE_TERMS.some(([re]) => re.test(norm(q).trim()));
  const age = (j: T) => (j.posted_at ? Math.max(0, Math.floor((now - new Date(j.posted_at).getTime()) / DAY)) : 30);
  const bucket = (j: T) => (age(j) <= 7 ? 0 : age(j) <= 21 ? 1 : 2);
  const sort = (a: T, b: T) => bucket(a) - bucket(b) || (b.score || 0) - (a.score || 0) || age(a) - age(b);
  const all = jobs.map((j) => cleanJob(j));
  if (!m) return { main: all.sort(sort), related: [] };
  // con diccionario sabemos que lo que no casa no es del puesto: no se enseña como "relacionado"
  return { main: all.filter((j) => m(j.title)).sort(sort), related: strong ? [] : all.filter((j) => !m(j.title)).sort(sort) };
}

// Meta description legible para una ficha: sin MAYÚSCULAS de cabecera ni saltos
export function offerSnippet(desc: string, max = 150): string {
  const lines = String(desc || "")
    .replace(/<[^>]+>/g, " ")
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 40 && l.replace(/[^A-Za-zÀ-ÿ]/g, "") !== l.replace(/[^A-Za-zÀ-ÿ]/g, "").toUpperCase());
  const s = (lines[0] || "").replace(/\s+/g, " ");
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[,;:\s]+$/, "") + "…";
}

// Nivel deducido del título (las fuentes no lo traen como dato)
export type Level = "intern" | "junior" | "mid" | "senior" | "lead";
export function levelOf(title: string): Level {
  const t = norm(title);
  if (/\b(intern|internship|becari|practicas|prácticas|trainee|apprentice|aprendiz|werkstudent|stage)\b/.test(t)) return "intern";
  if (/\b(head|director|directora|vp|chief|lead|principal|jefe|jefa|manager|responsable|gerente)\b/.test(t)) return "lead";
  if (/\b(senior|sr\.?|experto|experta|expert|staff)\b/.test(t)) return "senior";
  if (/\b(junior|jr\.?|entry|graduate|sin experiencia|ayudante|auxiliar|assistant)\b/.test(t)) return "junior";
  return "mid";
}

// Sueldo pasado a anual bruto en su moneda; null si no se puede leer con seguridad
export function annualSalary(raw: string | null): { cur: string; lo: number; hi: number } | null {
  const ok = cleanSalary(raw);
  if (!ok) return null;
  const s = ok.replace(/\./g, "").replace(/,(\d{3})/g, "$1");
  const nums = (s.match(/\d{2,7}/g) || []).map(Number).filter((n) => n > 0);
  const cur = (s.match(/\b(EUR|USD|GBP|MXN|ARS|COP|CHF|DKK|SEK|PLN|CAD|AUD|CLP|PEN|BRL)\b/i)?.[1] || (s.includes("€") ? "EUR" : s.includes("$") ? "USD" : s.includes("£") ? "GBP" : "")).toUpperCase();
  if (!nums.length || !cur) return null;
  const k = /hora|hour|\/h\b/i.test(s) ? 1760 : /d[ií]a|day/i.test(s) ? 220 : /semana|week/i.test(s) ? 46 : /mes|month/i.test(s) ? 12 : 1;
  const lo = Math.min(...nums) * k;
  const hi = Math.max(...nums) * k;
  if (hi < 3000) return null;
  return { cur, lo, hi };
}

// "Remote" sin país = remoto mundial; con país o región = remoto solo desde allí
export function remoteScope(location: string, remote: boolean): "world" | "region" | null {
  if (!remote) return null;
  const l = norm(location || "");
  if (!l || /^(remote|remoto|anywhere|worldwide|global|mundial|en remoto|anywhere in the world|remote,? (anywhere|worldwide|global)|fully remote|100% remote)$/.test(l.trim())) return "world";
  return "region";
}

// Requisitos de la descripción: "imprescindible" y "se valora", para enseñarlos arriba de la ficha
export function requirements(desc: string): { must: string[]; nice: string[] } {
  const lines = String(desc || "").replace(/\s+[•▪●]\s+/g, "\n• ").replace(/([.:])\s*(Requisitos|Requirements|Perfil|Se valorar[áa]|Valorable|Nice to have)(?=[\s:•])/g, "$1\n$2").split(/\n/).map((l) => l.trim()).filter(Boolean);
  const MUST = /(^perfil\b|requisitos|bring|what you.?ll need|you will need|who you are|your skills|experience you|requirements|qualifications|what you.?ll need|what we.?re looking for|lo que buscamos|buscamos|tu perfil|your profile|about you|you have|you bring|must have|imprescindible|necesitamos|skills)/i;
  const NICE = /(nice to have|bonus|valorable|se valorar|deseable|plus|preferred|a plus|ideally)/i;
  const BUL = /^([•\-*·–▪●]|\d+[.)])\s+/;
  const out = { must: [] as string[], nice: [] as string[] };
  let mode: "" | "must" | "nice" = "";
  for (const l of lines) {
    const isBul = BUL.test(l);
    if (!isBul && l.length < 80) {
      if (NICE.test(l)) { mode = "nice"; continue; }
      if (MUST.test(l)) { mode = "must"; continue; }
      if (mode) mode = "";
      continue;
    }
    if (mode && isBul) {
      const t = l.replace(BUL, "").trim();
      if (t.length > 3 && t.length < 220) out[mode].push(t);
    }
  }
  out.must = out.must.slice(0, 8);
  out.nice = out.nice.slice(0, 5);
  return out;
}

// Mismo slug que jb_company_slug en el servidor: nombre limpio, sin acentos, minúsculas y guiones
export function companySlug(c: string): string {
  return cleanCompany(c).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
