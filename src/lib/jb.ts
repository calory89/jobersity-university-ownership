// Jobersity — capa mínima contra Lovable Cloud (Supabase) sin dependencias.
// La clave anon es pública por diseño: solo puede llamar a jb_save_lead / jb_count
// y subir ficheros al bucket privado "cvs". No puede leer nada.
export const SB_URL = "https://nhukaoufssgeyqtwfclt.supabase.co";
export const SB_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5odWthb3Vmc3NnZXlxdHdmY2x0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA4NjQ3MDgsImV4cCI6MjEwNjQ0MDcwOH0.hlMhvpXwRPU-Yaou9GfvQ661Bs-FnnWFrv_1S76kBUM";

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

export async function uploadCv(file: File): Promise<string | null> {
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-").slice(-80);
  const path = `${leadId()}/${Date.now()}-${safe}`;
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
// Envía el CV a la IA para que lo lea (solo PDF o texto, hasta 4,5 MB)
export async function queueCvForAi(file: File): Promise<boolean> {
  const media = /\.pdf$/i.test(file.name) || file.type === "application/pdf" ? "application/pdf" : /\.txt$/i.test(file.name) ? "text/plain" : "";
  if (!media || file.size > 4_500_000) return false;
  try {
    const b64: string = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(",")[1] || "");
      r.onerror = () => rej(r.error);
      r.readAsDataURL(file);
    });
    const resp = await fetch(`${SB_URL}/rest/v1/rpc/jb_queue_cv`, {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: leadId(), p_b64: b64, p_media: media }),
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
