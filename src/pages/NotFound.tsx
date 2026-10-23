import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Shell, RED, MUTED, LINE } from "@/components/Site";
import { noindex } from "@/lib/seo";
import { track } from "@/lib/jb";
import type { Lang } from "@/lib/i18n";

// Página 404 de verdad (antes cualquier URL redirigía a la portada y Google lo veía como contenido duplicado)
export default function NotFound() {
  const lang: Lang = (() => {
    try {
      const s = localStorage.getItem("jb_lang");
      if (s === "es" || s === "en") return s;
    } catch {
      /* nada */
    }
    return !navigator.language || navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
  })();
  const es = lang === "es";
  useEffect(() => {
    document.title = es ? "Página no encontrada · Jobersity" : "Page not found · Jobersity";
    noindex();
    track("view_404", { path: window.location.pathname.slice(0, 120) });
  }, [es]);
  const links: [string, string][] = es
    ? [["/es", "Portada"], ["/empleos", "Ofertas de empleo"], ["/nota-cv", "Nota de tu CV"], ["/acceso", "Mi panel"], ["/ayuda", "Ayuda"]]
    : [["/en", "Home"], ["/jobs", "Jobs"], ["/cv-score", "CV score"], ["/login", "My dashboard"], ["/help", "Help"]];
  return (
    <Shell lang={lang}>
      <div className="py-10 text-center">
        <p className="text-6xl font-extrabold" style={{ color: RED }}>404</p>
        <h1 className="mt-2 text-2xl font-extrabold">{es ? "Esta página no existe." : "This page doesn't exist."}</h1>
        <p className="mt-2" style={{ color: MUTED }}>{es ? "Puede que el enlace esté mal copiado o que la página se haya movido." : "The link may be mistyped or the page may have moved."}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {links.map(([to, l], i) => (
            <Link key={to} to={to} className="rounded-xl border px-4 py-2.5 font-bold" style={i === 0 ? { background: RED, color: "#fff", borderColor: RED } : { borderColor: LINE }}>{l}</Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
