import { useEffect } from "react";
import { Link } from "react-router-dom";
import { BtnArrow } from "@/components/motion";

const NotFound = () => {
  useEffect(() => {
    document.title = "Page not found | Sight of Anshul";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.append(robots);
    return () => robots.remove();
  }, []);
  return (
    <section className="p-2 sm:p-3">
      <div className="panel on-teal grid min-h-[calc(100svh-1.5rem)] place-items-center px-5 text-center">
        <div>
          <h1 className="t-hero">
            <span className="relative z-10 block">This page</span>
            <span className="behind-line block text-brand">wandered off.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[40ch] text-lg text-muted-foreground">It happens to the best of us. The address may be old, or have a typo in it.</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <Link to="/" className="btn btn-main">
              Take me home <BtnArrow />
            </Link>
            <Link to="/products" className="link py-2 font-semibold">
              See the products
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
