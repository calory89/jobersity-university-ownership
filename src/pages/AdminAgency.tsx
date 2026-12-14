// Equinox Investment Group · Agencia de recruiting para empresas de EE. UU.
// Señales de contratación → empresa → puntuación → persona que decide → mensajes → CRM.
import { useCallback, useEffect, useMemo, useState } from "react";


// Language: Lisa works in English, Carlos in Spanish. Strings are written in Spanish and looked up in EN.
type Lang = "en" | "es";
let LANG: Lang = "en";
function t(es: string, v?: Record<string, string | number>) {
  let out = LANG === "en" ? (EN[es] ?? es) : es;
  if (v) for (const [k, x] of Object.entries(v)) out = out.split(`{${k}}`).join(String(x));
  return out;
}
const EN: Record<string, string> = {
  "Busca recruiter temporal": "Hiring a contract recruiter",
  "Muchas ofertas urgentes": "Many urgent openings",
  "Empresa grande con equipo TA": "Large company with a TA team",
  "Crecimiento rápido": "Fast growth",
  "Pyme": "Small business",
  "Nuevo": "New",
  "Listo para invitar": "Ready to invite",
  "Invitado": "Invited",
  "Conectado": "Connected",
  "Mensaje 2 enviado": "Message 2 sent",
  "Mensaje 3 enviado": "Message 3 sent",
  "Mensaje 4 enviado": "Message 4 sent",
  "Cierre enviado": "Closing message sent",
  "Respondió": "Replied",
  "Llamada": "Call",
  "Propuesta": "Proposal",
  "Cliente": "Client",
  "Perdido": "Lost",
  "Más adelante": "Later",
  "No contactar": "Do not contact",
  "Invitación enviada": "Invitation sent",
  "Aceptó la invitación": "Accepted the invitation",
  "Llamada agendada": "Call booked",
  "Propuesta enviada": "Proposal sent",
  "Es cliente": "Became a client",
  "Copiar": "Copy",
  "Copiado": "Copied",
  "Equinox Investment Group · Recruiting para empresas de EE. UU.": "Equinox Investment Group · Recruiting for U.S. companies",
  "Empresas con señales de que necesitan más capacidad de recruiting. Lisa revisa y envía; nada sale solo. Hola, {n}.": "Companies with signs that they need more recruiting capacity. You review and send; nothing goes out on its own. Hi, {n}.",
  "+ Añadir empresa": "+ Add company",
  "↻ Buscar señales": "↻ Find signals",
  "Señales actualizadas: {a} nuevas, {b} al día": "Signals updated: {a} new, {b} up to date",
  "Empresas con señal": "Companies with a signal",
  "Puntuación 70+": "Score 70+",
  "Buscan recruiter temporal": "Hiring a contract recruiter",
  "Decisor encontrado": "Decision-maker found",
  "Invitaciones hoy": "Invitations today",
  "Conectados": "Connected",
  "Respuestas": "Replies",
  "Llamadas · Clientes": "Calls · Clients",
  "Hoy ({n})": "Today ({n})",
  "Prospectos ({n})": "Prospects ({n})",
  "Aplicar como contractor ({n})": "Apply as a contractor ({n})",
  "Perfil de LinkedIn": "LinkedIn profile",
  "Cómo funciona": "How it works",
  "Seguimientos que tocan hoy ({n})": "Follow-ups due today ({n})",
  "Primero esto: gente que ya conoce a Lisa.": "Do these first: people who already know you.",
  "Nada pendiente hoy.": "Nothing due today.",
  "Invitar hoy ({a} de {b} que quedan)": "Invite today ({a} of {b} left)",
  "Máximo {n} invitaciones al día, a mano y personalizadas, para cuidar la cuenta de LinkedIn.": "Up to {n} invitations a day, by hand and personalised, to keep your LinkedIn account safe.",
  "Cupo de hoy completo. Mañana más.": "Today's quota is done. More tomorrow.",
  "No hay prospectos listos ahora mismo.": "No prospects ready right now.",
  "Buscar empresa, decisor, sector…": "Search company, decision-maker, industry…",
  "Todos los tipos": "All types",
  "Activos": "Active",
  "Sin contactar": "Not contacted",
  "En conversación": "In conversation",
  "Todos": "All",
  "Cualquier puntuación": "Any score",
  "{n} empresas · ordenadas por puntuación": "{n} companies · sorted by score",
  "Estas empresas anuncian un puesto de recruiter por contrato, temporal o a tiempo parcial. Sirven dos veces: Lisa puede aplicar como contractor (búsqueda de empleo) y, a la vez, ofrecer Equinox a la persona que decide (agencia).": "These companies are advertising a contract, temp or part-time recruiter role. They count twice: you can apply as a contractor and, at the same time, offer Equinox to the person who decides.",
  "Nota para la candidatura": "Note for the application",
  "Ofrecer Equinox →": "Offer Equinox →",
  "Ahora mismo no hay ofertas de recruiter temporal en EE. UU.": "No U.S. contract recruiter openings right now.",
  "{n} ofertas": "{n} openings",
  "buscando decisor…": "looking for the decision-maker…",
  "decisor por buscar a mano": "decision-maker to find by hand",
  " · seguimiento {d}": " · follow-up {d}",
  "Hecho: {s}": "Done: {s}",
  "1 · Nota de invitación": "1 · Invitation note",
  "2 · Tras aceptar": "2 · After they accept",
  "3 · Valor (unos 4 días después)": "3 · Value (about 4 days later)",
  "4 · Su señal concreta (5 días después)": "4 · Their specific signal (5 days later)",
  "5 · Cierre amable (7 días después)": "5 · Friendly close (7 days later)",
  "{n} empleados": "{n} employees",
  "Siguiente paso": "Next step",
  "1. Copiar mensaje": "1. Copy message",
  "Abrir perfil de {n}": "Open {n}'s profile",
  "la persona": "the person",
  "Buscar decisor en LinkedIn": "Find the decision-maker on LinkedIn",
  "3. Marcar: {l}": "3. Mark: {l}",
  "Por qué está aquí": "Why it's here",
  "{a} ofertas en EE. UU. en {b} áreas": "{a} U.S. openings in {b} departments",
  " · el texto de alguna oferta habla de urgencia o crecimiento": " · some postings mention urgency or growth",
  "RECRUITER TEMPORAL": "CONTRACT RECRUITER",
  "URGENTE": "URGENT",
  "OFERTA": "OPENING",
  "Que anuncien un recruiter no significa que quieran una agencia: puede ser para contratar en plantilla. Por eso los mensajes ofrecen, no dan nada por hecho.": "Advertising a recruiter role doesn't mean they want outside help: it may be an in-house hire. That's why the messages offer, they don't assume.",
  "Persona que decide": "Decision-maker",
  "Búsqueda hecha": "Search done",
  "Buscando…": "Searching…",
  "Buscar con IA": "Find with AI",
  "Encontrado en la web pública. Compruébalo en LinkedIn antes de escribir.": "Found on the public web. Check it on LinkedIn before you write.",
  "La IA no lo encontró con seguridad: búscalo en LinkedIn y apúntalo aquí.": "The AI couldn't confirm anyone: find them on LinkedIn and save them here.",
  "Pendiente.": "Pending.",
  "fuente": "source",
  "Nombre": "Name",
  "Cargo": "Title",
  "URL de LinkedIn": "LinkedIn URL",
  "Email de empresa (solo si está verificado)": "Work email (only if verified)",
  "Guardado": "Saved",
  "Guardar decisor": "Save decision-maker",
  "Mensajes": "Messages",
  "Mensajes nuevos listos": "New messages ready",
  "Escribiendo…": "Writing…",
  "Reescribir": "Rewrite",
  "Escribir con IA": "Write with AI",
  "Enfoque: {a}": "Angle: {a}",
  "Email (solo a un email de empresa verificado)": "Email (only to a verified work email)",
  "Sin mensajes todavía. Pulsa «Escribir con IA».": "No messages yet. Click \"Write with AI\".",
  "Notas y seguimiento": "Notes and follow-up",
  "Qué dijo, qué necesita, próximos pasos…": "What they said, what they need, next steps…",
  "Próximo seguimiento": "Next follow-up",
  "Valor $": "Value $",
  "Guardar": "Save",
  "Historial": "History",
  "Sin movimientos todavía.": "No activity yet.",
  "Empresa añadida": "Company added",
  "Añadir empresa": "Add company",
  "Por ejemplo, una que viste en LinkedIn buscando un contract recruiter.": "For example, one you saw on LinkedIn looking for a contract recruiter.",
  "Empresa": "Company",
  "URL de la oferta o de la noticia (opcional)": "Job posting or news URL (optional)",
  "Qué señal viste (opcional)": "What signal you saw (optional)",
  "Añadir": "Add",
  "Todo sale de lo que ya pone el LinkedIn de Lisa (Robert Half, Kraft Heinz, contract recruiting desde 2023). No nombra clientes ni pone cifras que no estén en su perfil.": "Everything comes from what your LinkedIn already says (Robert Half, Kraft Heinz, contract recruiting since 2023). It names no clients and adds no numbers that aren't on your profile.",
  "{n} caracteres": "{n} characters",
  "Titular (elige uno; máx. 220 caracteres)": "Headline (pick one; max 220 characters)",
  "Acerca de (About)": "About",
  "Experiencia nueva (puesto actual)": "New experience (current role)",
  "Servicios (Services) — marca estos": "Services: select these",
  "Destacado (Featured)": "Featured",
  "Página de empresa (descripción, máx. 2.000 caracteres)": "Company page (description, max 2,000 characters)",
  "Ubicación": "Location",
  "Cargo: Talent Acquisition Partner · Empresa: Equinox Investment Group · Tipo: Self-employed · Ubicación: Remote · Desde: dic 2026": "Title: Talent Acquisition Partner · Company: Equinox Investment Group · Type: Self-employed · Location: Remote · Since: Dec 2026",
  "Publica un post corto «I'm now taking on fractional recruiting clients in the U.S.» explicando los 4 formatos y fíjalo en Destacado.": "Publish a short post \"I'm now taking on fractional recruiting clients in the U.S.\" explaining the 4 formats and pin it to Featured.",
  "Añade un enlace a la página de empresa de Equinox Investment Group cuando exista.": "Add a link to the Equinox Investment Group company page once it exists.",
  "LinkedIn obliga a elegir ciudad o área: deja la que sea verdad (ahora pone Greater Chicago Area). Si ya no vives allí, pon tu ubicación real y deja «Remote · serving U.S. employers» en el titular y en el About. No pongas una ciudad donde no estás.": "LinkedIn makes you choose a city or area: keep the true one (it now says Greater Chicago Area). If you no longer live there, set your real location and keep \"Remote · serving U.S. employers\" in the headline and About. Don't list a city where you aren't."
};

const RED = "#E8192C";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#ECECEC";
const SOFT = "#FFF4F4";
const LI = "#0A66C2";
const DAILY_INVITES = 20;

type Call = <T>(fn: string, args?: Record<string, unknown>) => Promise<T>;
type Sig = { type: string; title: string; url?: string; date?: string; source?: string; location?: string };
type Msgs = { connect?: string; m2?: string; m3?: string; m4?: string; m5?: string; email_subject?: string; email_body?: string; apply_note?: string; angle?: string };
type P = {
  id: number; company: string; website?: string; industry?: string; size?: string; hq?: string; signals: Sig[]; top_signal?: string;
  open_roles: number; recruiter_roles: number; contract_recruiter_roles: number; depts: number; urgent: boolean; newest_signal?: string;
  segment?: string; score: number; score_parts?: Record<string, number>;
  dm_name?: string; dm_title?: string; dm_linkedin?: string; dm_email?: string; dm_email_verified?: boolean; dm_source?: string; dm_status: string;
  msgs?: Msgs | null; status: string; track: string; invited_at?: string; connected_at?: string; last_touch_at?: string; next_followup?: string;
  replied_at?: string; meeting_at?: string; value_usd?: number; notes?: string; manual?: boolean; updated_by?: string;
};
type K = Record<string, number | string | null>;

const SEG: Record<string, string> = {
  contract_recruiter: "Busca recruiter temporal",
  urgent_multi: "Muchas ofertas urgentes",
  large_ta: "Empresa grande con equipo TA",
  high_growth: "Crecimiento rápido",
  smb: "Pyme",
};
const ST: Record<string, { es: string; bg: string; fg: string }> = {
  new: { es: "Nuevo", bg: "#F3F4F6", fg: "#374151" },
  ready: { es: "Listo para invitar", bg: "#E0EDFF", fg: LI },
  invited: { es: "Invitado", bg: "#EEF2FF", fg: "#3730A3" },
  connected: { es: "Conectado", bg: "#E0F2FE", fg: "#075985" },
  msg2: { es: "Mensaje 2 enviado", bg: "#F5F3FF", fg: "#5B21B6" },
  msg3: { es: "Mensaje 3 enviado", bg: "#F5F3FF", fg: "#5B21B6" },
  msg4: { es: "Mensaje 4 enviado", bg: "#F5F3FF", fg: "#5B21B6" },
  msg5: { es: "Cierre enviado", bg: "#F5F3FF", fg: "#5B21B6" },
  replied: { es: "Respondió", bg: "#DCFCE7", fg: "#166534" },
  meeting: { es: "Llamada", bg: "#DCFCE7", fg: "#166534" },
  proposal: { es: "Propuesta", bg: "#FEF9C3", fg: "#854D0E" },
  won: { es: "Cliente", bg: "#166534", fg: "#fff" },
  lost: { es: "Perdido", bg: "#FEE2E2", fg: "#991B1B" },
  nurture: { es: "Más adelante", bg: "#F3F4F6", fg: "#6B7280" },
  dnc: { es: "No contactar", bg: "#111827", fg: "#fff" },
};
// Qué toca después de cada estado (el botón grande del detalle)
const NEXT: Record<string, { to: string; label: string; msg?: keyof Msgs }> = {
  new: { to: "invited", label: "Invitación enviada", msg: "connect" },
  ready: { to: "invited", label: "Invitación enviada", msg: "connect" },
  invited: { to: "connected", label: "Aceptó la invitación" },
  connected: { to: "msg2", label: "Mensaje 2 enviado", msg: "m2" },
  msg2: { to: "msg3", label: "Mensaje 3 enviado", msg: "m3" },
  msg3: { to: "msg4", label: "Mensaje 4 enviado", msg: "m4" },
  msg4: { to: "msg5", label: "Cierre enviado", msg: "m5" },
  replied: { to: "meeting", label: "Llamada agendada" },
  meeting: { to: "proposal", label: "Propuesta enviada" },
  proposal: { to: "won", label: "Es cliente" },
};

function Badge({ children, bg, fg }: { children: React.ReactNode; bg: string; fg: string }) {
  return <span className="inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: bg, color: fg }}>{children}</span>;
}
function Score({ v }: { v: number }) {
  const c = v >= 75 ? "#166534" : v >= 55 ? "#854D0E" : "#6B7280";
  const b = v >= 75 ? "#DCFCE7" : v >= 55 ? "#FEF9C3" : "#F3F4F6";
  return <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold" style={{ background: b, color: c }}>{v}</span>;
}
function d(s?: string | null) {
  if (!s) return "—";
  return new Date(s).toLocaleDateString(LANG === "en" ? "en-US" : "es-ES", { day: "2-digit", month: "short" });
}
function liSearch(p: P) {
  const q = `${p.company} (talent acquisition OR recruiting OR "people" OR HR)`;
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}`;
}
function today() {
  return new Date().toISOString().slice(0, 10);
}

function Copy({ text, label, onDone }: { text: string; label?: string; onDone: (m: string) => void }) {
  return (
    <button type="button" onClick={() => { navigator.clipboard.writeText(text).then(() => onDone(t("Copiado"))); }} className="rounded-lg border px-2.5 py-1 text-xs font-bold" style={{ borderColor: LINE, background: "#fff" }}>
      {label ?? t("Copiar")}
    </button>
  );
}

export default function Agency({ call, onDone, who }: { call: Call; onDone: (m: string) => void; who: string }) {
  const [lang, setLang] = useState<Lang>(() => {
    try { const v = localStorage.getItem("ag_lang"); if (v === "en" || v === "es") return v; } catch { /* storage can be unavailable */ }
    return /carlos/i.test(who) ? "es" : "en";
  });
  LANG = lang;
  const switchLang = (l: Lang) => { setLang(l); try { localStorage.setItem("ag_lang", l); } catch { /* ignore */ } window.dispatchEvent(new Event("ag_lang")); };
  useEffect(() => { try { if (!localStorage.getItem("ag_lang")) { localStorage.setItem("ag_lang", lang); window.dispatchEvent(new Event("ag_lang")); } } catch { /* ignore */ } }, [lang]);
  const [view, setView] = useState<"hoy" | "lista" | "aplicar" | "perfil" | "como">("hoy");
  const [rows, setRows] = useState<P[]>([]);
  const [k, setK] = useState<K | null>(null);
  const [open, setOpen] = useState<P | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState("todos");
  const [st, setSt] = useState("activos");
  const [min, setMin] = useState(0);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [l, kk] = await Promise.all([call<P[]>("ag_admin_list"), call<K>("ag_admin_kpis")]);
      setRows(l || []);
      setK(kk);
    } catch (e) {
      onDone((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [call, onDone]);

  useEffect(() => { load(); }, [load]);

  const replace = (p: P) => {
    setRows((r) => r.map((x) => (x.id === p.id ? { ...x, ...p, signals: x.signals } : x)));
    setOpen((o) => (o && o.id === p.id ? { ...o, ...p, signals: o.signals } : o));
  };

  const active = (p: P) => !["won", "lost", "dnc", "nurture"].includes(p.status);
  const due = useMemo(() => rows.filter((p) => active(p) && p.next_followup && p.next_followup <= today()).sort((a, b) => (a.next_followup || "").localeCompare(b.next_followup || "")), [rows]);
  const invitedToday = Number(k?.invitados_hoy || 0);
  const toInvite = useMemo(() => rows.filter((p) => ["new", "ready"].includes(p.status) && p.msgs && p.score >= 50).sort((a, b) => Number(!!b.dm_linkedin) - Number(!!a.dm_linkedin) || b.score - a.score).slice(0, Math.max(0, DAILY_INVITES - invitedToday)), [rows, invitedToday]);
  const contract = useMemo(() => rows.filter((p) => p.contract_recruiter_roles > 0), [rows]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((p) => {
      if (seg !== "todos" && p.segment !== seg) return false;
      if (st === "activos" && !active(p)) return false;
      if (st === "conversacion" && !["replied", "meeting", "proposal", "won"].includes(p.status)) return false;
      if (st === "sin" && p.status !== "new" && p.status !== "ready") return false;
      if (p.score < min) return false;
      if (!s) return true;
      return [p.company, p.industry, p.hq, p.dm_name, p.dm_title, p.top_signal, p.notes].some((v) => String(v || "").toLowerCase().includes(s));
    });
  }, [rows, q, seg, st, min]);

  function exportCsv() {
    const cols: (keyof P | string)[] = ["company", "website", "industry", "size", "hq", "segment", "top_signal", "open_roles", "score", "dm_name", "dm_title", "dm_linkedin", "dm_email", "status", "invited_at", "connected_at", "next_followup", "replied_at", "meeting_at", "value_usd", "notes"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...list.map((p) => cols.map((c) => esc((p as Record<string, unknown>)[c as string])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `equinox-prospectos-${today()}.csv`;
    a.click();
  }

  const tile = (n: React.ReactNode, l: string, hi = false) => (
    <div className="rounded-2xl border bg-white p-4" style={{ borderColor: hi ? RED : LINE }}>
      <div className="text-2xl font-extrabold">{n}</div>
      <div className="text-xs" style={{ color: MUTED }}>{l}</div>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-xl font-extrabold">{t("Equinox Investment Group · Recruiting para empresas de EE. UU.")}</h2>
          <p className="text-sm" style={{ color: MUTED }}>
            {t("Empresas con señales de que necesitan más capacidad de recruiting. Lisa revisa y envía; nada sale solo. Hola, {n}.", { n: who.split("@")[0] })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-xl border p-0.5" style={{ borderColor: LINE, background: "#fff" }} role="group" aria-label="Language">
            {(["en", "es"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => switchLang(l)} className="rounded-lg px-2.5 py-1.5 text-xs font-bold uppercase" style={lang === l ? { background: INK, color: "#fff" } : { color: MUTED }}>{l}</button>
            ))}
          </div>
          <button onClick={() => setAdding(true)} className="rounded-xl border px-3 py-2 text-sm font-bold" style={{ borderColor: LINE, background: "#fff" }}>{t("+ Añadir empresa")}</button>
          <button onClick={async () => { try { const r = await call<Record<string, number>>("ag_admin_refresh"); onDone(t("Señales actualizadas: {a} nuevas, {b} al día", { a: r.nuevos, b: r.actualizados })); load(); } catch (e) { onDone((e as Error).message); } }} className="rounded-xl px-3 py-2 text-sm font-bold text-white" style={{ background: INK }}>
            {loading ? "…" : t("↻ Buscar señales")}
          </button>
        </div>
      </div>

      {k && (
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8">
          {tile(k.total, t("Empresas con señal"))}
          {tile(k.fuertes, t("Puntuación 70+"))}
          {tile(k.contract, t("Buscan recruiter temporal"))}
          {tile(k.decisores, t("Decisor encontrado"))}
          {tile(`${k.invitados_hoy}/${DAILY_INVITES}`, t("Invitaciones hoy"), true)}
          {tile(k.conectados, t("Conectados"))}
          {tile(k.respuestas, t("Respuestas"))}
          {tile(`${k.reuniones} · ${k.clientes}`, t("Llamadas · Clientes"))}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-1 rounded-xl p-1" style={{ background: "#F3F4F6", width: "fit-content" }}>
        {([
          ["hoy", t("Hoy ({n})", { n: toInvite.length + due.length })],
          ["lista", t("Prospectos ({n})", { n: rows.length })],
          ["aplicar", t("Aplicar como contractor ({n})", { n: contract.length })],
          ["perfil", t("Perfil de LinkedIn")],
          ["como", t("Cómo funciona")],
        ] as const).map(([v, l]) => (
          <button key={v} onClick={() => setView(v)} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={view === v ? { background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,.08)" } : { color: MUTED }}>{l}</button>
        ))}
      </div>

      {view === "hoy" && (
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <section>
            <h3 className="font-extrabold">{t("Seguimientos que tocan hoy ({n})", { n: due.length })}</h3>
            <p className="text-xs" style={{ color: MUTED }}>{t("Primero esto: gente que ya conoce a Lisa.")}</p>
            <div className="mt-2 space-y-2">
              {due.map((p) => <Row key={p.id} p={p} onOpen={setOpen} />)}
              {!due.length && <Empty>{t("Nada pendiente hoy.")}</Empty>}
            </div>
          </section>
          <section>
            <h3 className="font-extrabold">{t("Invitar hoy ({a} de {b} que quedan)", { a: toInvite.length, b: DAILY_INVITES - invitedToday })}</h3>
            <p className="text-xs" style={{ color: MUTED }}>{t("Máximo {n} invitaciones al día, a mano y personalizadas, para cuidar la cuenta de LinkedIn.", { n: DAILY_INVITES })}</p>
            <div className="mt-2 space-y-2">
              {toInvite.map((p) => <Row key={p.id} p={p} onOpen={setOpen} />)}
              {!toInvite.length && <Empty>{invitedToday >= DAILY_INVITES ? t("Cupo de hoy completo. Mañana más.") : t("No hay prospectos listos ahora mismo.")}</Empty>}
            </div>
          </section>
        </div>
      )}

      {view === "lista" && (
        <div className="mt-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <input className="w-full rounded-xl border bg-white px-4 py-2.5 md:max-w-xs" style={{ borderColor: LINE }} placeholder={t("Buscar empresa, decisor, sector…")} value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="rounded-xl border bg-white px-3 py-2.5 text-sm" style={{ borderColor: LINE }} value={seg} onChange={(e) => setSeg(e.target.value)}>
              <option value="todos">{t("Todos los tipos")}</option>
              {Object.entries(SEG).map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}
            </select>
            <select className="rounded-xl border bg-white px-3 py-2.5 text-sm" style={{ borderColor: LINE }} value={st} onChange={(e) => setSt(e.target.value)}>
              <option value="activos">{t("Activos")}</option>
              <option value="sin">{t("Sin contactar")}</option>
              <option value="conversacion">{t("En conversación")}</option>
              <option value="todos">{t("Todos")}</option>
            </select>
            <select className="rounded-xl border bg-white px-3 py-2.5 text-sm" style={{ borderColor: LINE }} value={min} onChange={(e) => setMin(Number(e.target.value))}>
              <option value={0}>{t("Cualquier puntuación")}</option>
              <option value={55}>55+</option>
              <option value={70}>70+</option>
              <option value={85}>85+</option>
            </select>
            <button onClick={exportCsv} className="rounded-xl px-3 py-2.5 text-sm font-bold text-white md:ml-auto" style={{ background: RED }}>CSV</button>
          </div>
          <p className="mt-2 text-xs" style={{ color: MUTED }}>{t("{n} empresas · ordenadas por puntuación", { n: list.length })}</p>
          <div className="mt-2 space-y-2">{list.map((p) => <Row key={p.id} p={p} onOpen={setOpen} />)}</div>
        </div>
      )}

      {view === "aplicar" && (
        <div className="mt-4">
          <p className="max-w-3xl text-sm" style={{ color: MUTED }}>
            {t("Estas empresas anuncian un puesto de recruiter por contrato, temporal o a tiempo parcial. Sirven dos veces: Lisa puede aplicar como contractor (búsqueda de empleo) y, a la vez, ofrecer Equinox a la persona que decide (agencia).")}
          </p>
          <div className="mt-3 space-y-3">
            {contract.map((p) => (
              <div key={p.id} className="rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
                <div className="flex items-start gap-3">
                  <Score v={p.score} />
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold">{p.company}</div>
                    {p.signals.filter((s) => s.type === "contract_recruiter").map((s, i) => (
                      <a key={i} href={s.url} target="_blank" rel="noreferrer" className="block truncate text-sm underline" style={{ color: LI }}>{s.title} · {d(s.date)} ↗</a>
                    ))}
                    {p.msgs?.apply_note && (
                      <div className="mt-2 rounded-xl p-3 text-sm" style={{ background: "#F9FAFB" }}>
                        <div className="mb-1 flex items-center justify-between text-xs font-bold" style={{ color: MUTED }}>{t("Nota para la candidatura")} <Copy text={p.msgs.apply_note} onDone={onDone} /></div>
                        {p.msgs.apply_note}
                      </div>
                    )}
                  </div>
                  <button onClick={() => setOpen(p)} className="rounded-xl border px-3 py-1.5 text-xs font-bold" style={{ borderColor: LINE }}>{t("Ofrecer Equinox →")}</button>
                </div>
              </div>
            ))}
            {!contract.length && <Empty>{t("Ahora mismo no hay ofertas de recruiter temporal en EE. UU.")}</Empty>}
          </div>
        </div>
      )}

      {view === "perfil" && <Profile onDone={onDone} />}
      {view === "como" && <How />}

      {open && <Detail p={open} call={call} onDone={onDone} onClose={() => setOpen(null)} onSave={replace} />}
      {adding && <Add call={call} onDone={onDone} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load(); }} />}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border bg-white p-6 text-center text-sm" style={{ borderColor: LINE, color: MUTED }}>{children}</div>;
}

function Row({ p, onOpen }: { p: P; onOpen: (p: P) => void }) {
  const s = ST[p.status] || ST.new;
  return (
    <button onClick={() => onOpen(p)} className="flex w-full items-center gap-3 rounded-2xl border bg-white p-3 text-left hover:bg-[#FFF8F8]" style={{ borderColor: LINE }}>
      <Score v={p.score} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-extrabold">{p.company}</span>
          <Badge bg={s.bg} fg={s.fg}>{t(s.es)}</Badge>
          {p.segment && <Badge bg={p.segment === "contract_recruiter" ? SOFT : "#F3F4F6"} fg={p.segment === "contract_recruiter" ? RED : "#374151"}>{t(SEG[p.segment])}</Badge>}
        </div>
        <div className="truncate text-xs" style={{ color: MUTED }}>
          {p.top_signal} · {t("{n} ofertas", { n: p.open_roles })} · {p.dm_name ? `${p.dm_name}${p.dm_title ? `, ${p.dm_title}` : ""}` : p.dm_status === "pending" ? t("buscando decisor…") : t("decisor por buscar a mano")}
          {p.next_followup ? t(" · seguimiento {d}", { d: d(p.next_followup) }) : ""}
        </div>
      </div>
      <span className="text-lg" style={{ color: MUTED }}>›</span>
    </button>
  );
}

function Detail({ p, call, onDone, onClose, onSave }: { p: P; call: Call; onDone: (m: string) => void; onClose: () => void; onSave: (p: P) => void }) {
  const [busy, setBusy] = useState("");
  const [notes, setNotes] = useState(p.notes || "");
  const [fu, setFu] = useState(p.next_followup || "");
  const [dm, setDm] = useState({ dm_name: p.dm_name || "", dm_title: p.dm_title || "", dm_linkedin: p.dm_linkedin || "", dm_email: p.dm_email || "" });
  const [value, setValue] = useState(p.value_usd ? String(p.value_usd) : "");
  const [log, setLog] = useState<{ at: string; by_email: string; kind: string; note?: string }[]>([]);
  const next = NEXT[p.status];

  useEffect(() => { call<typeof log>("ag_admin_log", { p_id: p.id }).then(setLog).catch(() => {}); }, [call, p.id, p.status]);
  useEffect(() => { setDm({ dm_name: p.dm_name || "", dm_title: p.dm_title || "", dm_linkedin: p.dm_linkedin || "", dm_email: p.dm_email || "" }); }, [p.dm_name, p.dm_title, p.dm_linkedin, p.dm_email]);

  async function run<T>(label: string, fn: string, args: Record<string, unknown>, msg: string) {
    setBusy(label);
    try {
      const r = await call<T>(fn, args);
      if (r && typeof r === "object" && "id" in (r as object)) onSave(r as unknown as P);
      onDone(msg);
      return r;
    } catch (e) {
      onDone((e as Error).message);
    } finally {
      setBusy("");
    }
  }
  const step = (to: string, note?: string) => run("step", "ag_admin_step", { p_id: p.id, p_status: to, p_note: note || null }, t("Hecho: {s}", { s: t(ST[to]?.es || to) }));
  const msgs = p.msgs || {};
  const mlist: [keyof Msgs, string, number][] = [
    ["connect", t("1 · Nota de invitación"), 200],
    ["m2", t("2 · Tras aceptar"), 500],
    ["m3", t("3 · Valor (unos 4 días después)"), 650],
    ["m4", t("4 · Su señal concreta (5 días después)"), 550],
    ["m5", t("5 · Cierre amable (7 días después)"), 400],
  ];

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30" onClick={onClose}>
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()} style={{ fontFamily: "Inter, system-ui, sans-serif", color: INK }}>
        <div className="flex items-start gap-3">
          <Score v={p.score} />
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-extrabold">{p.company}</h3>
            <div className="text-xs" style={{ color: MUTED }}>
              {[p.industry, p.size && t("{n} empleados", { n: p.size }), p.hq].filter(Boolean).join(" · ")}
              {p.website && <> · <a className="underline" href={p.website.startsWith("http") ? p.website : `https://${p.website}`} target="_blank" rel="noreferrer">{p.website}</a></>}
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Badge bg={(ST[p.status] || ST.new).bg} fg={(ST[p.status] || ST.new).fg}>{t((ST[p.status] || ST.new).es)}</Badge>
              {p.segment && <Badge bg="#F3F4F6" fg="#374151">{t(SEG[p.segment])}</Badge>}
            </div>
          </div>
          <button onClick={onClose} className="text-2xl leading-none" style={{ color: MUTED }}>×</button>
        </div>

        {next && (
          <div className="mt-4 rounded-2xl p-4" style={{ background: SOFT }}>
            <div className="text-xs font-bold uppercase tracking-wide" style={{ color: RED }}>{t("Siguiente paso")}</div>
            {next.msg && msgs[next.msg] && (
              <div className="mt-2 rounded-xl bg-white p-3 text-sm">{msgs[next.msg]}</div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {next.msg && msgs[next.msg] && <Copy text={String(msgs[next.msg])} label={t("1. Copiar mensaje")} onDone={onDone} />}
              <a href={p.dm_linkedin || liSearch(p)} target="_blank" rel="noreferrer" className="rounded-lg px-2.5 py-1 text-xs font-bold text-white" style={{ background: LI }}>2. {p.dm_linkedin ? t("Abrir perfil de {n}", { n: p.dm_name?.split(" ")[0] || t("la persona") }) : t("Buscar decisor en LinkedIn")} ↗</a>
              <button disabled={!!busy} onClick={() => step(next.to)} className="rounded-lg px-2.5 py-1 text-xs font-bold text-white disabled:opacity-50" style={{ background: RED }}>{t("3. Marcar: {l}", { l: t(next.label) })}</button>
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {["replied", "meeting", "proposal", "won", "nurture", "lost", "dnc"].map((s) => (
            <button key={s} disabled={!!busy || p.status === s} onClick={() => step(s)} className="rounded-full border px-2.5 py-1 text-[11px] font-bold disabled:opacity-40" style={{ borderColor: LINE }}>{t(ST[s].es)}</button>
          ))}
        </div>

        <section className="mt-5">
          <h4 className="font-extrabold">{t("Por qué está aquí")}</h4>
          <div className="mt-1 text-sm">{p.top_signal} · {t("{a} ofertas en EE. UU. en {b} áreas", { a: p.open_roles, b: p.depts })}{p.urgent ? t(" · el texto de alguna oferta habla de urgencia o crecimiento") : ""}</div>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
            {Object.entries(p.score_parts || {}).map(([a, b]) => <span key={a} className="rounded-full px-2 py-0.5" style={{ background: "#F3F4F6" }}>{a}: <b>{b}</b></span>)}
          </div>
          <ul className="mt-2 space-y-1 text-sm">
            {p.signals.map((s, i) => (
              <li key={i} className="truncate">
                <span className="mr-1 text-[11px] font-bold" style={{ color: s.type === "contract_recruiter" ? RED : MUTED }}>{s.type === "contract_recruiter" ? t("RECRUITER TEMPORAL") : s.type === "recruiter" ? "RECRUITER" : s.type === "urgent" ? t("URGENTE") : s.type === "manual" ? "MANUAL" : t("OFERTA")}</span>
                {s.url ? <a className="underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title} <span style={{ color: MUTED }}>· {d(s.date)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-[11px]" style={{ color: MUTED }}>{t("Que anuncien un recruiter no significa que quieran una agencia: puede ser para contratar en plantilla. Por eso los mensajes ofrecen, no dan nada por hecho.")}</p>
        </section>

        <section className="mt-5">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold">{t("Persona que decide")}</h4>
            <button disabled={!!busy} onClick={() => run("dm", "ag_admin_find_dm", { p_id: p.id }, t("Búsqueda hecha"))} className="text-xs font-bold underline disabled:opacity-50">{busy === "dm" ? t("Buscando…") : t("Buscar con IA")}</button>
          </div>
          <p className="text-[11px]" style={{ color: MUTED }}>
            {p.dm_status === "found" ? t("Encontrado en la web pública. Compruébalo en LinkedIn antes de escribir.") : p.dm_status === "not_found" ? t("La IA no lo encontró con seguridad: búscalo en LinkedIn y apúntalo aquí.") : t("Pendiente.")}
            {p.dm_source && <> <a className="underline" href={p.dm_source} target="_blank" rel="noreferrer">{t("fuente")}</a></>}
          </p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(["dm_name", "dm_title", "dm_linkedin", "dm_email"] as const).map((f) => (
              <input key={f} className="rounded-xl border px-3 py-2 text-sm" style={{ borderColor: LINE }} placeholder={t({ dm_name: "Nombre", dm_title: "Cargo", dm_linkedin: "URL de LinkedIn", dm_email: "Email de empresa (solo si está verificado)" }[f])} value={dm[f]} onChange={(e) => setDm({ ...dm, [f]: e.target.value })} />
            ))}
          </div>
          <button disabled={!!busy} onClick={() => run("save", "ag_admin_update", { p_id: p.id, p_patch: { ...dm, dm_email_verified: !!dm.dm_email } }, t("Guardado"))} className="mt-2 rounded-lg border px-3 py-1.5 text-xs font-bold" style={{ borderColor: LINE }}>{t("Guardar decisor")}</button>
        </section>

        <section className="mt-5">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold">{t("Mensajes")}</h4>
            <button disabled={!!busy} onClick={() => run("draft", "ag_admin_redraft", { p_id: p.id }, t("Mensajes nuevos listos"))} className="text-xs font-bold underline disabled:opacity-50">{busy === "draft" ? t("Escribiendo…") : p.msgs ? t("Reescribir") : t("Escribir con IA")}</button>
          </div>
          {msgs.angle && <p className="text-xs" style={{ color: MUTED }}>{t("Enfoque: {a}", { a: msgs.angle })}</p>}
          <div className="mt-2 space-y-2">
            {mlist.map(([key, label, max]) => msgs[key] ? (
              <div key={key} className="rounded-xl border p-3" style={{ borderColor: LINE }}>
                <div className="mb-1 flex items-center justify-between text-xs font-bold" style={{ color: MUTED }}>
                  <span>{label} · {String(msgs[key]).length}/{max}</span>
                  <Copy text={String(msgs[key])} onDone={onDone} />
                </div>
                <div className="whitespace-pre-wrap text-sm">{msgs[key]}</div>
              </div>
            ) : null)}
            {msgs.email_body && (
              <div className="rounded-xl border p-3" style={{ borderColor: LINE }}>
                <div className="mb-1 flex items-center justify-between text-xs font-bold" style={{ color: MUTED }}>
                  <span>{t("Email (solo a un email de empresa verificado)")}</span>
                  <Copy text={`${msgs.email_subject}\n\n${msgs.email_body}`} onDone={onDone} />
                </div>
                <div className="text-sm font-bold">{msgs.email_subject}</div>
                <div className="whitespace-pre-wrap text-sm">{msgs.email_body}</div>
              </div>
            )}
            {!p.msgs && <Empty>{t("Sin mensajes todavía. Pulsa «Escribir con IA».")}</Empty>}
          </div>
        </section>

        <section className="mt-5">
          <h4 className="font-extrabold">{t("Notas y seguimiento")}</h4>
          <textarea className="mt-2 w-full rounded-xl border p-3 text-sm" rows={3} style={{ borderColor: LINE }} placeholder={t("Qué dijo, qué necesita, próximos pasos…")} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <label>{t("Próximo seguimiento")} <input type="date" className="ml-1 rounded-lg border px-2 py-1" style={{ borderColor: LINE }} value={fu} onChange={(e) => setFu(e.target.value)} /></label>
            <label>{t("Valor $")} <input inputMode="numeric" className="ml-1 w-24 rounded-lg border px-2 py-1" style={{ borderColor: LINE }} value={value} onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ""))} /></label>
            <button disabled={!!busy} onClick={() => run("save", "ag_admin_update", { p_id: p.id, p_patch: { notes, next_followup: fu, value_usd: value } }, t("Guardado"))} className="rounded-lg px-3 py-1.5 text-xs font-bold text-white" style={{ background: INK }}>{t("Guardar")}</button>
          </div>
        </section>

        <section className="mt-5">
          <h4 className="font-extrabold">{t("Historial")}</h4>
          <ul className="mt-1 space-y-1 text-xs" style={{ color: MUTED }}>
            {log.map((l, i) => <li key={i}>{new Date(l.at).toLocaleString(LANG === "en" ? "en-US" : "es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })} · {l.by_email?.split("@")[0]} · {ST[l.kind]?.es ? t(ST[l.kind].es) : l.kind}{l.note && l.kind !== "edit" ? ` · ${l.note}` : ""}</li>)}
            {!log.length && <li>{t("Sin movimientos todavía.")}</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Add({ call, onDone, onClose, onSaved }: { call: Call; onDone: (m: string) => void; onClose: () => void; onSaved: () => void }) {
  const [c, setC] = useState("");
  const [u, setU] = useState("");
  const [n, setN] = useState("");
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4" onClick={onClose}>
      <form className="w-full max-w-md rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()} onSubmit={async (e) => { e.preventDefault(); try { await call("ag_admin_add", { p_company: c, p_url: u, p_note: n }); onDone(t("Empresa añadida")); onSaved(); } catch (x) { onDone((x as Error).message); } }}>
        <h3 className="text-lg font-extrabold">{t("Añadir empresa")}</h3>
        <p className="text-xs" style={{ color: MUTED }}>{t("Por ejemplo, una que viste en LinkedIn buscando un contract recruiter.")}</p>
        <input className="mt-3 w-full rounded-xl border px-3 py-2" style={{ borderColor: LINE }} placeholder={t("Empresa")} value={c} onChange={(e) => setC(e.target.value)} autoFocus />
        <input className="mt-2 w-full rounded-xl border px-3 py-2" style={{ borderColor: LINE }} placeholder={t("URL de la oferta o de la noticia (opcional)")} value={u} onChange={(e) => setU(e.target.value)} />
        <input className="mt-2 w-full rounded-xl border px-3 py-2" style={{ borderColor: LINE }} placeholder={t("Qué señal viste (opcional)")} value={n} onChange={(e) => setN(e.target.value)} />
        <button className="mt-3 w-full rounded-xl py-2.5 font-bold text-white" style={{ background: RED }}>{t("Añadir")}</button>
      </form>
    </div>
  );
}

/* Textos para el perfil de LinkedIn de Lisa (basados solo en lo que pone su perfil) */
const PROFILE: { t: string; items: string[] }[] = [
  {
    t: "Titular (elige uno; máx. 220 caracteres)",
    items: [
      "Talent Acquisition Partner at Equinox Investment Group | Flexible, Fractional & Contract Recruiting for U.S. Employers | Ex-Robert Half | Tech · Finance & Accounting · Sales/GTM · Real Estate",
      "Fractional Recruiter for U.S. Companies | Contract, Temp & Permanent Hiring from 10 Hours a Week | Equinox Investment Group | Ex-Robert Half TA Manager",
      "Helping U.S. companies add recruiting capacity without adding headcount | Fractional & Contract Recruiting | Full-Cycle Talent Acquisition | Equinox Investment Group",
    ],
  },
  {
    t: "Acerca de (About)",
    items: [
      `I help U.S. companies hire when their recruiting capacity can't keep up with their plans.

At Equinox Investment Group, I provide flexible recruiting support that can start at 10 hours a week and scale up or down with your hiring needs, subject to availability and the agreed scope of work. That can mean covering a hiring surge, running a contract recruiting project, sourcing for hard-to-fill roles, filling permanent positions, or supporting an internal talent acquisition team that is stretched thin.

What I bring:
• About 10 years in recruiting and HR, from Kraft Heinz HR to managing a recruiting team at Robert Half
• Full-cycle recruiting from mid-level to C-suite across technology, accounting & finance, sales/go-to-market, retail and real estate
• Process work that shortens hiring: I helped one client cut time-to-fill from 8–10 weeks to 4–6 weeks by standardizing their process and ATS workflows
• Building hiring from scratch: for an early-stage SaaS company I recruited foundational leaders and designed a 12-month hiring roadmap

How we can work together:
• Fractional or part-time recruiting (from 10 hours/week)
• Contract recruiter support for temporary spikes in hiring volume
• Contract, temporary and permanent (direct-hire) placements
• Candidate sourcing and recruiting process support

I work remotely with employers across the United States.

If your team has more open roles than recruiting hours, send me a message. I'm happy to talk through what support would actually help.`,
    ],
  },
  {
    t: "Experiencia nueva (puesto actual)",
    items: [
      "Cargo: Talent Acquisition Partner · Empresa: Equinox Investment Group · Tipo: Self-employed · Ubicación: Remote · Desde: dic 2026",
      `Flexible recruiting and staffing support for U.S. employers: fractional and part-time recruiting from 10 hours per week, contract recruiter support for hiring surges, contract, temporary and permanent placements, candidate sourcing and recruiting process support. Functions: technology, accounting & finance, sales/go-to-market, operations, customer support, administrative and real estate roles.`,
    ],
  },
  {
    t: "Servicios (Services) — marca estos",
    items: ["Recruiting · Talent Acquisition · Executive Recruitment · Technical Recruiting · Human Resources (HR) · HR Consulting"],
  },
  {
    t: "Destacado (Featured)",
    items: ["Publica un post corto «I'm now taking on fractional recruiting clients in the U.S.» explicando los 4 formatos y fíjalo en Destacado.", "Añade un enlace a la página de empresa de Equinox Investment Group cuando exista."],
  },
  {
    t: "Página de empresa (descripción, máx. 2.000 caracteres)",
    items: [
      `Equinox Investment Group helps U.S. employers add recruiting capacity when they need it. We provide fractional, part-time and contract recruiting support starting at 10 hours per week, along with contract, temporary and permanent (direct-hire) placements, candidate sourcing and recruiting process support. We work with growing companies and with internal talent acquisition teams that need extra hands during hiring surges, across technology, accounting & finance, sales and go-to-market, operations, customer support, administrative and real estate roles. Remote, serving employers across the United States.`,
    ],
  },
  {
    t: "Ubicación",
    items: ["LinkedIn obliga a elegir ciudad o área: deja la que sea verdad (ahora pone Greater Chicago Area). Si ya no vives allí, pon tu ubicación real y deja «Remote · serving U.S. employers» en el titular y en el About. No pongas una ciudad donde no estás."],
  },
];

function Profile({ onDone }: { onDone: (m: string) => void }) {
  return (
    <div className="mt-4 max-w-3xl space-y-4">
      <p className="text-sm" style={{ color: MUTED }}>{t("Todo sale de lo que ya pone el LinkedIn de Lisa (Robert Half, Kraft Heinz, contract recruiting desde 2023). No nombra clientes ni pone cifras que no estén en su perfil.")}</p>
      {PROFILE.map((b) => (
        <section key={b.t} className="rounded-2xl border bg-white p-4" style={{ borderColor: LINE }}>
          <h4 className="font-extrabold">{t(b.t)}</h4>
          <div className="mt-2 space-y-2">
            {b.items.map((x, i) => (
              <div key={i} className="rounded-xl p-3 text-sm" style={{ background: "#F9FAFB" }}>
                <div className="mb-1 flex justify-end"><Copy text={t(x)} onDone={onDone} /></div>
                <div className="whitespace-pre-wrap">{t(x)}</div>
                <div className="mt-1 text-right text-[11px]" style={{ color: MUTED }}>{t("{n} caracteres", { n: t(x).length })}</div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function How() {
  if (LANG === "en") return (
    <div className="mt-4 grid max-w-5xl gap-4 md:grid-cols-2">
      <section className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: LINE }}>
        <h4 className="font-extrabold">Where the companies come from</h4>
        <p className="mt-1">Every few hours Jobersity collects public job postings from company job boards (Greenhouse, Lever, Ashby…) and aggregators. The agency keeps U.S. postings from the last 60 days, removes recruiting agencies and groups them by company.</p>
        <h4 className="mt-3 font-extrabold">Score (0-100)</h4>
        <ul className="mt-1 list-disc pl-5">
          <li><b>35</b> if they advertise a contract, temp, part-time or fractional recruiter (strongest signal). <b>18</b> for a regular recruiter or TA role.</li>
          <li><b>up to 20</b> for the number of openings (5, 10, 25, 50+).</li>
          <li><b>up to 10</b> if they hire in 2-4+ departments at once.</li>
          <li><b>10</b> if postings mention urgency, high volume, new offices or a recent funding round.</li>
          <li><b>up to 10</b> for how recent the signal is (7, 21, 45 days).</li>
          <li><b>10</b> if it fits your experience (tech/SaaS, finance, sales/GTM, retail, real estate).</li>
          <li><b>5</b> if the decision-maker has been found.</li>
        </ul>
        <p className="mt-2 text-xs" style={{ color: MUTED }}>These are all facts from the postings. The score can't know whether they want outside help: you only find that out by talking to them.</p>
      </section>
      <section className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: LINE }}>
        <h4 className="font-extrabold">How to reach out without burning the account</h4>
        <ul className="mt-1 list-disc pl-5">
          <li>LinkedIn bans tools that automate the account (Dripify and similar). Here the AI researches and drafts; you copy, review and send by hand.</li>
          <li>Up to {DAILY_INVITES} invitations a day, Monday to Friday, always with a note.</li>
          <li>Rhythm: invitation, then if they accept message 2 that day, 3 after 4 days, 4 after 5, close after 7. If they reply, the sequence stops.</li>
          <li>Email only to verified work emails, with an unsubscribe line. Never to personal emails.</li>
          <li>"Do not contact" blocks the company for good.</li>
        </ul>
        <h4 className="mt-3 font-extrabold">What to check every week</h4>
        <p className="mt-1">Invitations, accepted, positive replies, calls, clients and dollars. The goal isn't connections: it's calls and clients. Change the approach if a type of company gives no calls in 2 weeks.</p>
      </section>
    </div>
  );
  return (
    <div className="mt-4 grid max-w-5xl gap-4 md:grid-cols-2">
      <section className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: LINE }}>
        <h4 className="font-extrabold">De dónde salen las empresas</h4>
        <p className="mt-1">Cada pocas horas Jobersity recoge ofertas públicas de las bolsas de empleo de las empresas (Greenhouse, Lever, Ashby…) y agregadores. La agencia se queda con las de EE. UU. de los últimos 60 días, quita agencias de recruiting y agrupa por empresa.</p>
        <h4 className="mt-3 font-extrabold">Puntuación (0-100)</h4>
        <ul className="mt-1 list-disc pl-5">
          <li><b>35</b> anuncian un recruiter temporal, por contrato, part-time o fraccional (señal más fuerte). <b>18</b> si es un recruiter o TA normal.</li>
          <li><b>hasta 20</b> por volumen de ofertas (5, 10, 25, 50+).</li>
          <li><b>hasta 10</b> si contratan en 2-4+ áreas a la vez.</li>
          <li><b>10</b> si las ofertas hablan de urgencia, alto volumen, nuevas sedes o ronda reciente.</li>
          <li><b>hasta 10</b> por lo reciente de la señal (7, 21, 45 días).</li>
          <li><b>10</b> si encaja con la experiencia de Lisa (tech/SaaS, finanzas, ventas/GTM, retail, real estate).</li>
          <li><b>5</b> si ya hay persona que decide encontrada.</li>
        </ul>
        <p className="mt-2 text-xs" style={{ color: MUTED }}>Todo esto son hechos de las ofertas. La puntuación no sabe si quieren una agencia: eso solo se sabe hablando.</p>
      </section>
      <section className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: LINE }}>
        <h4 className="font-extrabold">Cómo escribir sin quemar la cuenta</h4>
        <ul className="mt-1 list-disc pl-5">
          <li>LinkedIn prohíbe las herramientas que automatizan la cuenta (Dripify y similares). Aquí la IA investiga y redacta; Lisa copia, revisa y envía a mano.</li>
          <li>Máximo {DAILY_INVITES} invitaciones al día, de lunes a viernes, siempre con nota.</li>
          <li>Ritmo: invitación → si acepta, mensaje 2 ese día → 3 a los 4 días → 4 a los 5 → cierre a los 7. Si responde, se para la secuencia.</li>
          <li>Email solo a emails de empresa verificados, con una línea para darse de baja. Nunca a emails personales.</li>
          <li>«No contactar» bloquea la empresa para siempre.</li>
        </ul>
        <h4 className="mt-3 font-extrabold">Qué mirar cada semana</h4>
        <p className="mt-1">Invitaciones → aceptadas → respuestas positivas → llamadas → clientes y dólares. El objetivo no son las conexiones: son llamadas y clientes. Cambia de enfoque si un tipo de empresa no da llamadas en 2 semanas.</p>
      </section>
    </div>
  );
}
