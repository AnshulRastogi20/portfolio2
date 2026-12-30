import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/** Every route except Home is its own chunk, so a first visit loads only what it opens. */
const loaders = {
  "/products": () => import("@/pages/Products"),
  "/one-chat": () => import("@/pages/OneChat"),
  "/ai-product": () => import("@/pages/AiProduct"),
  "/reel-factory": () => import("@/pages/ReelFactory"),
  "/comment-to-customer": () => import("@/pages/CommentToCustomer"),
  "/zero-to-50": () => import("@/pages/ZeroTo50"),
  "/ads-with-claude": () => import("@/pages/ClaudeCampaigns"),
  "/business-pack": () => import("@/pages/BusinessPack"),
  "/live-call": () => import("@/pages/LiveCall"),
  "/ads-call": () => import("@/pages/KitCall"),
  "/work": () => import("@/pages/Work"),
  "/skills": () => import("@/pages/Skills"),
  "/services": () => import("@/pages/Services"),
  "/achievements": () => import("@/pages/Achievements"),
  "/now": () => import("@/pages/Now"),
  "/careers": () => import("@/pages/Careers"),
  "/about": () => import("@/pages/About"),
  "/blog": () => import("@/pages/Blog"),
  "/blog/:slug": () => import("@/pages/BlogPost"),
  "/newsletter": () => import("@/pages/Newsletter"),
  "/workbook": () => import("@/pages/Workbook"),
  "/buy/:id": () => import("@/pages/Buy"),
  "/order": () => import("@/pages/Order"),
  "/privacy": () => import("@/pages/Privacy"),
  "/unsubscribe": () => import("@/pages/Unsubscribe"),
  "/terms": () => import("@/pages/Terms"),
  "/refund-policy": () => import("@/pages/RefundPolicy"),
  "/delivery": () => import("@/pages/Delivery"),
  "/courses": () => import("@/pages/Courses"),
  "/coaching": () => import("@/pages/Coaching"),
  "/contact": () => import("@/pages/Contact"),
  "/resume": () => import("@/pages/Resume"),
  "/reviews": () => import("@/pages/Reviews"),
  "/reviews/:id": () => import("@/pages/ReviewDetail"),
  "/admin/login": () => import("@/pages/AdminLogin"),
  "/admin": () => import("@/pages/Admin"),
  "*": () => import("@/pages/NotFound"),
} as const;

export type RoutePath = keyof typeof loaders;

export const Page = Object.fromEntries(Object.entries(loaders).map(([path, load]) => [path, lazy(load)])) as unknown as Record<
  RoutePath,
  LazyExoticComponent<ComponentType>
>;

/** Loads a page's code before the click lands. Called on hover and focus in the navbar. */
const warmed = new Set<string>();
export const prefetchRoute = (path: string) => {
  const load = loaders[path as RoutePath];
  if (!load || warmed.has(path)) return;
  warmed.add(path);
  void load();
};

/** Every route in the table above, for anything that has to cover them all (the tracking test, the sitemap). */
export const ROUTE_PATHS = Object.keys(loaders) as RoutePath[];
