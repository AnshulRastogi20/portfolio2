import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

/**
 * The built file already holds the page (scripts/prerender.mjs) and says which one in data-page. When it is the page at this address, React
 * takes over what is on screen. Otherwise (an app-only page, the 404 file, npm run dev) it draws the page itself.
 */
const root = document.getElementById("root")!;
if (root.dataset.page === (window.location.pathname.replace(/\/+$/, "") || "/")) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
