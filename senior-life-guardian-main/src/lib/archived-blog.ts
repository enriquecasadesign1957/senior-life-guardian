import articles from "@/content/archived-blog-articles.json";
import { normalizeBlogSlug } from "@/lib/soro-html";

export type ArchivedBlogArticle = {
  slug: string;
  title: string;
  excerpt: string;
  description: string;
  contentHtml: string;
  publishedAt: string;
  updatedAt?: string;
  image: string;
};

const archivedArticles = articles as ArchivedBlogArticle[];

const bySlug = new Map(archivedArticles.map((article) => [article.slug, article]));

/** Artículos ya publicados, guardados en el repositorio. Más recientes primero. */
export function getArchivedBlogArticles(): ArchivedBlogArticle[] {
  return archivedArticles;
}

export function getArchivedBlogArticle(slug: string): ArchivedBlogArticle | undefined {
  const normalized = normalizeBlogSlug(slug);
  if (!normalized) return undefined;
  return bySlug.get(normalized);
}
