// Jobersity — recordar en este navegador los paneles que la persona ya ha abierto,
// para que nunca tenga que buscar "el enlace" para volver.
import { SB_URL, SB_ANON } from "@/lib/jb";

const KEY = "jb_panels";

export function rememberPanel(id: string, email?: string) {
  try {
    const list: { id: string; email?: string; ts: number }[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    const rest = list.filter((x) => x.id !== id);
    localStorage.setItem(KEY, JSON.stringify([{ id, email: email ? mask(email) : undefined, ts: Date.now() }, ...rest].slice(0, 5)));
  } catch {
    /* nada */
  }
}

export function knownPanels(): { id: string; email?: string; ts: number }[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// El panel del alta hecha en este navegador (aunque aún no se haya abierto)
export function myPanelId(): string | null {
  const k = knownPanels()[0]?.id;
  if (k) return k;
  try {
    const flow = JSON.parse(localStorage.getItem("jb_flow_v3") || "{}");
    const id = localStorage.getItem("jb_lead_id");
    if (id && flow.step === "done") return id;
  } catch {
    /* nada */
  }
  return null;
}

export function forgetPanels() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada */
  }
}

export function mask(e: string) {
  if (!e.includes("@")) return "";
  const [u, d] = e.split("@");
  return `${u.slice(0, 2)}•••@${d}`;
}

// Pide que se reenvíe el enlace del panel al email registrado.
// Necesita la función jb_panel_link_request en la base de datos (ver docs/BACKEND.md).
// Devuelve "sent" si el servidor la acepta, "manual" si aún no existe.
export async function requestPanelLink(email: string, lang: string): Promise<"sent" | "manual"> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/jb_panel_link_request`, {
      method: "POST",
      headers: { apikey: SB_ANON, Authorization: `Bearer ${SB_ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_email: email.trim().toLowerCase(), p_lang: lang }),
    });
    return r.ok ? "sent" : "manual";
  } catch {
    return "manual";
  }
}
