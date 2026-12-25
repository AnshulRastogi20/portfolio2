import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, type ReactNode } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Layout } from "@/components/Layout";
import { TestShopNote } from "@/components/TestShopNote";
import { Tracking } from "@/tracking";
import { MOVED } from "@/lib/pages";
import { Page, ROUTE_PATHS } from "@/lib/routes";
import Home from "./pages/Home";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 } } });

/**
 * Signing in is for the dashboard alone. Around the whole site it made React throw away each built page and draw it again: its answer
 * arrives while the page is being taken over. It also brought the database code to every visitor.
 */
const Auth = lazy(() => import("@/hooks/useAuth").then((m) => ({ default: m.AuthProvider })));
const isAdmin = (path: string) => path.startsWith("/admin");

const pageRoute = (path: (typeof ROUTE_PATHS)[number]) => {
  const Here = Page[path];
  return <Route key={path} path={path} element={<Here />} />;
};

/** Everything inside the router. The build renders the same tree to text (entry-server.tsx); tracking exists only in a browser. */
export const Site = () => (
  <>
    {typeof window === "undefined" ? null : <Tracking />}
    {typeof window === "undefined" ? null : <TestShopNote />}
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        {ROUTE_PATHS.filter((path) => !isAdmin(path)).map(pageRoute)}
        <Route element={<Auth><Outlet /></Auth>}>{ROUTE_PATHS.filter(isAdmin).map(pageRoute)}</Route>
        {Object.entries(MOVED).map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
      </Route>
    </Routes>
  </>
);

export const Providers = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <Sonner position="top-center" />
    {children}
  </QueryClientProvider>
);

const App = () => (
  <Providers>
    <BrowserRouter>
      <Site />
    </BrowserRouter>
  </Providers>
);

export default App;
