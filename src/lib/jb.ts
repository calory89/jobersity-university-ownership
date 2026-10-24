import { forward } from "@/lib/analytics";
import { cleanJob } from "@/lib/clean";

// Jobersity — capa mínima contra Lovable Cloud (Supabase) sin dependencias.
// La clave anon es pública por diseño: solo puede llamar a jb_save_lead / jb_count
// y subir ficheros al bucket privado "cvs". No puede leer nada.
// Supabase compartido (esquema jobersity) detrás del proxy de Cloudflare /__sb/jobersity (desde 20-oct-2026)
export const SB_URL = "https://jobersity.com/__sb/jobersity";
export const SB_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95a2NzbWV4dGNscGRudWdpeHF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIzOTMzNjYsImV4cCI6MjEwNzk2OTM2Nn0.n4lmkzPgZe64B18altwRMYFiQrLQ2Quqg9uV9SoJhAw";

const H = { apikey: SB_ANON, Authorization: `Bearer ${SB_ANON}` };

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function leadId(): string {
  try {
    const k = "jb_lead_id";
    let v = localStorage.getItem(k);
    if (!v) {
      v = uuid();
      localStorage.setItem(k, v);
    }
    return v;
  } catch {
    // sin localStorage: id de sesión en memoria
    const w = window as unknown as { __jbid?: string };
    if (!w.__jbid) w.__jbid = uuid();
    return w.__jbid;
  }
}

export function utm(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const q = new URLSearchParams(window.location.search);
    q.forEach((v, k) => {
      if (/^(utm_|ref|gclid|fbclid)/.test(k)) out[k] = v.slice(0, 120);
    });
  } catch {
    /* nada */
  }
  return out;
}

export async function saveLead(p: Record<string, unknown>): Promise<boolean> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/jb_save_lead`, {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: leadId(), p }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

export async function uploadCv(file: File, id: string = leadId()): Promise<string | null> {
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-").slice(-80);
  const path = `${id}/${Date.now()}-${safe}`;
  try {
    const r = await fetch(`${SB_URL}/storage/v1/object/cvs/${path}`, {
      method: "POST",
      headers: { ...H, "Content-Type": file.type || "application/octet-stream", "x-upsert": "false" },
      body: file,
    });
    return r.ok ? path : null;
  } catch {
    return null;
  }
}

export async function leadCount(): Promise<number | null> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/jb_count`, {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: "{}",
    });
    if (!r.ok) return null;
    const n = await r.json();
    return typeof n === "number" ? n : null;
  } catch {
    return null;
  }
}

// Cola de reintento: si una llamada falla (sin red), se guarda y se reenvía al volver.
const QKEY = "jb_pending";
export async function saveLeadSafe(p: Record<string, unknown>): Promise<void> {
  const ok = await saveLead(p);
  if (ok) return;
  try {
    const q = JSON.parse(localStorage.getItem(QKEY) || "[]");
    q.push(p);
    localStorage.setItem(QKEY, JSON.stringify(q.slice(-20)));
  } catch {
    /* nada */
  }
}
// Saca el texto de un .docx (es un zip) sin librerías: busca word/document.xml y lo descomprime.
async function docxText(file: File): Promise<string> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return "";
  let p = dv.getUint32(eocd + 16, true);
  const n = dv.getUint16(eocd + 10, true);
  for (let k = 0; k < n && dv.getUint32(p, true) === 0x02014b50; k++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nlen));
    if (name === "word/document.xml") {
      const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      const data = buf.subarray(start, start + csize);
      let xml = "";
      if (method === 0) xml = new TextDecoder().decode(data);
      else {
        const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw" as CompressionFormat));
        xml = await new Response(ds).text();
      }
      return xml
        .replace(/<\/w:p>/g, "\n").replace(/<w:tab\/>/g, " ").replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
        .replace(/\n{3,}/g, "\n\n").trim();
    }
    p += 46 + nlen + elen + clen;
  }
  return "";
}

// Formatos que la IA sabe leer. Un único sitio para que portada, panel y nota de CV digan lo mismo.
export const CV_ACCEPT = ".pdf,.docx,.txt";
export const CV_MAX_BYTES = 4_500_000;
export function cvProblem(file: File, lang: "es" | "en"): string | null {
  const es = lang === "es";
  if (/\.(doc|odt|rtf|pages)$/i.test(file.name))
    return es
      ? "Ese formato no lo podemos leer. Guárdalo como PDF (Archivo → Guardar como → PDF) o como Word .docx y súbelo otra vez."
      : "We can't read that format. Save it as PDF (File → Save as → PDF) or Word .docx and upload it again.";
  if (!/\.(pdf|docx|txt)$/i.test(file.name)) return es ? "Sube tu CV en PDF o Word (.docx)." : "Upload your CV as PDF or Word (.docx).";
  if (file.size > CV_MAX_BYTES)
    return es
      ? `Tu archivo pesa ${(file.size / 1e6).toFixed(1)} MB y el máximo es 4,5 MB. Suele bastar con exportarlo de nuevo a PDF sin imágenes.`
      : `Your file is ${(file.size / 1e6).toFixed(1)} MB and the limit is 4.5 MB. Exporting it again as a PDF without images usually fixes it.`;
  if (file.size < 1500) return es ? "El archivo parece vacío. Prueba con otro." : "That file looks empty. Try another one.";
  return null;
}

// Envía el CV a la IA para que lo lea (PDF, Word .docx o texto, hasta 4,5 MB)
export async function queueCvForAi(file: File, id: string = leadId()): Promise<boolean> {
  let media = /\.pdf$/i.test(file.name) || file.type === "application/pdf" ? "application/pdf" : /\.txt$/i.test(file.name) ? "text/plain" : "";
  let b64pre = "";
  if (!media && /\.docx$/i.test(file.name)) {
    try {
      const txt = (await docxText(file)).slice(0, 60000);
      if (txt.length < 40) return false;
      b64pre = btoa(unescape(encodeURIComponent(txt)));
      media = "text/plain";
    } catch {
      return false;
    }
  }
  if (!media || file.size > 4_500_000) return false;
  try {
    const b64: string = b64pre || await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(",")[1] || "");
      r.onerror = () => rej(r.error);
      r.readAsDataURL(file);
    });
    const resp = await fetch(`${SB_URL}/rest/v1/rpc/jb_queue_cv`, {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: id, p_b64: b64, p_media: media }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export async function flushPending(): Promise<void> {
  try {
    const q: Record<string, unknown>[] = JSON.parse(localStorage.getItem(QKEY) || "[]");
    if (!q.length) return;
    const left: Record<string, unknown>[] = [];
    for (const p of q) if (!(await saveLead(p))) left.push(p);
    localStorage.setItem(QKEY, JSON.stringify(left));
  } catch {
    /* nada */
  }
}

// Cifras reales para la portada (ofertas activas, empresas, en España)
export async function publicStats(): Promise<{ jobs: number; companies: number; spain: number } | null> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/jb_public_stats`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: "{}" });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

// Las primeras ofertas del usuario, para enseñarlas al terminar el alta
export async function firstMatches(id: string): Promise<{ title: string; company: string; location: string; score: number; remote: boolean }[]> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/jb_panel`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ p_id: id }) });
    if (!r.ok) return [];
    const d = await r.json();
    return (d?.matches || []).slice(0, 3);
  } catch {
    return [];
  }
}

// ---- v12: eventos, buscador público, herramientas de IA ----

// Registro de eventos del embudo (no bloquea nunca)
export function track(name: string, props?: Record<string, unknown>, id: string = leadId()): void {
  try {
    forward(name, props);
  } catch {
    /* nada */
  }
  try {
    fetch(`${SB_URL}/rest/v1/rpc/jb_track`, {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: id, p_name: name, p_props: props ?? null }),
      keepalive: true,
    }).catch(() => null);
  } catch {
    /* nada */
  }
}

export type PubJob = { id: number; title: string; company: string; location: string; remote: boolean; posted_at: string | null; source: string; salary: string | null; score: number };

async function call<T>(fn: string, body: Record<string, unknown>): Promise<T | null> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

// Ofertas reales para un puesto y un sitio (sin registro)
export async function searchJobs(q: string, where: string, limit = 8): Promise<PubJob[]> {
  return ((await call<PubJob[]>("jb_search_jobs", { p_q: q, p_where: where, p_limit: limit })) || []).map((j) => cleanJob(j));
}

export type JobDetail = { id: number; title: string; company: string; location: string; remote: boolean; posted_at: string | null; salary: string | null; job_type: string | null; category: string | null; lang: string | null; url: string; source: string; description: string };
export async function jobPublic(id: number): Promise<JobDetail | null> {
  const j = await call<JobDetail>("jb_job_public", { p_id: id });
  return j && j.id ? cleanJob(j) : j;
}

export type AiKind = "prep" | "negotiate" | "linkedin" | "followup" | "tailor" | "score" | "answer";
export type AiDoc = { id?: number; status?: "pending" | "done" | "error"; content?: unknown; error?: string };

// Pide un documento a la IA y espera a que esté listo (la IA tarda 10-30 s)
export async function aiTool(lead: string, kind: AiKind, match: number | null, refresh = false, onTick?: () => void, extra?: Record<string, string>): Promise<AiDoc> {
  const first = await call<AiDoc>("jb_ai_ask", { p_id: lead, p_kind: kind, p_match: match, p_refresh: refresh, p_extra: extra ?? null });
  if (!first) return { error: "net" };
  if (first.error || first.status !== "pending" || !first.id) return first;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 2500));
    onTick?.();
    const d = await call<AiDoc>("jb_ai_get", { p_id: lead, p_doc: first.id });
    if (d && d.status !== "pending") return d;
  }
  return { error: "timeout" };
}

// Puesto + ciudad <-> slug de las páginas SEO (/empleo/marketing-en-madrid)
export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// /nota-cv: ¿ya ha leído la IA el CV?
export async function profileReady(id: string): Promise<{ ready: boolean; pending: boolean; failed: boolean; headline?: string; roles?: string[] } | null> {
  return call("jb_profile_ready", { p_id: id });
}

export async function b2bLead(p: Record<string, unknown>): Promise<boolean> {
  return Boolean(await call<boolean>("jb_b2b_lead", { p: { ...p, utm: utm() } }));
}

// Alta: lo que la IA ha sacado del CV (puestos, nivel, sitio, idiomas) para proponérselo al usuario
export type ProfilePreview = {
  ready: boolean; pending: boolean; failed: boolean;
  name?: string | null; headline?: string | null; summary?: string | null; roles?: string[] | null; skills?: string[] | null;
  seniority?: string | null; years?: number | null; location?: string | null; languages?: string[] | null; industries?: string[] | null;
};
export async function profilePreview(id: string): Promise<ProfilePreview | null> {
  return call<ProfilePreview>("jb_profile_preview", { p_id: id });
}

// Lector de LinkedIn: tras el paso de contacto se pide leer el perfil público (1 por usuario, con topes antiabuso)
export async function linkedinRequest(id: string, url: string): Promise<{ ok: boolean; reason?: string } | null> {
  return call("jb_linkedin_request", { p_id: id, p_url: url });
}
export async function linkedinStatus(id: string): Promise<{ status: string | null } | null> {
  return call("jb_linkedin_status", { p_id: id });
}

// De dónde viene cada oferta (transparencia y atribución que piden los proveedores)
const SOURCES: Record<string, [string, string]> = {
  adzuna: ["Adzuna", "https://www.adzuna.es"],
  himalayas: ["Himalayas", "https://himalayas.app"],
  arbeitnow: ["Arbeitnow", "https://www.arbeitnow.com"],
  getonboard: ["Get on Board", "https://www.getonbrd.com"],
  greenhouse: ["Greenhouse", ""],
  ashby: ["Ashby", ""],
};
export function sourceInfo(source?: string | null): { name: string; url: string; board: boolean } | null {
  const s = SOURCES[(source || "").toLowerCase()];
  if (!s) return null;
  return { name: s[0], url: s[1], board: Boolean(s[1]) };
}
