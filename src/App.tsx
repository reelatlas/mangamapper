import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Suspense, lazy } from "react";
import Index from "./pages/Index";

// Route-level code splitting. Index stays eager -- it is the landing route,
// so deferring it would only add a fallback flash. Everything else loads on
// navigation, which keeps the initial bundle to the home view plus vendor.
//
// V1 has no accounts and no library (RM58 call 2, Sean 2026-12-12): the sign-in
// and library pages (pages/Auth.tsx, pages/Library.tsx, hooks/useAuth.tsx,
// components/library/) stay in the repo, imported by nothing the build reaches,
// so /auth and /library answer as any unknown address does.
const AnimeDetail = lazy(() => import("./pages/AnimeDetail"));
const About = lazy(() => import("./pages/About"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      // one retry layer (RM57 call 1): the Supabase client already retries a failed request
      retry: false,
    },
  },
});

// Deliberately minimal: a spinner that appears for a few hundred milliseconds
// reads as jank. The background matches the shell so a fast chunk load looks
// like nothing happened at all.
const RouteFallback = () => <div className="min-h-screen bg-background" />;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <MotionConfig reducedMotion="user">
        <Sonner />
        <BrowserRouter>
          <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/anime/:id" element={<AnimeDetail />} />
              <Route path="/about" element={<About />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </ErrorBoundary>
        </BrowserRouter>
    </MotionConfig>
  </QueryClientProvider>
);

export default App;
