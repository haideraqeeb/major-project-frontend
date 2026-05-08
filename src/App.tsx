import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import Landing from "@/pages/Index";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Templates from "@/pages/Templates";
import TemplateNew from "@/pages/TemplateNew";
import TemplateDetail from "@/pages/TemplateDetail";
import Conversations from "@/pages/Conversations";
import ConversationNew from "@/pages/ConversationNew";
import ConversationDetail from "@/pages/ConversationDetail";
import Extractions from "@/pages/Extractions";
import ExtractionNew from "@/pages/ExtractionNew";
import ExtractionDetail from "@/pages/ExtractionDetail";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route
              element={
                <RequireAuth>
                  <AppLayout />
                </RequireAuth>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/templates" element={<Templates />} />
              <Route path="/templates/new" element={<TemplateNew />} />
              <Route path="/templates/:id" element={<TemplateDetail />} />
              <Route path="/conversations" element={<Conversations />} />
              <Route path="/conversations/new" element={<ConversationNew />} />
              <Route path="/conversations/:id" element={<ConversationDetail />} />
              <Route path="/extractions" element={<Extractions />} />
              <Route path="/extractions/new" element={<ExtractionNew />} />
              <Route path="/extractions/:id" element={<ExtractionDetail />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
