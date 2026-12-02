import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import About from "./pages/About";
import BeeSchool from "./pages/BeeSchool";
import BeeSchool2027 from "./pages/BeeSchool2027";
import SwarmCalls from "./pages/SwarmCalls";
import ThankYou from "./pages/ThankYou";
import NotFound from "./pages/NotFound";
import GoatCounterTracker from "./components/GoatCounterTracker";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <GoatCounterTracker />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
          <Route path="/bee-school" element={<BeeSchool />} />
          <Route path="/bee-school-2027" element={<BeeSchool2027 />} />
          <Route path="/swarm-calls" element={<SwarmCalls />} />
          <Route path="/thank-you" element={<ThankYou />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
