import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SB_URL, SB_ANON } from "@/lib/jb";

// CV a medida para una candidatura: 1 página A4, lista para "Guardar como PDF".
// Solo se ve con el token de esa candidatura (?k=...). No se indexa.
type Exp = { title?: string; company?: string; location?: string | null; start?: string | null; end?: string | null; bullets?: string[] };
type CvJson = {
  name?: string; email?: string | null; phone?: string | null; location?: string | null; linkedin?: string | null;
  headline?: string; summary?: string | null; experience?: Exp[];
  education?: { degree?: string; school?: string; year?: string | null }[];
  skills?: string[]; tools?: string[]; languages?: string[]; certifications?: string[];
};
type Res = { cv: CvJson; job: { title: string; company: string }; lang: string } | null;

const L = {
  es: { exp: "Experiencia", edu: "Formación", skills: "Competencias", tools: "Herramientas", langs: "Idiomas", certs: "Certificaciones", now: "Actualidad", pdf: "Descargar PDF", nf: "Este CV no existe o el enlace ha caducado." },
  en: { exp: "Experience", edu: "Education", skills: "Skills", tools: "Tools", langs: "Languages", certs: "Certifications", now: "Present", pdf: "Download PDF", nf: "This CV doesn't exist or the link has expired." },
};

export default function Cv() {
  const { id } = useParams();
  const k = new URLSearchParams(window.location.search).get("k") || "";
  const [d, setD] = useState<Res | undefined>(undefined);

  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex, nofollow";
    document.head.appendChild(m);
    fetch(`${SB_URL}/rest/v1/rpc/jb_cv_get`, {
      method: "POST",
      headers: { apikey: SB_ANON, Authorization: `Bearer ${SB_ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: Number(id), p_k: k }),
    }).then((r) => (r.ok ? r.json() : null)).then((x) => setD(x || null)).catch(() => setD(null));
    return () => { m.remove(); };
  }, [id, k]);

  useEffect(() => {
    if (d?.cv?.name) document.title = `${d.cv.name} — CV — ${d.job.company}`;
  }, [d]);

  if (d === undefined) return <div className="min-h-screen bg-white" />;
  const t = L[d?.lang === "es" ? "es" : "en"];
  if (!d) return <div className="flex min-h-screen items-center justify-center p-6 text-center text-gray-500">{t.nf}</div>;
  const c = d.cv;
  const contact = [c.location, c.email, c.phone, c.linkedin?.replace(/^https?:\/\/(www\.)?/, "")].filter(Boolean);
  const H = ({ children }: { children: React.ReactNode }) => (
    <h2 className="mb-1.5 mt-4 border-b pb-0.5 text-[10.5pt] font-extrabold uppercase tracking-[0.12em]" style={{ borderColor: "#111", color: "#111" }}>{children}</h2>
  );
  const list = (xs?: string[]) => (xs || []).filter(Boolean).join(" · ");

  return (
    <div className="min-h-screen bg-gray-100 py-6 print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 12mm 14mm; } @media print { .noprint { display:none !important } .sheet { box-shadow:none !important; margin:0 !important; padding:0 !important; width:auto !important; min-height:0 !important } }`}</style>
      <div className="noprint mx-auto mb-4 flex max-w-[210mm] justify-end px-2">
        <button onClick={() => window.print()} className="rounded-lg px-4 py-2 text-sm font-bold text-white" style={{ background: "#111" }}>{t.pdf}</button>
      </div>
      <article className="sheet mx-auto bg-white px-[14mm] py-[12mm] shadow-lg" style={{ width: "210mm", minHeight: "297mm", fontFamily: "Inter, Helvetica, Arial, sans-serif", fontSize: "9.6pt", lineHeight: 1.38, color: "#1f2937" }}>
        <header>
          <h1 className="text-[22pt] font-extrabold leading-tight tracking-tight" style={{ color: "#111" }}>{c.name}</h1>
          {c.headline && <p className="mt-0.5 text-[11pt] font-semibold" style={{ color: "#B91C1C" }}>{c.headline}</p>}
          {contact.length > 0 && <p className="mt-1 text-[8.8pt] text-gray-600">{contact.join("  ·  ")}</p>}
        </header>
        {c.summary && <p className="mt-3">{c.summary}</p>}

        {!!c.experience?.length && (
          <section>
            <H>{t.exp}</H>
            {c.experience.map((e, i) => (
              <div key={i} className="mb-2.5" style={{ breakInside: "avoid" }}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-bold" style={{ color: "#111" }}>{e.title}{e.company ? <span className="font-semibold text-gray-700"> — {e.company}</span> : null}</p>
                  <p className="shrink-0 text-[8.8pt] text-gray-500">{[e.start, e.end || (e.start ? t.now : null)].filter(Boolean).join(" – ")}</p>
                </div>
                {e.location && <p className="text-[8.6pt] text-gray-500">{e.location}</p>}
                {!!e.bullets?.length && (
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-4">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>
                )}
              </div>
            ))}
          </section>
        )}

        {(!!c.skills?.length || !!c.tools?.length) && (
          <section>
            <H>{t.skills}</H>
            {!!c.skills?.length && <p>{list(c.skills)}</p>}
            {!!c.tools?.length && <p className="mt-1"><b>{t.tools}:</b> {list(c.tools)}</p>}
          </section>
        )}

        {!!c.education?.length && (
          <section>
            <H>{t.edu}</H>
            {c.education.map((e, i) => (
              <p key={i}><b>{e.degree}</b>{e.school ? ` — ${e.school}` : ""}{e.year ? ` · ${e.year}` : ""}</p>
            ))}
          </section>
        )}

        {(!!c.languages?.length || !!c.certifications?.length) && (
          <section className="grid grid-cols-2 gap-6">
            {!!c.languages?.length && <div><H>{t.langs}</H><p>{list(c.languages)}</p></div>}
            {!!c.certifications?.length && <div><H>{t.certs}</H><p>{list(c.certifications)}</p></div>}
          </section>
        )}
      </article>
    </div>
  );
}
