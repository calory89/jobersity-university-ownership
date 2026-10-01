import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import Index from "./pages/Index";
import Legal from "./pages/Legal";
import Admin from "./pages/Admin";
import Panel from "./pages/Panel";

const queryClient = new QueryClient();

// El WordPress antiguo del bootcamp vive en bootcamp.jobersity.com (servidor Raiola)
const BOOTCAMP_URL = "https://bootcamp.jobersity.com/";

function Bootcamp() {
  useEffect(() => {
    window.location.replace(BOOTCAMP_URL + window.location.pathname.replace(/^\/bootcamp\/?/, ""));
  }, []);
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
