import { useEffect } from "react";
import { Link } from "react-router-dom";

// Página 404 de verdad (antes cualquier URL redirigía a la portada y Google lo veía como contenido duplicado)
export default function NotFound() {
  useEffect(() => {
    document.title = "Página no encontrada · Jobersity";
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  const es = !navigator.language || navigator.language.toLowerCase().startsWith("es");
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white p-6 text-center" style={{ fontFamily: "Inter, system-ui, sans-serif", color: "#111827" }}>
      <p className="text-6xl font-extrabold" style={{ color: "#E8192C" }}>404</p>
      <p className="text-lg font-bold">{es ? "Esta página no existe." : "This page doesn't exist."}</p>
      <Link to="/" className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: "#E8192C" }}>
        {es ? "Ir a Jobersity" : "Go to Jobersity"}
      </Link>
    </div>
  );
}
