import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import Index from "./pages/Index";

// El admin, el panel y las páginas legales se cargan solo cuando se visitan (la portada pesa mucho menos)
const Legal = lazy(() => import("./pages/Legal"));
const Admin = lazy(() => import("./pages/Admin"));
const Panel = lazy(() => import("./pages/Panel"));
const NotFound = lazy(() => import("./pages/NotFound"));

// El WordPress antiguo del bootcamp vive en bootcamp.jobersity.com (servidor Raiola)
const BOOTCAMP_URL = "https://bootcamp.jobersity.com/";

function Bootcamp() {
  useEffect(() => {
    window.location.replace(BOOTCAMP_URL + window.location.pathname.replace(/^\/bootcamp\/?/, ""));
  }, []);
  return null;
}

const App = () => (
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/es" element={<Index forced="es" />} />
          <Route path="/en" element={<Index forced="en" />} />
          <Route path="/privacy" element={<Legal doc="privacy" />} />
          <Route path="/terms" element={<Legal doc="terms" />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/panel/:id" element={<Panel />} />
          <Route path="/bootcamp/*" element={<Bootcamp />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
);

export default App;
