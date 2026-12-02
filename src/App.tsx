import { ReactNode, StrictMode } from "react";
import { I18nextProvider } from "react-i18next";
import { HelmetProvider } from "react-helmet-async";
import i18n from "./translation";
import { Styles } from "./styles/styles";
import Router from "./router";

/**
 * The app without its router, shared by the browser entry (src/index.tsx,
 * BrowserRouter) and the build-time prerenderer (src/entry-server.tsx,
 * StaticRouter).
 */
export const AppShell = ({
  router: RouterProvider,
  helmetContext,
}: {
  router: (props: { children: ReactNode }) => JSX.Element;
  helmetContext?: object;
}) => (
  <StrictMode>
    <HelmetProvider context={helmetContext}>
      <I18nextProvider i18n={i18n}>
        <Styles />
        <RouterProvider>
          <Router />
        </RouterProvider>
      </I18nextProvider>
    </HelmetProvider>
  </StrictMode>
);
