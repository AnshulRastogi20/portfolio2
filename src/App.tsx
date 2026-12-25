import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { AuthProvider } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { Tracking } from "@/tracking";
import { MOVED } from "@/lib/pages";
import { Page, ROUTE_PATHS } from "@/lib/routes";
import Home from "./pages/Home";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 } } });

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <Sonner position="top-center" />
      <BrowserRouter>
        <Tracking />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            {ROUTE_PATHS.map((path) => {
              const Here = Page[path];
              return <Route key={path} path={path} element={<Here />} />;
            })}
            {Object.entries(MOVED).map(([from, to]) => (
              <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
