import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PageMetaContent from "../../content/PageMetaContent.json";
import routes from "../../router/config";
import { getLanguage, Language, SUPPORTED_LANGUAGES } from "../../translation";
import { localizePath } from "../../common/utils/localize";

// Keep this in sync with scripts/generate-pages.js, which writes the same
// tags into the static HTML of each page at build time.
export const SITE_URL = "https://arvion.cz";

export type PageKey = keyof typeof PageMetaContent;

interface PageMetaProps {
  /** A page from PageMetaContent.json ... */
  page?: PageKey;
  /** ... or explicit values (e.g. a blog article). */
  title?: string;
  description?: string;
  /** Path without language prefix for each language, e.g. { en: "/blog/x", cs: "/blog/y" }. */
  paths?: Record<Language, string>;
  type?: "website" | "article";
  noIndex?: boolean;
}

const PageMeta = ({ page, title: titleProp, description: descProp, paths, type = "website", noIndex = false }: PageMetaProps) => {
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const lang = getLanguage(i18n.language);
  const texts = page ? PageMetaContent[page][lang] : undefined;
  const title = titleProp ?? texts?.title ?? "Arvion";
  const description = descProp ?? texts?.description ?? "";
  const route = page ? routes.find((r) => r.key === page) : undefined;
  const pathFor = (l: Language) => paths?.[l] ?? route?.path;
  const urlFor = (l: Language) => {
    const path = pathFor(l);
    return path ? `${SITE_URL}${localizePath(l, path)}` : `${SITE_URL}${pathname}`;
  };
  const url = urlFor(lang);
  const indexable = !noIndex && !route?.noIndex && Boolean(pathFor(lang));

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {indexable ? (
        <link rel="canonical" href={url} />
      ) : (
        <meta name="robots" content="noindex, follow" />
      )}
      {indexable &&
        SUPPORTED_LANGUAGES.map((l) => (
          <link key={l} rel="alternate" hrefLang={l} href={urlFor(l)} />
        ))}
      {indexable && <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/`} />}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={lang === "cs" ? "cs_CZ" : "en_US"} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
    </Helmet>
  );
};

export default PageMeta;
