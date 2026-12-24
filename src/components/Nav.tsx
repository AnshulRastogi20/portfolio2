import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { prefetchRoute } from "@/lib/routes";
import { Lockup } from "./Brand";
import { BtnArrow } from "./motion";

const LINKS = [
  { to: "/work", label: "Work" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/courses", label: "Free course" },
];
const MENU = [{ to: "/products", label: "Products" }, ...LINKS, { to: "/reviews", label: "Reviews" }, { to: "/contact", label: "Contact" }];

/** The bar floats over the page. It takes no room in the layout: pages start under it (Layout adds the space). */
export const Nav = () => {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <a href="#main" className="btn btn-main btn-sm absolute left-5 top-5 z-10 -translate-y-28 focus:translate-y-0">
        Skip to the page
      </a>
      <div className="relative z-10 mx-auto flex h-[60px] max-w-[1080px] items-center justify-between gap-4 rounded-full bg-background pl-5 pr-2 shadow-[0_12px_40px_-16px_hsl(30_30%_8%/0.45)] sm:pl-6">
        <Link to="/" aria-label="Sight of Anshul, home" className="-my-2 py-2">
          <Lockup className="text-[1.1rem]" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onMouseEnter={() => prefetchRoute(l.to)}
              onFocus={() => prefetchRoute(l.to)}
              className={({ isActive }) => `rounded-full px-4 py-2.5 text-[0.95rem] font-medium transition-colors duration-300 ${isActive ? "bg-paper" : "text-foreground/75 hover:bg-paper hover:text-foreground"}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link to="/products" onMouseEnter={() => prefetchRoute("/products")} className="btn btn-main btn-sm">
            Products
          </Link>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Close the menu" : "Open the menu"}
            className="grid h-11 w-11 place-items-center rounded-full md:hidden"
          >
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span className={`absolute left-0 top-0 h-[2px] w-5 rounded bg-foreground transition-transform duration-500 [transition-timing-function:var(--ease)] ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-[2px] w-5 rounded bg-foreground transition-transform duration-500 [transition-timing-function:var(--ease)] ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="on-plum fixed inset-0 overflow-y-auto px-7 pb-10 pt-28 md:hidden">
          <ul>
            {MENU.map((l, i) => (
              <li key={l.to} className="menu-item" style={{ "--i": i } as React.CSSProperties}>
                <Link to={l.to} className="block py-2.5 font-display text-[2.4rem] font-semibold leading-tight">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/products" className="btn btn-main mt-8">
            See the products <BtnArrow />
          </Link>
        </nav>
      )}
    </header>
  );
};
