// Jobersity — sesión de Supabase Auth por REST (sin dependencias) y llamadas RPC autenticadas.
import { SB_URL, SB_ANON } from "@/lib/jb";

const KEY = "jb_admin_session";

export type Session = { access_token: string; refresh_token: string; expires_at: number; email: string };

function save(s: Session | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* nada */
  }
}

function fromResponse(j: Record<string, unknown>): Session {
  const user = (j.user || {}) as { email?: string };
  return {
    access_token: String(j.access_token),
    refresh_token: String(j.refresh_token),
    expires_at: Math.floor(Date.now() / 1000) + Number(j.expires_in || 3600),
    email: user.email || "",
  };
}

async function authFetch(path: string, body: unknown) {
  const r = await fetch(`${SB_URL}/auth/v1/${path}`, {
    method: "POST",
    headers: { apikey: SB_ANON, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as { msg?: string; error_description?: string; message?: string }).msg || (j as { error_description?: string }).error_description || (j as { message?: string }).message || `Error ${r.status}`);
  return j as Record<string, unknown>;
}

export async function signUp(email: string, password: string): Promise<Session | "confirm"> {
  const j = await authFetch("signup", { email, password });
  if (j.access_token) {
    const s = fromResponse(j);
    save(s);
    return s;
  }
  return "confirm";
}

export async function signIn(email: string, password: string): Promise<Session> {
  const j = await authFetch("token?grant_type=password", { email, password });
  const s = fromResponse(j);
  save(s);
  return s;
}

// Acceso sin contraseña: Supabase envía un código de un solo uso (y un enlace) al email
export async function sendOtp(email: string, redirectTo: string) {
  const r = await fetch(`${SB_URL}/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    headers: { apikey: SB_ANON, "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim().toLowerCase(), create_user: false }),
  });
  if (!r.ok && r.status !== 400 && r.status !== 422) {
    const j = await r.json().catch(() => ({}));
    throw new Error((j as { msg?: string }).msg || `Error ${r.status}`);
  }
}

export async function verifyOtp(email: string, token: string): Promise<Session> {
  const j = await authFetch("verify", { type: "email", email: email.trim().toLowerCase(), token: token.replace(/\s/g, "") });
  const s = fromResponse(j);
  if (!s.email) s.email = email.trim().toLowerCase();
  save(s);
  return s;
}

export async function sendReset(email: string, redirectTo: string) {
  await authFetch("recover", { email, redirect_to: redirectTo });
}

export async function updatePassword(token: string, password: string) {
  const r = await fetch(`${SB_URL}/auth/v1/user`, {
    method: "PUT",
    headers: { apikey: SB_ANON, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!r.ok) throw new Error(`Error ${r.status}`);
}

export function signOut() {
  save(null);
}

export async function getSession(): Promise<Session | null> {
  let s: Session | null = null;
  try {
    s = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    s = null;
  }
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s;
  try {
    const j = await authFetch("token?grant_type=refresh_token", { refresh_token: s.refresh_token });
    const n = fromResponse(j);
    if (!n.email) n.email = s.email;
    save(n);
    return n;
  } catch {
    save(null);
    return null;
  }
}

// Sesión a partir del hash de un enlace de email de Supabase (#access_token=...&type=recovery)
export function sessionFromHash(): { session: Session; type: string } | null {
  const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const at = h.get("access_token");
  if (!at) return null;
  let email = "";
  try {
    email = JSON.parse(atob(at.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).email || "";
  } catch {
    /* nada */
  }
  const s: Session = {
    access_token: at,
    refresh_token: h.get("refresh_token") || "",
    expires_at: Math.floor(Date.now() / 1000) + Number(h.get("expires_in") || 3600),
    email,
  };
  save(s);
  history.replaceState(null, "", window.location.pathname);
  return { session: s, type: h.get("type") || "" };
}

export async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}, token?: string): Promise<T> {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SB_ANON, Authorization: `Bearer ${token || SB_ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && (j.message || j.hint)) || `Error ${r.status}`);
  return j as T;
}

export async function signedCvUrl(path: string, token: string): Promise<string | null> {
  const r = await fetch(`${SB_URL}/storage/v1/object/sign/cvs/${path.split("/").map(encodeURIComponent).join("/")}`, {
    method: "POST",
    headers: { apikey: SB_ANON, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ expiresIn: 600 }),
  });
  if (!r.ok) return null;
  const j = await r.json();
  const u = j.signedURL || j.signedUrl;
  return u ? `${SB_URL}/storage/v1${u.startsWith("/") ? "" : "/"}${u}` : null;
}

export const WISE_PRO_URL = "https://wise.com/pay/r/_VzanKAfWfxCH7k";
