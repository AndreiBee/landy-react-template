import { ReactNode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// Self-hosted font (bundled with the site, no request to Google's servers).
import "@fontsource-variable/plus-jakarta-sans/wght.css";

import { AppShell } from "./App";
import { pageNameForPath, preloadPage } from "./router/pageLoader";
import { setRevealAnimation } from "./components/ui/Reveal";

/** Removes styles the prerenderer inlined, once React has drawn the page
 *  (styled-components then provides its own). */
const DropPrerenderedStyles = () => {
  useEffect(() => {
    document.querySelectorAll("style[data-prerendered]").forEach((el) => el.remove());
  }, []);
  return null;
};

const BrowserRouterProvider = ({ children }: { children: ReactNode }) => (
  <BrowserRouter>
    <DropPrerenderedStyles />
    {children}
  </BrowserRouter>
);

const start = async () => {
  const container = document.getElementById("root") as HTMLElement;
  // Pages are prerendered at build time (scripts/generate-pages.js), so the
  // HTML already shows the content. Don't fade it in again on first load.
  const prerendered = container.hasChildNodes();
  if (prerendered) setRevealAnimation(false);

  // Load the current page's code first, so React replaces the prerendered
  // HTML in one step instead of briefly showing an empty page.
  try {
    await preloadPage(pageNameForPath(window.location.pathname));
  } catch {
    // Fall back to lazy loading; the page still renders.
  }

  createRoot(container).render(<AppShell router={BrowserRouterProvider} />);
};

start();
