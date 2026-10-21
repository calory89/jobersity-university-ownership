import { useCallback, useEffect, useMemo, useState } from "react";
import { getSession, signIn, signOut, updatePassword, sessionFromHash, rpc, signedCvUrl, Session } from "@/lib/auth";

const ADMIN_EMAIL = "rrppspain@gmail.com";
const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#ECECEC";
const SOFT = "#FFF4F4";

type Lead = Record<string, any>;
type Match = { id: number; score: number; reason: string; status: string; title: string; company: string; location: string; remote: boolean; url: string; source: string; posted_at: string; updated_at: string; feedback?: string | null; job_lang?: string; ai?: boolean };
type Stats = Record<string, any>;

const STATUS: Record<string, { es: string; bg: string; fg: string }> = {
  found: { es: "Encontrada", bg: "#F3F4F6", fg: "#374151" },
  applied: { es: "Aplicada", bg: "#EEF2FF", fg: "#3730A3" },
  interview: { es: "Entrevista", bg: "#DCFCE7", fg: "#166534" },
  offer: { es: "Oferta", bg: "#FEF9C3", fg: "#854D0E" },
  rejected: { es: "Descartada", bg: "#FEE2E2", fg: "#991B1B" },
  hidden: { es: "Oculta", bg: "#F3F4F6", fg: "#9CA3AF" },
};

const STEP_ES: Record<string, string> = { cv: "Subió CV", linkedin: "Pegó LinkedIn", email: "Dio email", whatsapp: "Dio WhatsApp", where: "Eligió dónde", done: "Alta completa" };

function fmtDate(s?: string) {
  if (!s) return "—";
  const d = new Date(s);
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" }) + " " + d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
}

function Badge({ children, bg, fg }: { children: React.ReactNode; bg: string; fg: string }) {
  return <span className="inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: bg, color: fg }}>{children}</span>;
}

function planBadge(l: Lead) {
  if (l.paid_at) return <Badge bg="#DCFCE7" fg="#166534">PRO pagado</Badge>;
  if (l.pro_clicked_at || l.plan === "pro_interest" || l.plan === "pro") return <Badge bg={SOFT} fg={RED}>Interés Pro</Badge>;
  return <Badge bg="#F3F4F6" fg="#6B7280">Gratis</Badge>;
}

/* ───────────── LOGIN ───────────── */
function Login({ onIn }: { onIn: (s: Session) => void }) {
  const [exists, setExists] = useState<boolean | null>(null);
  const [mode, setMode] = useState<"login" | "create" | "reset" | "newpass">("login");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState<Session | null>(null);

  useEffect(() => {
    const h = sessionFromHash();
    if (h && h.type === "recovery") {
      setRecovery(h.session);
      setMode("newpass");
    } else if (h) {
      onIn(h.session);
      return;
    }
    rpc<boolean>("jb_admin_exists").then((x) => {
      setExists(x);
      if (!h) setMode(x ? "login" : "create");
    }).catch(() => setExists(true));
  }, [onIn]);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    try {
      setBusy(true);
      if (mode === "create" || mode === "newpass" || mode === "reset") {
        if ((mode === "create" || mode === "reset") && code.trim().length < 6) throw new Error("Introduce el código de activación.");
        if (pw.length < 10) throw new Error("Mínimo 10 caracteres.");
        if (pw !== pw2) throw new Error("Las contraseñas no coinciden.");
      }
      if (mode === "create" || mode === "reset") {
        const ok = await rpc<boolean>("jb_admin_setup", { p_code: code.trim().toUpperCase(), p_password: pw });
        if (!ok) throw new Error("Código no válido o caducado.");
        onIn(await signIn(ADMIN_EMAIL, pw));
      } else if (mode === "login") {
        onIn(await signIn(ADMIN_EMAIL, pw));
      } else if (mode === "newpass" && recovery) {
        await updatePassword(recovery.access_token, pw);
        onIn(recovery);
      }
    } catch (x) {
      const m = (x as Error).message || "Error";
      setErr(/invalid login/i.test(m) ? "Contraseña incorrecta." : /not confirmed/i.test(m) ? "Falta confirmar el email: revisa tu bandeja." : m);
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-xl border px-4 py-3 text-[16px] outline-none focus:border-[#E8192C]";
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
      <form onSubmit={go} className="w-full max-w-sm rounded-3xl border bg-white p-7 shadow-sm" style={{ borderColor: LINE }}>
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg text-white" style={{ background: RED }}>J</span> Jobersity · Admin
        </div>
        <h1 className="mt-6 text-2xl font-extrabold">
          {mode === "create" ? "Crea tu contraseña" : mode === "reset" ? "Recuperar acceso" : mode === "newpass" ? "Nueva contraseña" : "Entrar"}
        </h1>
        <p className="mt-1 text-sm" style={{ color: MUTED }}>{ADMIN_EMAIL}</p>
        {exists === null && mode !== "newpass" ? (
          <p className="mt-6 text-sm" style={{ color: MUTED }}>Cargando…</p>
        ) : (
          <>
            {(mode === "create" || mode === "reset") && (
              <input className={`${input} mt-5`} style={{ borderColor: LINE }} placeholder="Código de activación (JB-XXXX-XXXX)" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="one-time-code" autoFocus />
            )}
            {(
              <input className={`${input} ${mode === "login" || mode === "newpass" ? "mt-5" : "mt-3"}`} style={{ borderColor: LINE }} type="password" placeholder="Contraseña" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} autoFocus={mode === "login" || mode === "newpass"} />
            )}
            {mode !== "login" && (
              <input className={`${input} mt-3`} style={{ borderColor: LINE }} type="password" placeholder="Repite la contraseña" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
            )}
            <button disabled={busy} className="mt-4 w-full rounded-xl py-3 font-bold text-white disabled:opacity-60" style={{ background: RED }}>
              {busy ? "…" : mode === "create" ? "Crear y entrar" : mode === "reset" ? "Cambiar y entrar" : mode === "newpass" ? "Guardar y entrar" : "Entrar"}
            </button>
            {mode === "login" && (
              <button type="button" onClick={() => setMode("reset")} className="mt-3 w-full text-sm underline" style={{ color: MUTED }}>¿Olvidaste la contraseña? Usa un código de activación</button>
            )}
            {mode === "reset" && (
              <button type="button" onClick={() => setMode("login")} className="mt-3 w-full text-sm underline" style={{ color: MUTED }}>Volver</button>
            )}
          </>
        )}
        {err && <p role="alert" className="mt-3 text-sm font-semibold" style={{ color: RED }}>{err}</p>}
        {msg && <p className="mt-3 rounded-xl p-3 text-sm font-semibold" style={{ background: SOFT, color: INK }}>{msg}</p>}
      </form>
    </div>
  );
}

/* ───────────── DASHBOARD ───────────── */
export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    document.title = "Admin · Jobersity";
    getSession().then((s) => {
      setSession(s);
      setChecking(false);
    });
  }, []);

  useEffect(() => {
    if (!session) return;
    rpc<boolean>("jb_is_admin", {}, session.access_token).then(setIsAdmin).catch(() => setIsAdmin(false));
  }, [session]);

  const onIn = useCallback((s: Session) => setSession(s), []);

  if (checking) return null;
  if (!session) return <Login onIn={onIn} />;
  if (isAdmin === false)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white p-6 text-center" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
        <p className="text-lg font-bold">Esta cuenta no tiene acceso de administrador.</p>
        <button className="underline" onClick={() => { signOut(); setSession(null); }}>Salir</button>
      </div>
    );
  if (isAdmin === null) return null;
  return <Dashboard session={session} onOut={() => { signOut(); setSession(null); }} />;
}

function Dashboard({ session, onOut }: { session: Session; onOut: () => void }) {
  const [tab, setTab] = useState<"resumen" | "usuarios" | "aplicaciones" | "reclutadores" | "embudo">("resumen");
  const [stats, setStats] = useState<Stats | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("todos");
  const [open, setOpen] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const token = session.access_token;
  const call = useCallback(async <T,>(fn: string, args: Record<string, unknown> = {}) => {
    const s = await getSession();
    return rpc<T>(fn, args, s?.access_token || token);
  }, [token]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, l] = await Promise.all([call<Stats>("jb_admin_stats"), call<Lead[]>("jb_admin_leads")]);
      setStats(s);
      setLeads(l || []);
    } catch (e) {
      setToast((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [call]);

  useEffect(() => {
    load();
    const iv = setInterval(load, 60000);
    return () => clearInterval(iv);
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return leads.filter((l) => {
      if (filter === "completos" && l.last_step !== "done") return false;
      if (filter === "pro" && !(l.pro_clicked_at || l.plan === "pro_interest" || l.plan === "pro") ) return false;
      if (filter === "pagados" && !l.paid_at) return false;
      if (filter === "cv" && !l.cv_path) return false;
      if (filter === "linkedin" && !l.linkedin_url) return false;
      if (filter === "sinemail" && l.email) return false;
      if (!s) return true;
      return [l.email, l.target_role, l.cities, l.linkedin_url, l.cv_filename, l.whatsapp, l.country, l.name, l.admin_notes].some((v) => String(v || "").toLowerCase().includes(s));
    });
  }, [leads, q, filter]);

  function exportCsv() {
    const cols = ["created_at", "email", "name", "whatsapp", "target_role", "seniority", "work_mode", "cities", "country", "lang", "source", "linkedin_url", "cv_filename", "last_step", "plan", "pro_clicked_at", "paid_at", "payment_ref", "matches", "applied", "interviews", "admin_notes"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...filtered.map((l) => cols.map((c) => esc(l[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `jobersity-usuarios-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
      <header className="sticky top-0 z-20 border-b bg-white" style={{ borderColor: LINE }}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 font-extrabold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg text-white" style={{ background: RED }}>J</span>
            <span className="hidden sm:inline">Jobersity · Admin</span>
          </div>
          <div className="flex items-center gap-1 rounded-xl p-1" style={{ background: "#F3F4F6" }}>
            {(["resumen", "embudo", "usuarios", "aplicaciones", "reclutadores"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className="rounded-lg px-3 py-1.5 text-sm font-bold capitalize" style={tab === t ? { background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,.08)" } : { color: MUTED }}>
                {t === "reclutadores" ? "Envíos a reclutadores" : t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm">
            <button onClick={load} className="font-semibold" style={{ color: MUTED }}>{loading ? "…" : "↻"}</button>
            <button onClick={onOut} className="font-semibold" style={{ color: MUTED }}>Salir</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {tab === "resumen" && stats && <Resumen stats={stats} call={call} onDone={(m) => { setToast(m); load(); }} />}
        {tab === "aplicaciones" && <ApplyQueue call={call} onDone={setToast} />}
        {tab === "reclutadores" && <RecruiterEmailQueue call={call} onDone={setToast} />}
        {tab === "embudo" && <Funnel call={call} onDone={setToast} />}
        {tab === "usuarios" && (
          <div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <input className="w-full rounded-xl border bg-white px-4 py-2.5 md:max-w-sm" style={{ borderColor: LINE }} placeholder="Buscar email, puesto, ciudad, LinkedIn…" value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="flex flex-wrap items-center gap-2">
                {[
                  ["todos", "Todos"],
                  ["completos", "Alta completa"],
                  ["pro", "Interés Pro"],
                  ["pagados", "Pagados"],
                  ["cv", "Con CV"],
                  ["linkedin", "Con LinkedIn"],
                  ["sinemail", "Sin email"],
                ].map(([k, l]) => (
                  <button key={k} onClick={() => setFilter(k)} className="rounded-full border px-3 py-1.5 text-xs font-bold" style={filter === k ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: LINE, background: "#fff" }}>
                    {l}
                  </button>
                ))}
                <button onClick={exportCsv} className="rounded-full px-3 py-1.5 text-xs font-bold text-white" style={{ background: RED }}>CSV</button>
              </div>
            </div>
            <p className="mt-3 text-xs" style={{ color: MUTED }}>{filtered.length} de {leads.length}</p>
            <div className="mt-2 overflow-x-auto rounded-2xl border bg-white" style={{ borderColor: LINE }}>
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="text-[11px] uppercase tracking-wide" style={{ color: MUTED }}>
                  <tr className="border-b" style={{ borderColor: LINE }}>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Usuario</th>
                    <th className="px-4 py-3">Busca</th>
                    <th className="px-4 py-3">Dónde</th>
                    <th className="px-4 py-3">Perfil</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Ofertas</th>
                    <th className="px-4 py-3">Paso</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((l) => (
                    <tr key={l.id} onClick={() => setOpen(l)} className="cursor-pointer border-b hover:bg-[#FFF8F8]" style={{ borderColor: LINE }}>
                      <td className="whitespace-nowrap px-4 py-3" style={{ color: MUTED }}>{fmtDate(l.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{l.email || <span style={{ color: MUTED }}>sin email</span>}</div>
                        <div className="text-xs" style={{ color: MUTED }}>{[l.whatsapp, l.country, l.lang].filter(Boolean).join(" · ")}</div>
                      </td>
                      <td className="px-4 py-3">{[l.target_role, l.seniority].filter(Boolean).join(" · ") || "—"}</td>
                      <td className="px-4 py-3">{l.work_mode === "remote" ? "Remoto" : l.cities || (l.work_mode === "both" ? "Ambos" : "—")}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          {l.cv_path && <Badge bg="#F3F4F6" fg={INK}>CV</Badge>}
                          {l.linkedin_url && <Badge bg="#E0EDFF" fg="#0A66C2">in</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3">{planBadge(l)}</td>
                      <td className="px-4 py-3 text-xs"><b>{l.matches}</b> · {l.applied} apl · {l.interviews} ent</td>
                      <td className="px-4 py-3 text-xs" style={{ color: MUTED }}>{STEP_ES[l.last_step] || l.last_step || "—"}</td>
                    </tr>
                  ))}
                  {!filtered.length && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center" style={{ color: MUTED }}>Sin usuarios todavía.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {open && <LeadDrawer lead={open} call={call} onClose={() => setOpen(null)} onChanged={(m) => { setToast(m); load(); }} />}
      {toast && <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg" style={{ background: INK }}>{toast}</div>}
    </div>
  );
}

type Call = <T>(fn: string, args?: Record<string, unknown>) => Promise<T>;

type AppItem = {
  id: number; lead_id?: string; status: string; letter: string | null; answers: Record<string, string | null> | null; error: string | null; created_at: string; ready_at: string | null; applied_at: string | null;
  email: string; name: string; whatsapp: string; cv_path: string | null; linkedin_url: string | null; score: number; title: string; company: string; location: string; url: string;
  has_cv?: boolean; cv_token?: string; cv_error?: string | null; has_master?: boolean;
};
const AQ_LABEL: Record<string, string> = { queued: "IA preparando", ready: "Lista para enviar", error: "Error IA", applied: "Aplicada", skipped: "Descartada" };
const AQ_Q: Record<string, string> = { why_company: "¿Por qué esta empresa?", why_you: "¿Por qué tú?", notice_period: "Preaviso", salary_expectation: "Salario", work_authorization: "Permiso de trabajo" };

type FunnelDay = { day: string; visits: number; demo: number; cv: number; email: number; done: number; pro_click: number; panel: number; ai_tool: number; seo: number };
const FUNNEL_COLS: [keyof FunnelDay, string][] = [["visits", "Visitas portada"], ["demo", "Usan el buscador"], ["seo", "Vistas SEO"], ["cv", "Suben CV/LinkedIn"], ["email", "Dejan email"], ["done", "Alta completa"], ["pro_click", "Clic en Pro"], ["panel", "Abren panel"], ["ai_tool", "Usos de IA"]];

// embudo diario: de visita a alta y a Pro (eventos propios, sin cookies de terceros)
function Funnel({ call, onDone }: { call: Call; onDone: (m: string) => void }) {
  const [d, setD] = useState<FunnelDay[] | null>(null);
  const [days, setDays] = useState(14);
  useEffect(() => { call<FunnelDay[]>("jb_admin_funnel", { p_days: days }).then(setD).catch((e) => onDone((e as Error).message)); }, [call, onDone, days]);
  const [b2b, setB2b] = useState<{ id: number; created_at: string; company: string; name: string; email: string; phone: string; employees: string; message: string }[]>([]);
  useEffect(() => { call<typeof b2b>("jb_admin_b2b").then(setB2b).catch(() => null); }, [call]);
  const tot = (k: keyof FunnelDay) => (d || []).reduce((a, x) => a + Number(x[k] || 0), 0);
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "—");
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold">Embudo</h2>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-lg border bg-white px-2 py-1.5 text-sm font-semibold">
          {[7, 14, 30, 60].map((n) => <option key={n} value={n}>Últimos {n} días</option>)}
        </select>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Visita → CV", pct(tot("cv"), tot("visits"))], ["CV → email", pct(tot("email"), tot("cv"))], ["Email → alta", pct(tot("done"), tot("email"))], ["Alta → clic Pro", pct(tot("pro_click"), tot("done"))]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border bg-white p-4"><div className="text-2xl font-extrabold tabular-nums">{v}</div><div className="text-xs font-bold uppercase" style={{ color: MUTED }}>{k}</div></div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-sm tabular-nums">
          <thead><tr className="border-b text-left" style={{ color: MUTED }}><th className="p-3">Día</th>{FUNNEL_COLS.map(([, l]) => <th key={l} className="p-3 text-right">{l}</th>)}</tr></thead>
          <tbody>
            <tr className="border-b font-extrabold"><td className="p-3">Total</td>{FUNNEL_COLS.map(([k]) => <td key={k} className="p-3 text-right">{tot(k)}</td>)}</tr>
            {(d || []).map((x) => (<tr key={x.day} className="border-b last:border-0"><td className="p-3">{x.day}</td>{FUNNEL_COLS.map(([k]) => <td key={k} className="p-3 text-right">{x[k]}</td>)}</tr>))}
          </tbody>
        </table>
      </div>
      <h3 className="mt-8 text-lg font-extrabold">Empresas (outplacement) · {b2b.length}</h3>
      <div className="mt-2 space-y-2">
        {b2b.length === 0 && <p className="text-sm" style={{ color: MUTED }}>Todavía no ha escrito ninguna empresa desde /empresas.</p>}
        {b2b.map((x) => (
          <div key={x.id} className="rounded-xl border bg-white p-3 text-sm">
            <b>{x.company}</b> · {x.name} · <a className="underline" href={`mailto:${x.email}`}>{x.email}</a> {x.phone ? `· ${x.phone}` : ""} · {x.employees || "?"} personas · {fmtDate(x.created_at)}
            {x.message && <p className="mt-1" style={{ color: MUTED }}>{x.message}</p>}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs" style={{ color: MUTED }}>Se mide desde el 6-oct-2026. Los usos de IA son el asistente del panel (entrevista, CV, LinkedIn, seguimiento, sueldo, nota del perfil).</p>
    </div>
  );
}

// cola de candidaturas: la IA prepara carta + respuestas, una persona la envía en la web de la empresa
function ApplyQueue({ call, onDone }: { call: Call; onDone: (m: string) => void }) {
  const [d, setD] = useState<{ counts: Record<string, number>; items: AppItem[] } | null>(null);
  const [f, setF] = useState("ready");
  const [who, setWho] = useState("");
  const load = useCallback(() => { call<{ counts: Record<string, number>; items: AppItem[] }>("jb_admin_apply_queue").then(setD).catch((e) => onDone((e as Error).message)); }, [call, onDone]);
  useEffect(() => { load(); const iv = setInterval(load, 30000); return () => clearInterval(iv); }, [load]);
  async function mark(it: AppItem, st: string) {
    await call("jb_admin_apply_mark", { p_id: it.id, p_status: st }).catch((e) => onDone((e as Error).message));
    onDone(st === "applied" ? "Marcada como aplicada ✓" : st === "queued" ? "Reintentando con IA" : "Descartada");
    load();
  }
  function copy(txt: string) { navigator.clipboard?.writeText(txt).then(() => onDone("Copiado")).catch(() => null); }
  if (!d) return <p style={{ color: MUTED }}>Cargando…</p>;
  const people = [...new Map(d.items.map((i) => [i.lead_id || i.email, i.name || i.email])).entries()];
  const items = d.items.filter((i) => i.status === f && (!who || (i.lead_id || i.email) === who));
  return (
    <div>
      <p className="text-sm" style={{ color: MUTED }}>Solo entran usuarios que dieron consentimiento para aplicar, ofertas con 75%+ de encaje y máx. 10/mes (gratis) o 60/mes (Pro). La IA prepara carta y respuestas; "Aplicar ahora" abre la oferta y copia la carta; subes el CV, pegas y envías. Al volver pulsa "✓ Enviada" para que el usuario lo vea en su panel (cuando esté el robot, esto será automático).</p>
      <select value={who} onChange={(e) => setWho(e.target.value)} className="mt-3 rounded-lg border bg-white px-2 py-1.5 text-sm font-semibold" style={{ borderColor: LINE }}>
        <option value="">Todos los usuarios</option>
        {people.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      <div className="mt-3 flex flex-wrap gap-2">
        {["ready", "queued", "error", "applied", "skipped"].map((k) => (
          <button key={k} onClick={() => setF(k)} className="rounded-full border px-3 py-1.5 text-xs font-bold" style={f === k ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: LINE, background: "#fff" }}>
            {AQ_LABEL[k]} <span className="opacity-60">{d.counts[k] || 0}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-2.5">
        {!items.length && <div className="rounded-2xl border bg-white p-8 text-center text-sm" style={{ borderColor: LINE, color: MUTED }}>Nada aquí.</div>}
        {items.map((it) => {
          const sc = it.score || 0;
          const scs = sc >= 90 ? { background: "#DCFCE7", color: "#166534" } : sc >= 80 ? { background: "#FEF3C7", color: "#92400E" } : { background: "#F3F4F6", color: "#374151" };
          return (
            <div key={it.id} className="rounded-2xl border bg-white p-4 transition hover:shadow-md" style={{ borderColor: LINE }}>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 shrink-0 rounded-lg px-2 py-1 text-xs font-extrabold tabular-nums" style={scs}>{sc ? `${sc}%` : "—"}</span>
                  <div className="min-w-0">
                    <p className="truncate font-extrabold">{it.title}</p>
                    <p className="truncate text-sm" style={{ color: MUTED }}>{it.company} · {it.location}</p>
                    <p className="mt-0.5 truncate text-xs" style={{ color: MUTED }}>👤 <b style={{ color: INK }}>{it.name || it.email}</b> · {it.email}{it.whatsapp ? ` · ${it.whatsapp}` : ""}</p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {it.status === "ready" && (
                    <button
                      onClick={() => { if (it.letter) copy(it.letter); window.open(it.url, "_blank", "noopener"); }}
                      className="rounded-lg px-3.5 py-2 text-sm font-bold text-white" style={{ background: RED }}
                      title="Abre la oferta y copia la carta al portapapeles"
                    >Aplicar ahora ↗</button>
                  )}
                  {it.status !== "ready" && <a href={it.url} target="_blank" rel="noopener noreferrer" className="rounded-lg border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>Oferta ↗</a>}
                  {it.has_cv ? (
                    <a href={`/cv/${it.id}?k=${it.cv_token}`} target="_blank" rel="noopener" className="rounded-lg px-3 py-2 text-sm font-bold text-white" style={{ background: INK }} title="CV en PDF adaptado a esta oferta">CV a medida ↗</a>
                  ) : (
                    <span className="rounded-lg px-3 py-2 text-xs font-bold" style={{ background: "#F3F4F6", color: MUTED }} title={it.cv_error || ""}>{it.has_master ? (it.cv_error ? "CV a medida: error" : "CV a medida: preparando") : "Falta CV completo"}</span>
                  )}
                  {it.cv_path ? (
                    <button onClick={async () => { const ss = await getSession(); const u = ss ? await signedCvUrl(it.cv_path!, ss.access_token).catch(() => null) : null; if (u) window.open(u, "_blank"); else onDone("No se pudo abrir el CV"); }} className="rounded-lg border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>CV ↓</button>
                  ) : (
                    <span className="rounded-lg px-3 py-2 text-xs font-bold" style={{ background: "#FEF3C7", color: "#92400E" }}>Sin CV</span>
                  )}
                  {it.status === "ready" && <button onClick={() => mark(it, "applied")} className="rounded-lg px-3 py-2 text-sm font-bold" style={{ background: "#DCFCE7", color: "#166534" }}>✓ Enviada</button>}
                  {(it.status === "ready" || it.status === "error") && <button onClick={() => mark(it, "skipped")} title="Descartar" className="rounded-lg border px-2.5 py-2 text-sm font-bold" style={{ borderColor: LINE, color: MUTED }}>✕</button>}
                  {(it.status === "error" || it.status === "skipped") && <button onClick={() => mark(it, "queued")} className="rounded-lg border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>Reintentar</button>}
                </div>
              </div>
              {it.error && <p className="mt-2 text-xs" style={{ color: RED }}>{it.error}</p>}
              {(it.letter || it.answers) && (
                <details className="mt-3 rounded-xl px-3 py-2 text-sm" style={{ background: "#F9FAFB" }}>
                  <summary className="cursor-pointer select-none text-xs font-bold uppercase tracking-wide" style={{ color: MUTED }}>Carta y respuestas</summary>
                  {it.letter && (
                    <div className="mt-2">
                      <div className="mb-1 flex justify-end"><button onClick={() => copy(it.letter!)} className="text-xs font-bold" style={{ color: RED }}>Copiar carta</button></div>
                      <p className="whitespace-pre-wrap leading-relaxed">{it.letter}</p>
                    </div>
                  )}
                  {it.answers && (
                    <div className="mt-3 grid gap-2 md:grid-cols-2">
                      {Object.entries(it.answers).filter(([, v]) => v).map(([k, v]) => (
                        <div key={k} className="rounded-lg border bg-white p-2.5 text-xs" style={{ borderColor: LINE }}>
                          <div className="flex justify-between gap-2"><b>{AQ_Q[k] || k}</b><button onClick={() => copy(String(v))} className="font-bold" style={{ color: RED }}>Copiar</button></div>
                          <p className="mt-1" style={{ color: MUTED }}>{v}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </details>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

type EmailItem = {
  id: number;
  lead_id: string;
  status: string;
  email_to: string;
  recruiter_name: string | null;
  score: number;
  title: string;
  company: string;
  location: string;
  url: string;
  user_email: string;
  user_name: string;
  user_cv: string | null;
  created_at: string;
  sent_at: string | null;
  error: string | null;
};

const EMAIL_LABEL: Record<string, string> = { ready: "Lista para enviar", queued: "Enviando", sent: "Enviada", failed: "Error", rejected: "Descartada" };

function RecruiterEmailQueue({ call, onDone }: { call: Call; onDone: (m: string) => void }) {
  const [d, setD] = useState<{ counts: Record<string, number>; items: EmailItem[] } | null>(null);
  const [f, setF] = useState("ready");
  const [who, setWho] = useState("");
  const load = useCallback(() => { call<{ counts: Record<string, number>; items: EmailItem[] }>("jb_admin_email_queue").then(setD).catch((e) => onDone((e as Error).message)); }, [call, onDone]);
  useEffect(() => { load(); const iv = setInterval(load, 30000); return () => clearInterval(iv); }, [load]);

  async function mark(it: EmailItem, st: string) {
    await call("jb_admin_email_mark", { p_id: it.id, p_status: st }).catch((e) => onDone((e as Error).message));
    const msgs: Record<string, string> = {
      sent: "Marcada como enviada ✓",
      failed: "Marcada como error",
      rejected: "Descartada",
      ready: "Volviendo a estado listo"
    };
    onDone(msgs[st] || `Estado cambiado a ${st}`);
    load();
  }

  function copy(txt: string) { navigator.clipboard?.writeText(txt).then(() => onDone("Copiado")).catch(() => null); }

  if (!d) return <p style={{ color: MUTED }}>Cargando…</p>;

  const people = [...new Map(d.items.map((i) => [i.lead_id, i.user_name || i.user_email])).entries()];
  const items = d.items.filter((i) => i.status === f && (!who || i.lead_id === who));

  return (
    <div>
      <p className="text-sm" style={{ color: MUTED }}>
        Emails extraídos de las descripciones de ofertas para enviar a reclutadores. Se envía desde el email del usuario. Revisa cada email antes de marcarlo como "Enviada" (cuando esté el robot, esto será automático).
      </p>
      <select value={who} onChange={(e) => setWho(e.target.value)} className="mt-3 rounded-lg border bg-white px-2 py-1.5 text-sm font-semibold" style={{ borderColor: LINE }}>
        <option value="">Todos los usuarios</option>
        {people.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      <div className="mt-3 flex flex-wrap gap-2">
        {["ready", "queued", "sent", "failed", "rejected"].map((k) => (
          <button key={k} onClick={() => setF(k)} className="rounded-full border px-3 py-1.5 text-xs font-bold" style={f === k ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: LINE, background: "#fff" }}>
            {EMAIL_LABEL[k]} <span className="opacity-60">{d.counts[k] || 0}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-2.5">
        {!items.length && <div className="rounded-2xl border bg-white p-8 text-center text-sm" style={{ borderColor: LINE, color: MUTED }}>Nada aquí.</div>}
        {items.map((it) => {
          const sc = it.score || 0;
          const scs = sc >= 90 ? { background: "#DCFCE7", color: "#166534" } : sc >= 80 ? { background: "#FEF3C7", color: "#92400E" } : { background: "#F3F4F6", color: "#374151" };
          return (
            <div key={it.id} className="rounded-2xl border bg-white p-4 transition hover:shadow-md" style={{ borderColor: LINE }}>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 shrink-0 rounded-lg px-2 py-1 text-xs font-extrabold tabular-nums" style={scs}>{sc ? `${sc}%` : "—"}</span>
                  <div className="min-w-0">
                    <p className="truncate font-extrabold">{it.title}</p>
                    <p className="truncate text-sm" style={{ color: MUTED }}>{it.company} · {it.location}</p>
                    <p className="mt-0.5 truncate text-xs" style={{ color: MUTED }}>
                      👤 <b style={{ color: INK }}>{it.user_name || it.user_email}</b> → <b style={{ color: RED }}>{it.email_to}</b> {it.recruiter_name ? `(${it.recruiter_name})` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {it.status === "ready" && (
                    <button
                      onClick={() => { copy(it.email_to); window.open(it.url, "_blank", "noopener"); }}
                      className="rounded-lg px-3.5 py-2 text-sm font-bold text-white" style={{ background: RED }}
                      title="Abre la oferta y copia el email al portapapeles"
                    >Email ↗</button>
                  )}
                  {it.status !== "ready" && <a href={it.url} target="_blank" rel="noopener noreferrer" className="rounded-lg border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>Oferta ↗</a>}
                  {it.user_cv ? (
                    <button onClick={async () => { const ss = await getSession(); const u = ss ? await signedCvUrl(it.user_cv!, ss.access_token).catch(() => null) : null; if (u) window.open(u, "_blank"); else onDone("No se pudo abrir el CV"); }} className="rounded-lg border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>CV ↓</button>
                  ) : (
                    <span className="rounded-lg px-3 py-2 text-xs font-bold" style={{ background: "#FEF3C7", color: "#92400E" }}>Sin CV</span>
                  )}
                  {it.status === "ready" && <button onClick={() => mark(it, "sent")} className="rounded-lg px-3 py-2 text-sm font-bold" style={{ background: "#DCFCE7", color: "#166534" }}>✓ Enviada</button>}
                  {(it.status === "ready" || it.status === "failed") && <button onClick={() => mark(it, "rejected")} title="Descartar" className="rounded-lg border px-2.5 py-2 text-sm font-bold" style={{ borderColor: LINE, color: MUTED }}>✕</button>}
                  {(it.status === "failed" || it.status === "rejected") && <button onClick={() => mark(it, "ready")} className="rounded-lg border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>Reintentar</button>}
                </div>
              </div>
              {it.error && <p className="mt-2 text-xs" style={{ color: RED }}>{it.error}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Resumen({ stats, call, onDone }: { stats: Stats; call: Call; onDone: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const kpis: [string, number, string?][] = [
    ["Usuarios", stats.leads],
    ["Últimas 24 h", stats.today],
    ["Últimos 7 días", stats.week],
    ["Alta completa", stats.completed],
    ["Con email", stats.with_email],
    ["Con WhatsApp", stats.with_whatsapp],
    ["Con CV", stats.with_cv],
    ["Con LinkedIn", stats.with_linkedin],
    ["Interés Pro", stats.pro_interest, RED],
    ["Pro pagados", stats.paid, "#166534"],
    ["Ofertas en base", stats.jobs],
    ["Coincidencias", stats.matches],
    ["Aplicadas", stats.applied],
    ["Entrevistas", stats.interviews, "#166534"],
  ];
  const daily: { d: string; n: number }[] = stats.daily || [];
  const max = Math.max(1, ...daily.map((x) => x.n));
  const funnelOrder = ["cv", "linkedin", "email", "whatsapp", "where", "done"];
  const funnel = stats.funnel || {};
  const countries = Object.entries(stats.countries || {}).sort((a, b) => Number(b[1]) - Number(a[1]));
  const conv = stats.leads ? Math.round((stats.completed / stats.leads) * 100) : 0;
  const mrr = (stats.paid || 0) * 65;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {kpis.map(([k, v, c]) => (
          <div key={k} className="rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
            <div className="text-[11px] font-bold uppercase tracking-wide" style={{ color: MUTED }}>{k}</div>
            <div className="mt-1 text-2xl font-extrabold" style={{ color: c || INK }}>{Number(v || 0).toLocaleString("es-ES")}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 lg:col-span-2" style={{ borderColor: LINE }}>
          <div className="flex items-baseline justify-between">
            <h3 className="font-extrabold">Altas por día (30 días)</h3>
            <span className="text-xs" style={{ color: MUTED }}>Conversión a alta completa: <b style={{ color: INK }}>{conv}%</b> · MRR Pro: <b style={{ color: INK }}>{mrr.toLocaleString("es-ES")} €</b></span>
          </div>
          <div className="mt-4 flex h-40 items-end gap-1">
            {daily.length ? daily.map((x) => (
              <div key={x.d} className="group relative max-w-[28px] flex-1">
                <div className="w-full rounded-t" style={{ height: `${(x.n / max) * 150}px`, minHeight: 3, background: RED }} />
                <div className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-black px-1.5 py-0.5 text-[10px] text-white group-hover:block">{x.d.slice(5)} · {x.n}</div>
              </div>
            )) : <p className="text-sm" style={{ color: MUTED }}>Aún no hay datos.</p>}
          </div>
        </div>
        <div className="rounded-2xl border bg-white p-5" style={{ borderColor: LINE }}>
          <h3 className="font-extrabold">Dónde se quedan</h3>
          <div className="mt-4 space-y-2.5">
            {funnelOrder.map((k) => {
              const n = Number(funnel[k] || 0);
              const pct = stats.leads ? (n / stats.leads) * 100 : 0;
              return (
                <div key={k}>
                  <div className="flex justify-between text-sm"><span>{STEP_ES[k]}</span><b>{n}</b></div>
                  <div className="mt-1 h-2 rounded-full" style={{ background: "#F3F4F6" }}><div className="h-2 rounded-full" style={{ width: `${pct}%`, background: k === "done" ? "#16A34A" : RED }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <AiCard call={call} onDone={onDone} />
      <EmailCard call={call} onDone={onDone} />
      <LinkedinCard call={call} onDone={onDone} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5" style={{ borderColor: LINE }}>
          <h3 className="font-extrabold">Países</h3>
          <div className="mt-3 space-y-1.5 text-sm">
            {countries.length ? countries.map(([c, n]) => <div key={c} className="flex justify-between"><span>{c === "?" ? "Desconocido" : c}</span><b>{String(n)}</b></div>) : <p style={{ color: MUTED }}>—</p>}
          </div>
        </div>
        <div className="rounded-2xl border bg-white p-5 lg:col-span-2" style={{ borderColor: LINE }}>
          <h3 className="font-extrabold">Motor de búsqueda</h3>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>
            Ofertas de las bolsas de empleo de cientos de empresas (Greenhouse, Lever y Ashby, se repasan solas cada pocos minutos) más Remotive, Jobicy, RemoteOK, Himalayas y Arbeitnow cada 6 h. Cada hora se cruzan con el puesto, el nivel, las ciudades, los idiomas y el país de cada usuario, y la IA las puntúa.
          </p>
          <JobsStatus call={call} />
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const r = await call<Record<string, number>>("jb_admin_fetch_jobs");
                onDone(`Ofertas actualizadas: ${r.total} en base`);
              } catch (e) {
                onDone((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
            className="mt-4 rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            style={{ background: INK }}
          >
            {busy ? "Descargando…" : "Descargar ofertas ahora"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AiCard({ call, onDone }: { call: Call; onDone: (m: string) => void }) {
  const [st, setSt] = useState<Record<string, any> | null>(null);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => call<Record<string, any>>("jb_admin_ai_status").then(setSt).catch(() => null), [call]);
  useEffect(() => {
    load();
    const iv = setInterval(load, 20000);
    return () => clearInterval(iv);
  }, [load]);
  return (
    <div className="rounded-2xl border bg-white p-5" style={{ borderColor: LINE }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-extrabold">🤖 IA (Claude)</h3>
        {st && (
          <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={st.configured ? { background: "#DCFCE7", color: "#166534" } : { background: SOFT, color: RED }}>
            {st.configured ? `Conectada · clave ••••${st.last4}` : "Sin clave"}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>
        Cuando alguien sube su CV en PDF, la IA lo lee en menos de 1 minuto (puestos, habilidades, nivel, resumen), busca ofertas con ese perfil y puntúa cada una del 0 al 100 con el motivo. Las que no encajan (menos de 35) se ocultan.
      </p>
      {st && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
          {[["En cola", st.pending], ["CVs leídos", st.cv_done], ["Errores", st.errors], ["Llamadas 24 h", st.calls_24h], ["Tokens 24 h", Number(st.tokens_24h || 0).toLocaleString("es-ES")]].map(([k, v]) => (
            <div key={String(k)} className="rounded-xl p-2.5" style={{ background: "#F9FAFB" }}>
              <div className="text-[11px] font-bold uppercase" style={{ color: MUTED }}>{k}</div>
              <div className="font-extrabold">{String(v ?? 0)}</div>
            </div>
          ))}
        </div>
      )}
      {st?.last_error && <p className="mt-2 text-xs" style={{ color: RED }}>Último error ({fmtDate(st.last_error_at)}): {String(st.last_error).slice(0, 180)}</p>}
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!key.trim()) return;
          setBusy(true);
          try {
            await call("jb_admin_set_ai_key", { p_key: key.trim() });
            setKey("");
            onDone("Clave guardada y probada: la IA responde ✓");
            load();
          } catch (x) {
            onDone((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <input className="flex-1 rounded-xl border px-3 py-2.5" style={{ borderColor: LINE }} type="password" autoComplete="off" placeholder={st?.configured ? "Pega una clave nueva para cambiarla (sk-ant-…)" : "Pega aquí tu clave de la Claude API (sk-ant-…)"} value={key} onChange={(e) => setKey(e.target.value)} />
        <button disabled={busy} className="rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60" style={{ background: RED }}>{busy ? "Probando…" : "Guardar y probar"}</button>
      </form>
      <p className="mt-2 text-xs" style={{ color: MUTED }}>La clave se guarda cifrada en la base de datos y nunca vuelve a mostrarse ni sale al navegador.</p>
    </div>
  );
}

function JobsStatus({ call }: { call: Call }) {
  const [st, setSt] = useState<Record<string, any> | null>(null);
  const [aid, setAid] = useState("");
  const [akey, setAkey] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const load = useCallback(() => call<Record<string, any>>("jb_admin_jobs_status").then(setSt).catch(() => null), [call]);
  useEffect(() => {
    load();
  }, [load]);
  if (!st) return null;
  return (
    <>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {[["Ofertas activas", Number(st.total || 0).toLocaleString("es-ES")], ["En España", Number(st.spain || 0).toLocaleString("es-ES")], ["Empresas conectadas", st.companies_ok], ["Empresas por revisar", st.companies_pending]].map(([k, v]) => (
          <div key={String(k)} className="rounded-xl p-2.5" style={{ background: "#F9FAFB" }}>
            <div className="text-[11px] font-bold uppercase" style={{ color: MUTED }}>{k}</div>
            <div className="font-extrabold">{String(v ?? 0)}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border p-3" style={{ borderColor: LINE }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <b className="text-sm">Adzuna (ofertas presenciales en España, México y más)</b>
          <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={st.adzuna ? { background: "#DCFCE7", color: "#166534" } : { background: SOFT, color: RED }}>
            {st.adzuna ? `Conectado · ••••${st.adzuna_last4} · ${st.adzuna_jobs || 0} ofertas · ${st.adzuna_today || 0}/80 llamadas hoy (máx 2.400/mes, gratis)` : "Sin clave"}
          </span>
        </div>
        {st.adzuna_error && <p className="mt-1 text-xs" style={{ color: RED }}>Último error: {String(st.adzuna_error).slice(0, 160)}</p>}
        <form
          className="mt-2 flex flex-col gap-2 sm:flex-row"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!aid.trim() || !akey.trim()) return;
            setBusy(true);
            setMsg("");
            try {
              const r = await call<Record<string, any>>("jb_admin_set_adzuna", { p_app_id: aid.trim(), p_app_key: akey.trim() });
              setAid("");
              setAkey("");
              setMsg(`Conectado ✓ Primera prueba: ${r.jobs} ofertas en Madrid.`);
              load();
            } catch (x) {
              setMsg((x as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <input className="rounded-xl border px-3 py-2 text-sm sm:w-40" style={{ borderColor: LINE }} autoComplete="off" placeholder="Application ID" value={aid} onChange={(e) => setAid(e.target.value)} />
          <input className="flex-1 rounded-xl border px-3 py-2 text-sm" style={{ borderColor: LINE }} type="password" autoComplete="off" placeholder="Application Key" value={akey} onChange={(e) => setAkey(e.target.value)} />
          <button disabled={busy} className="rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-60" style={{ background: RED }}>{busy ? "Probando…" : "Guardar y probar"}</button>
        </form>
        {msg && <p className="mt-2 text-xs font-semibold">{msg}</p>}
        <p className="mt-1 text-xs" style={{ color: MUTED }}>Los dos datos están en developer.adzuna.com → Dashboard → API Access Details. Se guardan cifrados.</p>
      </div>
    </>
  );
}

function EmailCard({ call, onDone }: { call: Call; onDone: (m: string) => void }) {
  const [st, setSt] = useState<Record<string, any> | null>(null);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => call<Record<string, any>>("jb_admin_email_status").then(setSt).catch(() => null), [call]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <div className="rounded-2xl border bg-white p-5" style={{ borderColor: LINE }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-extrabold">✉️ Emails a usuarios (Resend)</h3>
        {st && (
          <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={st.configured ? { background: "#DCFCE7", color: "#166534" } : { background: SOFT, color: RED }}>
            {st.configured ? `Conectado · clave ••••${st.last4}` : "Sin clave"}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>
        Se envían desde hello@jobersity.com: un email de bienvenida con el enlace al panel al terminar el alta, y como máximo uno al día con las ofertas nuevas que la IA puntúa 60 o más. Todos llevan enlace para darse de baja.
      </p>
      {st && (
        <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
          {[["Enviados 24 h", st.sent_24h], ["Enviados total", st.sent_total], ["Bajas", st.opted_out]].map(([k, v]) => (
            <div key={String(k)} className="rounded-xl p-2.5" style={{ background: "#F9FAFB" }}>
              <div className="text-[11px] font-bold uppercase" style={{ color: MUTED }}>{k}</div>
              <div className="font-extrabold">{String(v ?? 0)}</div>
            </div>
          ))}
        </div>
      )}
      {st?.last_error && <p className="mt-2 text-xs" style={{ color: RED }}>Último error ({fmtDate(st.last_error_at)}): {String(st.last_error).slice(0, 180)}</p>}
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!key.trim()) return;
          setBusy(true);
          try {
            await call("jb_admin_set_email_key", { p_key: key.trim() });
            setKey("");
            onDone("Clave de Resend guardada ✓");
            load();
          } catch (x) {
            onDone((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <input className="flex-1 rounded-xl border px-3 py-2.5" style={{ borderColor: LINE }} type="password" autoComplete="off" placeholder={st?.configured ? "Pega una clave nueva para cambiarla (re_…)" : "Pega aquí tu clave de Resend (re_…)"} value={key} onChange={(e) => setKey(e.target.value)} />
        <button disabled={busy} className="rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60" style={{ background: RED }}>{busy ? "Guardando…" : "Guardar"}</button>
      </form>
      <p className="mt-2 text-xs" style={{ color: MUTED }}>Crea la clave en resend.com → API Keys, con permiso «Sending access» y dominio jobersity.com. Se guarda cifrada.</p>
    </div>
  );
}

function LinkedinCard({ call, onDone }: { call: Call; onDone: (m: string) => void }) {
  const [st, setSt] = useState<Record<string, any> | null>(null);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => call<Record<string, any>>("jb_admin_linkedin_status").then(setSt).catch(() => null), [call]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <div className="rounded-2xl border bg-white p-5" style={{ borderColor: LINE }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-extrabold">🔗 Lector de LinkedIn (Apify)</h3>
        {st && (
          <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={st.configured ? { background: "#DCFCE7", color: "#166534" } : { background: SOFT, color: RED }}>
            {st.configured ? `Conectado · clave ••••${st.last4 || ""}` : "Sin clave"}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>
        Lee el perfil público de quien pega su LinkedIn en el alta (0,004 $ por perfil). Solo después de dejar email y teléfono, 1 por usuario, 1 por email al día, 3 por IP al día, sin emails desechables, caché de 30 días por perfil y tope global de {st?.daily_cap ?? 80}/día y {st?.monthly_cap ?? 1200}/mes (máx. ~5 $/mes).
      </p>
      {st && (
        <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
          {[["Hoy", st.today], ["Este mes", st.month], ["Gasto mes", `${Number(st.month_usd || 0).toFixed(2)} $`]].map(([k, v]) => (
            <div key={String(k)} className="rounded-xl p-2.5" style={{ background: "#F9FAFB" }}>
              <div className="text-[11px] font-bold uppercase" style={{ color: MUTED }}>{k}</div>
              <div className="font-extrabold">{String(v ?? 0)}</div>
            </div>
          ))}
        </div>
      )}
      {st?.by_status && Object.keys(st.by_status).length > 0 && (
        <p className="mt-2 text-xs" style={{ color: MUTED }}>Últimos 30 días: {Object.entries(st.by_status).map(([k, v]) => `${k} ${v}`).join(" · ")}</p>
      )}
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!key.trim()) return;
          setBusy(true);
          try {
            await call("jb_admin_set_apify_key", { p_key: key.trim() });
            setKey("");
            onDone("Clave de Apify guardada ✓");
            load();
          } catch (x) {
            onDone((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <input className="flex-1 rounded-xl border px-3 py-2.5" style={{ borderColor: LINE }} type="password" autoComplete="off" placeholder={st?.configured ? "Pega un token nuevo para cambiarlo (apify_api_…)" : "Pega aquí tu token de Apify (apify_api_…)"} value={key} onChange={(e) => setKey(e.target.value)} />
        <button disabled={busy} className="rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60" style={{ background: RED }}>{busy ? "Guardando…" : "Guardar"}</button>
      </form>
      <p className="mt-2 text-xs" style={{ color: MUTED }}>Token en console.apify.com → Settings → API &amp; Integrations. Se guarda cifrado. Pon también un tope de gasto en Apify (Billing → Limits).</p>
    </div>
  );
}

function LeadDrawer({ lead, call, onClose, onChanged }: { lead: Lead; call: Call; onClose: () => void; onChanged: (m: string) => void }) {
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [notes, setNotes] = useState(lead.admin_notes || "");
  const [role, setRole] = useState(lead.target_role || "");
  const [payRef, setPayRef] = useState(lead.payment_ref || "");
  const [busy, setBusy] = useState("");
  const panelUrl = `${window.location.origin}/panel/${lead.id}`;

  const loadMatches = useCallback(() => call<Match[]>("jb_admin_lead_matches", { p_id: lead.id }).then(setMatches).catch(() => setMatches([])), [call, lead.id]);
  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  async function act(label: string, fn: () => Promise<unknown>, msg: string) {
    setBusy(label);
    try {
      await fn();
      onChanged(msg);
    } catch (e) {
      onChanged((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function openCv() {
    const s = await getSession();
    const u = s && lead.cv_path ? await signedCvUrl(lead.cv_path, s.access_token) : null;
    if (u) window.open(u, "_blank", "noopener");
    else onChanged("No se pudo abrir el CV");
  }

  const wa = lead.whatsapp ? `https://wa.me/${String(lead.whatsapp).replace(/\D/g, "")}` : null;
  const row = (k: string, v: React.ReactNode) => (
    <div className="flex justify-between gap-4 border-b py-2 text-sm" style={{ borderColor: LINE }}>
      <span style={{ color: MUTED }}>{k}</span>
      <span className="text-right font-medium">{v || "—"}</span>
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30" onClick={onClose}>
      <aside className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">{lead.email || "Sin email"}</h2>
            <p className="text-sm" style={{ color: MUTED }}>Alta {fmtDate(lead.created_at)} · {planBadge(lead)}</p>
          </div>
          <button onClick={onClose} className="text-2xl leading-none" style={{ color: MUTED }}>×</button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {lead.email && <a className="rounded-xl border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }} href={`mailto:${lead.email}`}>✉️ Email</a>}
          {wa && <a className="rounded-xl px-3 py-2 text-sm font-bold text-white" style={{ background: "#1FAF55" }} href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
          {lead.linkedin_url && <a className="rounded-xl px-3 py-2 text-sm font-bold text-white" style={{ background: "#0A66C2" }} href={lead.linkedin_url} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
          {lead.cv_path && <button onClick={openCv} className="rounded-xl px-3 py-2 text-sm font-bold text-white" style={{ background: INK }}>📄 Ver CV</button>}
          <button onClick={() => { navigator.clipboard?.writeText(panelUrl); onChanged("Enlace del panel copiado"); }} className="rounded-xl border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>🔗 Panel del usuario</button>
        </div>

        <div className="mt-5">
          {row("Puesto", lead.target_role)}
          {row("Nivel", lead.seniority)}
          {row("Dónde", lead.work_mode === "remote" ? "Remoto" : [lead.work_mode === "both" ? "Remoto o" : "", lead.cities].filter(Boolean).join(" "))}
          {row("WhatsApp", lead.whatsapp)}
          {row("País / idioma web", [lead.country, lead.lang].filter(Boolean).join(" · "))}
          {row("Idiomas de trabajo", (lead.eff_langs || []).join(", ").toUpperCase())}
          {row("Le interesan / descarta", lead.likes || lead.dislikes ? `♥ ${lead.likes || 0} · ✕ ${lead.dislikes || 0}` : null)}
          {row("Emails", lead.email_opt_out ? "Se ha dado de baja" : `${lead.emails_sent || 0} enviados`)}
          {row("CV", lead.cv_filename)}
          {row("Último paso", STEP_ES[lead.last_step] || lead.last_step)}
          {row("Clic en Pro", lead.pro_clicked_at ? fmtDate(lead.pro_clicked_at) : null)}
          {row("Origen", lead.utm && Object.keys(lead.utm).length ? Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(" ") : lead.referrer)}
          {row("Panel visto", lead.panel_seen_at ? fmtDate(lead.panel_seen_at) : null)}
        </div>

        <div className="mt-5 rounded-2xl p-4" style={{ background: SOFT }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-extrabold">🤖 Perfil leído por la IA</h3>
            <button
              disabled={!!busy}
              onClick={() => act("ai", async () => { await call("jb_admin_ai_rerank", { p_id: lead.id }); setTimeout(loadMatches, 75000); }, "Re-puntuando con IA: en ~1 minuto se actualizan las ofertas")}
              className="rounded-xl px-3 py-1.5 text-xs font-bold text-white"
              style={{ background: INK }}
            >
              {busy === "ai" ? "…" : "Re-puntuar ofertas con IA"}
            </button>
          </div>
          {lead.profile ? (
            <div className="mt-2 space-y-2 text-sm">
              {lead.profile.headline && <p className="font-bold">{lead.profile.headline}</p>}
              {lead.profile.summary && <p style={{ color: MUTED }}>{lead.profile.summary}</p>}
              <p><span style={{ color: MUTED }}>Nivel:</span> <b>{lead.profile.seniority || "—"}</b> · <span style={{ color: MUTED }}>Experiencia:</span> <b>{lead.profile.years_experience ?? "—"} años</b> · <span style={{ color: MUTED }}>Ubicación:</span> <b>{lead.profile.location || "—"}</b></p>
              {!!lead.profile.roles?.length && (
                <div className="flex flex-wrap gap-1.5">{lead.profile.roles.map((r: string) => <Badge key={r} bg="#fff" fg={RED}>{r}</Badge>)}</div>
              )}
              {!!lead.profile.skills?.length && (
                <div className="flex flex-wrap gap-1.5">{lead.profile.skills.map((r: string) => <Badge key={r} bg="#fff" fg={INK}>{r}</Badge>)}</div>
              )}
              {!!lead.profile.languages?.length && <p className="text-xs" style={{ color: MUTED }}>Idiomas: {lead.profile.languages.join(", ")}</p>}
            </div>
          ) : (
            <p className="mt-2 text-sm" style={{ color: MUTED }}>
              {lead.cv_path ? "La IA aún no ha leído este CV (lee PDF; tarda ~1 min tras subirlo)." : "Sin CV: la IA puntúa las ofertas con el puesto que escribió."}
            </p>
          )}
        </div>

        <div className="mt-5 grid gap-3">
          <label className="text-xs font-bold uppercase" style={{ color: MUTED }}>Puesto que busca (ajústalo y vuelve a buscar)</label>
          <div className="flex gap-2">
            <input className="flex-1 rounded-xl border px-3 py-2" style={{ borderColor: LINE }} value={role} onChange={(e) => setRole(e.target.value)} />
            <button disabled={!!busy} onClick={() => act("role", async () => { await call("jb_admin_update_lead", { p_id: lead.id, p: { target_role: role } }); await call("jb_admin_rematch", { p_id: lead.id }); await loadMatches(); }, "Puesto guardado y búsqueda lanzada")} className="rounded-xl px-3 py-2 text-sm font-bold text-white" style={{ background: RED }}>
              {busy === "role" ? "…" : "Buscar"}
            </button>
          </div>

          <label className="mt-2 text-xs font-bold uppercase" style={{ color: MUTED }}>Pago Pro</label>
          <div className="flex flex-wrap gap-2">
            <input className="flex-1 rounded-xl border px-3 py-2" style={{ borderColor: LINE }} placeholder="Referencia del pago (Wise/Stripe)" value={payRef} onChange={(e) => setPayRef(e.target.value)} />
            {lead.paid_at ? (
              <button onClick={() => act("pay", () => call("jb_admin_update_lead", { p_id: lead.id, p: { paid: false } }), "Marcado como no pagado")} className="rounded-xl border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>Quitar pago</button>
            ) : (
              <button onClick={() => act("pay", () => call("jb_admin_update_lead", { p_id: lead.id, p: { paid: true, plan: "pro", payment_ref: payRef } }), "Marcado como Pro pagado")} className="rounded-xl px-3 py-2 text-sm font-bold text-white" style={{ background: "#16A34A" }}>Marcar pagado</button>
            )}
          </div>

          <label className="mt-2 text-xs font-bold uppercase" style={{ color: MUTED }}>Notas internas</label>
          <textarea className="min-h-[80px] rounded-xl border px-3 py-2" style={{ borderColor: LINE }} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button onClick={() => act("notes", () => call("jb_admin_update_lead", { p_id: lead.id, p: { admin_notes: notes } }), "Notas guardadas")} className="justify-self-start rounded-xl border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE }}>Guardar notas</button>
        </div>

        <div className="mt-6">
          <h3 className="font-extrabold">Ofertas para este usuario {matches ? `(${matches.length})` : ""}</h3>
          <div className="mt-3 space-y-2">
            {matches === null && <p className="text-sm" style={{ color: MUTED }}>Cargando…</p>}
            {matches && !matches.length && <p className="text-sm" style={{ color: MUTED }}>Aún no hay ofertas. Ajusta el puesto y pulsa Buscar.</p>}
            {matches?.map((m) => (
              <div key={m.id} className="rounded-xl border p-3" style={{ borderColor: LINE }}>
                <div className="flex items-start justify-between gap-3">
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">{m.title}</a>
                  <span className="whitespace-nowrap text-xs font-bold" style={{ color: RED }}>{m.feedback === "like" ? "♥ " : m.feedback === "dislike" ? "✕ " : ""}{m.score}{m.ai ? " · IA" : ""}</span>
                </div>
                <div className="mt-0.5 text-xs" style={{ color: MUTED }}>{[m.company, m.location, m.remote ? "Remoto" : "", m.job_lang ? m.job_lang.toUpperCase() : "", m.source].filter(Boolean).join(" · ")}</div>
                {m.reason && <div className="mt-1 text-xs font-medium">{m.reason}</div>}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(STATUS).map(([k, s]) => (
                    <button
                      key={k}
                      onClick={async () => {
                        await call("jb_admin_set_match", { p_match: m.id, p_status: k });
                        setMatches((prev) => prev?.map((x) => (x.id === m.id ? { ...x, status: k } : x)) || null);
                      }}
                      className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                      style={m.status === k ? { background: s.fg, color: "#fff" } : { background: s.bg, color: s.fg }}
                    >
                      {s.es}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            if (window.confirm("¿Borrar este usuario y sus datos? No se puede deshacer.")) act("del", () => call("jb_admin_delete_lead", { p_id: lead.id }), "Usuario borrado").then(onClose);
          }}
          className="mt-8 text-sm font-semibold underline"
          style={{ color: RED }}
        >
          Borrar usuario (RGPD)
        </button>
      </aside>
    </div>
  );
}
