import BlogContent from "../../content/BlogPageContent.json";
import { Language } from "../../translation";

export type ArticleSection = { heading: string; text?: string[]; list?: string[] };
export type Category = "planning" | "operations" | "growth";

export interface Article {
  id: number;
  slug: string;
  published: string;
  updated?: string;
  category: Category;
  icon: string;
  title: string;
  description: string;
  tags: string[];
  intro: string;
  sections: ArticleSection[];
  tip: string;
}

export const CATEGORIES: Category[] = ["planning", "operations", "growth"];

/** Articles in a language, newest first (by publish date, then id). */
export const getArticles = (lang: Language): Article[] =>
  [...(BlogContent[lang] as Article[])].sort(
    (a, b) => b.published.localeCompare(a.published) || b.id - a.id
  );

/** Reading time in minutes (~200 words per minute, at least 1). */
export const readingMinutes = (article: Article) => {
  const words = [
    article.intro,
    article.tip,
    ...article.sections.flatMap((s) => [s.heading, ...(s.text ?? []), ...(s.list ?? [])]),
  ]
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
};

export const formatDate = (iso: string, lang: Language) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "cs" ? "cs-CZ" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
