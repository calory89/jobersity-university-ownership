import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { lazy, Suspense, useEffect, useRef } from "react";
import Index from "./pages/Index";
import ConsentBanner from "./components/ConsentBanner";
import { initAnalytics, pageView } from "./lib/analytics";

// El admin, el panel y las páginas legales se cargan solo cuando se visitan (la portada pesa mucho menos)
const Legal = lazy(() => import("./pages/Legal"));
const Admin = lazy(() => import("./pages/Admin"));
const Panel = lazy(() => import("./pages/Panel"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Cv = lazy(() => import("./pages/Cv"));
const JobsIndex = lazy(() => import("./pages/Jobs").then((m) => ({ default: m.JobsIndex })));
const JobSearchPage = lazy(() => import("./pages/Jobs").then((m) => ({ default: m.JobSearchPage })));
const CvScore = lazy(() => import("./pages/Growth").then((m) => ({ default: m.CvScore })));
const Empresas = lazy(() => import("./pages/Growth").then((m) => ({ default: m.Empresas })));
const JobDetailPage = lazy(() => import("./pages/Jobs").then((m) => ({ default: m.JobDetailPage })));
const Info = lazy(() => import("./pages/Info"));
const GuidesIndex = lazy(() => import("./pages/Guides").then((m) => ({ default: m.GuidesIndex })));
const GuidePage = lazy(() => import("./pages/Guides").then((m) => ({ default: m.GuidePage })));
const CountryHub = lazy(() => import("./pages/Hubs").then((m) => ({ default: m.CountryHub })));
const SalaryIndex = lazy(() => import("./pages/Hubs").then((m) => ({ default: m.SalaryIndex })));
// mismas que COUNTRIES en src/lib/seo-pages.ts (aquí sin importar la lista de páginas, que pesa)
const HUBS: ["es" | "en", string][] = [["es", "espana"], ["es", "mexico"], ["es", "colombia"], ["es", "argentina"], ["es", "europa"], ["en", "united-kingdom"], ["en", "united-states"], ["en", "germany"], ["en", "europe"], ["en", "north-america"], ["en", "asia-pacific"]];
const Saved = lazy(() => import("./pages/Saved"));
const CompanyPage = lazy(() => import("./pages/Company").then((m) => ({ default: m.CompanyPage })));
const CompaniesIndex = lazy(() => import("./pages/Company").then((m) => ({ default: m.CompaniesIndex })));
const DocPage = lazy(() => import("./pages/Guides").then((m) => ({ default: m.DocPage })));
const Access = lazy(() => import("./pages/Access"));

// El WordPress antiguo del bootcamp vive en bootcamp.jobersity.com (servidor Raiola)
const BOOTCAMP_URL = "https://bootcamp.jobersity.com/";

function Bootcamp() {
  useEffect(() => {
    window.location.replace(BOOTCAMP_URL + window.location.pathname.replace(/^\/bootcamp\/?/, ""));
  }, []);
  return null;
}

// Mide cada cambio de página. Al navegar sube arriba; al volver atrás recupera la posición del listado.
function RouteEffects() {
  const loc = useLocation();
  const nav = useNavigationType();
  const first = useRef(true);
  useEffect(() => {
    const save = () => {
      try {
        sessionStorage.setItem(`jb_scroll_${loc.key}`, String(window.scrollY));
      } catch {
        /* nada */
      }
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [loc.key]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (nav === "POP") {
      let y = 0;
      try {
        y = Number(sessionStorage.getItem(`jb_scroll_${loc.key}`) || 0);
      } catch {
        /* nada */
      }
      if (y > 0) {
        // la lista se carga después: se reintenta hasta que la página es lo bastante alta
        let n = 0;
        const go = () => {
          if (document.body.scrollHeight >= y + window.innerHeight || n++ > 20) window.scrollTo(0, y);
          else setTimeout(go, 100);
        };
        go();
      }
    } else if (!loc.hash) window.scrollTo(0, 0);
    const t = setTimeout(() => pageView(loc.pathname + loc.search), 300);
    return () => clearTimeout(t);
  }, [loc.pathname, loc.search, loc.hash, loc.key, nav]);
  return null;
}

const App = () => {
  useEffect(() => {
    initAnalytics();
  }, []);
  return (
    <BrowserRouter>
      <RouteEffects />
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/es" element={<Index forced="es" />} />
          <Route path="/en" element={<Index forced="en" />} />
          <Route path="/privacy" element={<Legal doc="privacy" />} />
          <Route path="/privacidad" element={<Legal doc="privacy" forced="es" />} />
          <Route path="/terms" element={<Legal doc="terms" />} />
          <Route path="/terminos" element={<Legal doc="terms" forced="es" />} />
          <Route path="/cookies" element={<Legal doc="cookies" />} />
          <Route path="/aviso-legal" element={<Legal doc="notice" forced="es" />} />
          <Route path="/legal-notice" element={<Legal doc="notice" forced="en" />} />
          <Route path="/accesibilidad" element={<Legal doc="a11y" forced="es" />} />
          <Route path="/accessibility" element={<Legal doc="a11y" forced="en" />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/panel/:id" element={<Panel />} />
          <Route path="/acceso" element={<Access forced="es" />} />
          <Route path="/login" element={<Access forced="en" />} />
          <Route path="/empleos" element={<JobsIndex lang="es" />} />
          <Route path="/jobs" element={<JobsIndex lang="en" />} />
          <Route path="/empleo/:slug" element={<JobSearchPage lang="es" />} />
          <Route path="/jobs/:slug" element={<JobSearchPage lang="en" />} />
          <Route path="/oferta/:id" element={<JobDetailPage />} />
          <Route path="/nota-cv" element={<CvScore forced="es" />} />
          <Route path="/cv-score" element={<CvScore forced="en" />} />
          <Route path="/empresas" element={<Empresas forced="es" />} />
          <Route path="/business" element={<Empresas forced="en" />} />
          <Route path="/precios" element={<Info page="pricing" forced="es" />} />
          <Route path="/pricing" element={<Info page="pricing" forced="en" />} />
          <Route path="/como-aplicamos" element={<Info page="how" forced="es" />} />
          <Route path="/how-we-apply" element={<Info page="how" forced="en" />} />
          <Route path="/ayuda" element={<Info page="help" forced="es" />} />
          <Route path="/help" element={<Info page="help" forced="en" />} />
          <Route path="/sobre-nosotros" element={<Info page="about" forced="es" />} />
          <Route path="/about" element={<Info page="about" forced="en" />} />
          <Route path="/guias" element={<GuidesIndex lang="es" />} />
          <Route path="/guides" element={<GuidesIndex lang="en" />} />
          <Route path="/guias/:slug" element={<GuidePage lang="es" />} />
          <Route path="/guides/:slug" element={<GuidePage lang="en" />} />
          {["/metodologia", "/methodology", "/jobersity-vs-portales-de-empleo", "/jobersity-vs-job-boards", "/glosario-laboral", "/job-search-glossary"].map((p) => (
            <Route key={p} path={p} element={<DocPage path={p} />} />
          ))}
          {HUBS.map(([l, s]) => (
            <Route key={s} path={l === "es" ? `/empleo-en-${s}` : `/jobs-in-${s}`} element={<CountryHub lang={l} slug={s} />} />
          ))}
          <Route path="/empresa/:slug" element={<CompanyPage lang="es" />} />
          <Route path="/company/:slug" element={<CompanyPage lang="en" />} />
          <Route path="/empresas-que-contratan" element={<CompaniesIndex lang="es" />} />
          <Route path="/companies-hiring" element={<CompaniesIndex lang="en" />} />
          <Route path="/guardadas" element={<Saved lang="es" />} />
          <Route path="/saved" element={<Saved lang="en" />} />
          <Route path="/sueldos" element={<SalaryIndex lang="es" />} />
          <Route path="/salaries" element={<SalaryIndex lang="en" />} />
          <Route path="/cv/:id" element={<Cv />} />
          <Route path="/bootcamp/*" element={<Bootcamp />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <ConsentBanner />
    </BrowserRouter>
  );
};

export default App;
