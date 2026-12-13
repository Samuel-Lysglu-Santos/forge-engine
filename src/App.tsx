import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

const Bible = lazy(() => import("./pages/Bible.tsx"));
const VTT = lazy(() => import("./pages/VTT.tsx"));
const Campaign2D = lazy(() => import("./pages/Campaign2D.tsx"));
const World3D = lazy(() => import("./pages/World3D.tsx"));
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<div role="status" className="min-h-screen grid place-items-center">Carregando…</div>}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/biblia" element={<Bible />} />
          <Route path="/vtt" element={<VTT />} />
          <Route path="/campanha" element={<Campaign2D />} />
          <Route path="/mundo" element={<World3D />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
