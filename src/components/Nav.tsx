import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { prefetchRoute } from "@/lib/routes";
import { Lockup } from "./Brand";

const LINKS = [
  { to: "/products", label: "Products" },
  { to: "/work", label: "Work" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/courses", label: "Free course" },
];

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
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <a href="#main" className="btn btn-main btn-sm absolute left-4 top-2 z-10 -translate-y-20 focus:translate-y-0">
        Skip to the page
      </a>
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Sight of Anshul, home" className="-my-2 py-2">
          <Lockup className="text-[1.15rem]" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {LINKS.slice(1).map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onMouseEnter={() => prefetchRoute(l.to)}
              onFocus={() => prefetchRoute(l.to)}
              className={({ isActive }) => `py-2 text-[0.95rem] font-medium ${isActive ? "link" : "text-foreground/75 hover:text-foreground"}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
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
            className="-mr-2.5 grid h-11 w-11 place-items-center md:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-background md:hidden">
          <ul className="wrap py-6">
            {[...LINKS, { to: "/reviews", label: "Reviews" }, { to: "/contact", label: "Contact" }].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="block py-3 font-display text-[1.75rem] font-semibold leading-tight">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
};
