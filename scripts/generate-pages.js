/**
 * Runs after `vite build` and `vite build --ssr src/entry-server.tsx`.
 * For every page in src/router/pages.json, every blog article and every
 * language it writes a static HTML file (e.g. build/en/about.html) that
 * contains:
 *   - the right <html lang>, title, description, Open Graph tags, canonical
 *     and hreflang links;
 *   - the fully rendered page content (prerendered with React), so search
 *     engines, AI crawlers and link previews see the text without running
 *     JavaScript. The app then takes over in the browser.
 * It also writes:
 *   - build/404.html      served by Netlify with a real 404 status
 *   - build/sitemap.xml   all pages and articles, languages linked with hreflang
 *   - build/_redirects    clean URLs, and old links (/about) -> /cs/about (301)
 *
 * Usage: node scripts/generate-pages.js [buildDir]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD = path.resolve(ROOT, process.argv[2] || process.env.BUILD_PATH || "build");
const SERVER_ENTRY = path.join(ROOT, "build-server", "entry-server.js");
const SITE_URL = "https://arvion.cz";
const LANGUAGES = ["cs", "en"];
const DEFAULT_LANGUAGE = "cs"; // where old, unprefixed links point
const OG_LOCALE = { cs: "cs_CZ", en: "en_US" };
const TODAY = new Date().toISOString().slice(0, 10);

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
const pages = readJson("src/router/pages.json");
const meta = readJson("src/content/PageMetaContent.json");
const blog = readJson("src/content/BlogPageContent.json");

// Strip anything a previous run added, so running the script twice is harmless.
const template = fs
  .readFileSync(path.join(BUILD, "index.html"), "utf8")
  .replace(/<link rel="(canonical|alternate)"[^>]*data-rh="true"[^>]*>/g, "")
  .replace(/<meta name="robots"[^>]*data-rh="true"[^>]*>/g, "")
  .replace(/<style data-prerendered[\s\S]*?<\/style>/g, "");
// (build/index.html itself is always written without prerendered content,
// so its <div id="root"></div> stays empty for the next run.)

const escapeAttr = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escapeText = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const localizePath = (lang, p) => (p === "/" ? `/${lang}/` : `/${lang}${p}`);
const urlFor = (lang, p) => `${SITE_URL}${localizePath(lang, p)}`;

/** Replace the content="" of a tag that matches attr="value". */
const setContent = (html, attr, value, content) => {
  const re = new RegExp(`(<meta[^>]*\\s${attr}="${value}"[^>]*\\scontent=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`Template is missing <meta ${attr}="${value}">`);
  return html.replace(re, (_, start, end) => `${start}${escapeAttr(content)}${end}`);
};

const renderHtml = ({ lang, title, description, url, links, type = "website", body = "", styles = "" }) => {
  let html = template;
  html = html.replace(/<html lang="[^"]*"/, `<html lang="${lang}"`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(title)}</title>`);
  html = setContent(html, "name", "description", description);
  html = setContent(html, "property", "og:type", type);
  html = setContent(html, "property", "og:title", title);
  html = setContent(html, "property", "og:description", description);
  html = setContent(html, "property", "og:url", url);
  html = setContent(html, "property", "og:locale", OG_LOCALE[lang]);
  html = setContent(html, "property", "og:locale:alternate", OG_LOCALE[lang === "cs" ? "en" : "cs"]);
  html = setContent(html, "property", "twitter:title", title);
  html = setContent(html, "property", "twitter:description", description);
  if (!html.includes("</head>")) throw new Error("Template is missing </head>");
  html = html.replace("</head>", () => `${links.join("")}${styles}</head>`);
  if (body) {
    if (!html.includes('<div id="root"></div>')) throw new Error('Template is missing <div id="root"></div>');
    html = html.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  }
  return html;
};

/** hreflang links; `paths` maps language -> path without the language prefix. */
const alternateLinks = (paths) => [
  ...LANGUAGES.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${urlFor(l, paths[l])}" data-rh="true" />`
  ),
  `<link rel="alternate" hreflang="x-default" href="${SITE_URL}/" data-rh="true" />`,
];

const fileFor = (lang, p) => (p === "/" ? `${lang}/index.html` : `${lang}${p}.html`);

const write = (relative, content) => {
  const file = path.join(BUILD, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

// Everything that gets its own URL in each language.
const entries = [
  ...pages.map((page) => {
    if (!meta[page.key]) throw new Error(`No entry for "${page.key}" in PageMetaContent.json`);
    return {
      paths: Object.fromEntries(LANGUAGES.map((l) => [l, page.path])),
      texts: meta[page.key],
      noIndex: Boolean(page.noIndex),
      type: "website",
      lastmod: TODAY,
    };
  }),
  ...blog[LANGUAGES[0]].map((article) => {
    const byLang = Object.fromEntries(
      LANGUAGES.map((l) => {
        const a = blog[l].find((x) => x.id === article.id);
        if (!a) throw new Error(`Blog article ${article.id} is missing in "${l}"`);
        return [l, a];
      })
    );
    return {
      paths: Object.fromEntries(LANGUAGES.map((l) => [l, `/blog/${byLang[l].slug}`])),
      texts: Object.fromEntries(
        LANGUAGES.map((l) => [l, { title: `${byLang[l].title} | Arvion`, description: byLang[l].description }])
      ),
      noIndex: false,
      type: "article",
      lastmod: article.updated ?? article.published,
    };
  }),
];

// The prerenderer built by `vite build --ssr src/entry-server.tsx`.
if (!fs.existsSync(SERVER_ENTRY)) {
  throw new Error(`Missing ${path.relative(ROOT, SERVER_ENTRY)}: run "npm run build" (it builds the prerenderer first).`);
}
const { render } = await import(pathToFileURL(SERVER_ENTRY).href);

let written = 0;

// 1. One prerendered HTML file per page/article and language.
for (const entry of entries) {
  for (const lang of LANGUAGES) {
    const urlPath = localizePath(lang, entry.paths[lang]);
    const url = `${SITE_URL}${urlPath}`;
    const links = entry.noIndex
      ? [`<meta name="robots" content="noindex, follow" data-rh="true" />`]
      : [`<link rel="canonical" href="${url}" data-rh="true" />`, ...alternateLinks(entry.paths)];
    const { html: body, styles } = await render(urlPath, lang);
    if (!body.includes("<h1")) throw new Error(`Prerendered ${urlPath} has no <h1>; did the page render?`);
    write(fileFor(lang, entry.paths[lang]), renderHtml({ lang, ...entry.texts[lang], url, links, type: entry.type, body, styles }));
    written++;
  }
}

// 2. The bare domain: the app sends visitors to /cs/ or /en/ by preference.
//    It is the hreflang x-default; English metadata for link previews.
write(
  "index.html",
  renderHtml({
    lang: "en",
    ...meta.home.en,
    url: `${SITE_URL}/`,
    links: alternateLinks({ cs: "/", en: "/" }),
  })
);

// 3. Netlify serves 404.html with a real 404 status for any unknown URL (in
//    either language), so it is not prerendered: the app renders the 404 page
//    in the visitor's language.
write(
  "404.html",
  renderHtml({
    lang: "en",
    ...meta.notFound.en,
    url: `${SITE_URL}/`,
    links: [`<meta name="robots" content="noindex" data-rh="true" />`],
  })
);

// 4. Sitemap with every indexable URL, languages linked to each other.
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries
    .filter((e) => !e.noIndex)
    .flatMap((entry) =>
      LANGUAGES.map((lang) =>
        [
          "  <url>",
          `    <loc>${urlFor(lang, entry.paths[lang])}</loc>`,
          ...LANGUAGES.map(
            (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlFor(l, entry.paths[l])}" />`
          ),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />`,
          `    <lastmod>${entry.lastmod}</lastmod>`,
          "  </url>",
        ].join("\n")
      )
    ),
  "</urlset>",
  "",
].join("\n");
write("sitemap.xml", sitemap);

// 5. Netlify rules. Explicit rewrites make /en/about serve en/about.html
//    whatever the site's "pretty URLs" setting is. Old links get a 301.
//    No catch-all: unknown paths fall through to 404.html with status 404.
const redirects = [
  "# Generated by scripts/generate-pages.js - do not edit by hand.",
  "",
  "# Pages in each language (Netlify matches with and without a trailing slash;",
  "# /cs/ and /en/ are served from cs/index.html and en/index.html directly)",
  ...entries.flatMap((entry) =>
    LANGUAGES.filter((lang) => entry.paths[lang] !== "/").map(
      (lang) => `${localizePath(lang, entry.paths[lang])}  /${fileFor(lang, entry.paths[lang])}  200`
    )
  ),
  "",
  "# Old links from before language prefixes",
  `/home  /${DEFAULT_LANGUAGE}/  301`,
  ...pages.filter((p) => p.path !== "/").map((p) => `${p.path}  /${DEFAULT_LANGUAGE}${p.path}  301`),
  "",
].join("\n");
write("_redirects", redirects);

console.log(
  `generate-pages: prerendered ${written} pages, wrote index.html, 404.html, sitemap.xml and _redirects to ${path.relative(ROOT, BUILD) || BUILD}`
);
