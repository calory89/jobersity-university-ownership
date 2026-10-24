import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Shell, RED, MUTED, LINE } from "@/components/Site";
import { setMeta, SITE } from "@/lib/seo";
import { GUIDES, guidePath, type Guide } from "@/lib/guides";
import { DOCS } from "@/lib/docs";
import { track } from "@/lib/jb";
import type { Lang } from "@/lib/i18n";
import NotFound from "./NotFound";

// /guias y /guides: índice de guías
export function GuidesIndex({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const list = GUIDES.filter((g) => g.l === lang);
  useEffect(() => {
    setMeta(
      es ? "Guías para encontrar trabajo: CV, entrevistas y empleo en remoto | Jobersity" : "Job search guides: CVs, interviews and remote work | Jobersity",
      es ? "Guías prácticas y actualizadas para preparar tu CV, tus entrevistas y tu búsqueda de empleo en España, Latinoamérica y en remoto." : "Practical, up-to-date guides to prepare your CV, your interviews and your job search, at home, abroad or remote.",
      es ? "/guias" : "/guides",
      lang,
      undefined,
      { alt: { es: "/guias", en: "/guides", "x-default": "/guias" } },
    );
  }, [es, lang]);
  return (
    <Shell lang={lang}>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{es ? "Guías para encontrar trabajo" : "Job search guides"}</h1>
      <p className="mt-3 max-w-2xl" style={{ color: MUTED }}>{es ? "Lo que de verdad cambia el resultado de una búsqueda de empleo, explicado paso a paso." : "What actually changes the outcome of a job search, step by step."}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {list.map((g) => (
          <Link key={g.s} to={guidePath(g)} className="block rounded-2xl border p-5 transition hover:border-gray-400" style={{ borderColor: LINE }}>
            <h2 className="text-lg font-extrabold">{g.h1}</h2>
            <p className="mt-1 text-sm" style={{ color: MUTED }}>{g.desc}</p>
          </Link>
        ))}
      </div>
    </Shell>
  );
}

const ALL = [...GUIDES, ...DOCS];

export function guideLd(g: Guide) {
  const graph: object[] = [
    { "@type": "Article", headline: g.h1, description: g.desc, inLanguage: g.l, dateModified: g.updated, author: { "@type": "Organization", name: "Jobersity" }, publisher: { "@id": `${SITE}/#org` }, mainEntityOfPage: `${SITE}${guidePath(g)}` },
    { "@type": "FAQPage", mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  if (g.howto) graph.push({ "@type": "HowTo", name: g.h1, description: g.desc, step: g.sections.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.h, text: [...(s.p || []), ...(s.list || [])].join(" ") })) });
  return { "@context": "https://schema.org", "@graph": graph };
}

// /guias/:slug y /guides/:slug
export function GuidePage({ lang }: { lang: Lang }) {
  const { slug = "" } = useParams();
  const g = GUIDES.find((x) => x.l === lang && x.s === slug);
  if (!g) return <NotFound />;
  return <Article g={g} />;
}

// páginas de referencia con URL propia (/metodologia, /glosario-laboral…)
export function DocPage({ path }: { path: string }) {
  const g = DOCS.find((x) => x.path === path);
  if (!g) return <NotFound />;
  return <Article g={g} />;
}

function Article({ g }: { g: Guide }) {
  const lang = g.l as Lang;
  const es = lang === "es";
  useEffect(() => {
    const other = ALL.find((x) => x.l !== lang && x.s === g.alt);
    const alt = other ? { [lang]: guidePath(g), [other.l]: guidePath(other), "x-default": es ? guidePath(g) : guidePath(other) } : { [lang]: guidePath(g) };
    setMeta(g.title, g.desc, guidePath(g), lang, guideLd(g), { alt });
    track("view_guide", { s: g.s });
  }, [g, lang, es]);
  const updated = new Date(g.updated).toLocaleDateString(es ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const more = GUIDES.filter((x) => x.l === lang && x.s !== g.s);
  const isGuide = !g.path;
  return (
    <Shell lang={lang}>
      <nav className="text-sm" style={{ color: MUTED }} aria-label={es ? "Ruta" : "Breadcrumb"}>
        {isGuide ? <><Link to={es ? "/guias" : "/guides"} className="hover:underline">{es ? "Guías" : "Guides"}</Link> › {g.h1}</> : <><Link to={es ? "/es" : "/en"} className="hover:underline">Jobersity</Link> › {g.h1}</>}
      </nav>
      <article className="mx-auto mt-3 max-w-[68ch]">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-[42px]" style={{ textWrap: "balance" }}>{g.h1}</h1>
        <p className="mt-2 text-xs" style={{ color: MUTED }}>{es ? `Actualizada el ${updated} · Equipo de Jobersity` : `Updated ${updated} · Jobersity team`}</p>
        <p className="mt-5 text-lg leading-relaxed">{g.intro}</p>
        {g.sections.map((sec) => (
          <section key={sec.h} className="mt-8">
            <h2 className="text-xl font-extrabold">{sec.h}</h2>
            {sec.p?.map((p) => <p key={p} className="mt-3 leading-relaxed" style={{ color: "#374151" }}>{p}</p>)}
            {sec.list && <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed" style={{ color: "#374151" }}>{sec.list.map((li) => <li key={li}>{li}</li>)}</ul>}
          </section>
        ))}
        <section className="mt-10">
          <h2 className="text-xl font-extrabold">{es ? "Preguntas frecuentes" : "FAQ"}</h2>
          <div className="mt-3 divide-y border-y" style={{ borderColor: LINE }}>
            {g.faq.map(([q, a]) => (
              <details key={q} className="py-3">
                <summary className="cursor-pointer font-bold">{q}</summary>
                <p className="mt-1 text-sm" style={{ color: MUTED }}>{a}</p>
              </details>
            ))}
          </div>
        </section>
        {g.sources && g.sources.length > 0 && (
          <section className="mt-8 text-sm">
            <h2 className="font-extrabold">{es ? "Fuentes oficiales" : "Official sources"}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">{g.sources.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener" className="underline" style={{ color: MUTED }}>{t}</a></li>)}</ul>
          </section>
        )}
        <Link to={g.ctaTo || `${es ? "/es" : "/en"}#empezar`} onClick={() => track("guide_cta", { s: g.s })} className="mt-8 inline-block rounded-xl px-5 py-3 font-bold text-white" style={{ background: RED }}>
          {g.cta} →
        </Link>
      </article>
      {more.length > 0 && (
        <aside className="mx-auto mt-12 max-w-[68ch]">
          <h2 className="font-extrabold">{es ? "Guías" : "Guides"}</h2>
          <ul className="mt-2 space-y-1">{more.map((x) => <li key={x.s}><Link to={guidePath(x)} className="underline" style={{ color: MUTED }}>{x.h1}</Link></li>)}</ul>
        </aside>
      )}
    </Shell>
  );
}
