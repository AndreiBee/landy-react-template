import { ComponentType, lazy, LazyExoticComponent } from "react";
import routes from "./config";
import { stripLanguage } from "../common/utils/localize";

type PageModule = { default: ComponentType };

// Vite bundles each page as its own chunk; this maps "Home" -> loader.
const loaders = import.meta.glob<PageModule>("../pages/*/index.tsx");

const resolved: Record<string, ComponentType> = {};
const lazies: Record<string, LazyExoticComponent<ComponentType>> = {};

const loaderFor = (name: string) => {
  const loader = loaders[`../pages/${name}/index.tsx`];
  if (!loader) throw new Error(`Page component "${name}" not found in src/pages`);
  return loader;
};

/**
 * The component for a page. If it was preloaded it is returned directly
 * (renders without suspending); otherwise a lazily loaded version.
 */
export const getPage = (name: string): ComponentType =>
  resolved[name] ?? (lazies[name] ??= lazy(loaderFor(name)));

/** Load a page's code ahead of rendering, so the first render doesn't suspend. */
export const preloadPage = async (name: string) => {
  if (!resolved[name]) resolved[name] = (await loaderFor(name)()).default;
};

/** Which page component a URL shows (used to preload it before the first render). */
export const pageNameForPath = (pathname: string): string => {
  const path = stripLanguage(pathname).replace(/\/+$/, "") || "/";
  if (/^\/blog\/[^/]+$/.test(path)) return "BlogArticle";
  return routes.find((route) => route.path === path)?.component ?? "NotFound";
};
