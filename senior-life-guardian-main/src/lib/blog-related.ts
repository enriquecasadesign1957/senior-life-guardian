import { getArchivedBlogArticle } from "@/lib/archived-blog";
import { getBlogPost } from "@/lib/blog";
import { relatedBlogSlugs } from "@/lib/blog-related-slugs";

export type RelatedBlogPost = {
  slug: string;
  title: string;
};

export function relatedBlogPosts(slug: string): RelatedBlogPost[] {
  const related = relatedBlogSlugs(slug);
  return related.flatMap((relatedSlug) => {
    const archived = getArchivedBlogArticle(relatedSlug);
    if (archived) return [{ slug: archived.slug, title: archived.title }];
    const post = getBlogPost(relatedSlug);
    if (post) return [{ slug: post.slug, title: post.title }];
    return [];
  });
}
