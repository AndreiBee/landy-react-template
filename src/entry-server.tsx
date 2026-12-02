/**
 * Build-time renderer. `vite build --ssr src/entry-server.tsx` compiles this
 * for Node; scripts/generate-pages.js calls render() for every page and
 * language and writes the HTML into the static files, so search engines and
 * link previews see the full content without running JavaScript.
 */
import { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { ServerStyleSheet } from "styled-components";
import { AppShell } from "./App";
import i18n, { Language } from "./translation";
import { pageNameForPath, preloadPage } from "./router/pageLoader";

export { default as blog } from "./content/BlogPageContent.json";

export const render = async (url: string, lang: Language) => {
  await i18n.changeLanguage(lang);
  await preloadPage(pageNameForPath(url));

  const StaticRouterProvider = ({ children }: { children: ReactNode }) => (
    <StaticRouter location={url}>{children}</StaticRouter>
  );

  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(sheet.collectStyles(<AppShell router={StaticRouterProvider} />));
    const styles = sheet.getStyleTags().replace(/<style /g, "<style data-prerendered ");
    return { html, styles };
  } finally {
    sheet.seal();
  }
};
