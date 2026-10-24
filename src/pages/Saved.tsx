import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shell, MUTED, LINE, RED, INK } from "@/components/Site";
import { setMeta } from "@/lib/seo";
import { jobPublic, track, type JobDetail } from "@/lib/jb";
import { savedIds, toggleSaved } from "@/lib/saved";
import { levelOf, remoteScope, annualSalary } from "@/lib/clean";
import type { Lang } from "@/lib/i18n";

// /guardadas y /saved: las ofertas guardadas con la estrella, lado a lado para compararlas
export default function Saved({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [jobs, setJobs] = useState<(JobDetail | null)[] | null>(null);
  const [ids, setIds] = useState<number[]>(() => [...savedIds()].reverse().slice(0, 12));
  useEffect(() => {
    setMeta(es ? "Ofertas guardadas · Jobersity" : "Saved jobs · Jobersity", es ? "Compara las ofertas que has guardado." : "Compare the jobs you saved.", es ? "/guardadas" : "/saved", lang, undefined, { noindex: true });
    Promise.all(ids.map((id) => jobPublic(id).catch(() => null))).then(setJobs);
    track("view_saved", { n: ids.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const remove = (id: number) => {
    toggleSaved(id);
    setIds((x) => x.filter((y) => y !== id));
  };
  const list = (jobs || []).filter((j): j is JobDetail => Boolean(j && j.id && ids.includes(j.id)));
  const LV: Record<string, string> = es ? { intern: "Prácticas", junior: "Junior", mid: "Intermedio", senior: "Senior", lead: "Responsable" } : { intern: "Internship", junior: "Junior", mid: "Mid-level", senior: "Senior", lead: "Lead" };
  const rows: [string, (j: JobDetail) => React.ReactNode][] = [
    [es ? "Empresa" : "Company", (j) => j.company],
    [es ? "Dónde" : "Where", (j) => j.location || "-"],
    [es ? "Modalidad" : "Work mode", (j) => (j.remote ? (remoteScope(j.location, j.remote) === "world" ? (es ? "Remoto, cualquier país" : "Remote, anywhere") : es ? "Remoto según país" : "Remote, country limits") : es ? "Presencial o híbrido" : "On-site or hybrid")],
    [es ? "Sueldo" : "Pay", (j) => j.salary || (es ? "No publicado" : "Not published")],
    [es ? "Sueldo anual aprox." : "Approx. yearly pay", (j) => { const a = annualSalary(j.salary); return a ? `${a.lo.toLocaleString(es ? "es-ES" : "en-GB")} - ${a.hi.toLocaleString(es ? "es-ES" : "en-GB")} ${a.cur}` : "-"; }],
    [es ? "Nivel" : "Level", (j) => LV[levelOf(j.title)]],
    [es ? "Contrato" : "Contract", (j) => j.job_type || "-"],
    [es ? "Publicada" : "Posted", (j) => (j.posted_at ? new Date(j.posted_at).toLocaleDateString(es ? "es-ES" : "en-GB", { day: "numeric", month: "short" }) : "-")],
  ];
  return (
    <Shell lang={lang} wide>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Ofertas guardadas" : "Saved jobs"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>{es ? "Las que marcaste con ☆ en este navegador, para compararlas. No hace falta cuenta." : "The ones you starred ☆ in this browser, side by side. No account needed."}</p>
      {jobs === null && ids.length > 0 && <p className="mt-6" style={{ color: MUTED }}>{es ? "Cargando…" : "Loading…"}</p>}
      {!ids.length && (
        <div className="mt-8 rounded-2xl border p-6" style={{ borderColor: LINE }}>
          <p className="font-bold">{es ? "Aún no has guardado ninguna oferta." : "You haven't saved any jobs yet."}</p>
          <p className="mt-1 text-sm" style={{ color: MUTED }}>{es ? "Pulsa la estrella ☆ en cualquier oferta para guardarla aquí." : "Tap the star ☆ on any job to keep it here."}</p>
          <Link to={es ? "/empleos" : "/jobs"} className="mt-4 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>{es ? "Ver ofertas" : "Browse jobs"}</Link>
        </div>
      )}
      {list.length > 0 && (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th className="w-40 border-b p-3" style={{ borderColor: LINE }} />
                {list.map((j) => (
                  <th key={j.id} className="border-b p-3 align-top" style={{ borderColor: LINE }}>
                    <Link to={`/oferta/${j.id}`} className="font-extrabold hover:underline" style={{ color: INK }}>{j.title}</Link>
                    <button type="button" onClick={() => remove(j.id)} className="mt-1 block text-xs font-semibold underline" style={{ color: MUTED }}>{es ? "Quitar" : "Remove"}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, f]) => (
                <tr key={label}>
                  <th scope="row" className="border-b p-3 font-semibold" style={{ borderColor: LINE, color: MUTED }}>{label}</th>
                  {list.map((j) => <td key={j.id} className="border-b p-3 align-top" style={{ borderColor: LINE }}>{f(j)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {jobs !== null && ids.length > list.length && <p className="mt-4 text-sm" style={{ color: MUTED }}>{es ? "Alguna oferta guardada ya no está disponible." : "Some saved jobs are no longer available."}</p>}
    </Shell>
  );
}
