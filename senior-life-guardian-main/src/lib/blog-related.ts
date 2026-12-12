import { getArchivedBlogArticle } from "@/lib/archived-blog";
import { BLOG_POSTS, getBlogPost } from "@/lib/blog";
import { relatedBlogSlugs } from "@/lib/blog-related-slugs";
import { isInternational } from "@/lib/market";

export type RelatedBlogPost = {
  slug: string;
  title: string;
};

export function relatedBlogPosts(slug: string): RelatedBlogPost[] {
  if (isInternational) {
    return BLOG_POSTS.filter((post) => post.slug !== slug)
      .slice(0, 3)
      .map((post) => ({ slug: post.slug, title: post.title }));
  }
  const related = relatedBlogSlugs(slug);
  return related.flatMap((relatedSlug) => {
    const archived = getArchivedBlogArticle(relatedSlug);
    if (archived) return [{ slug: archived.slug, title: archived.title }];
    const post = getBlogPost(relatedSlug);
    if (post) return [{ slug: post.slug, title: post.title }];
    return [];
  });
}
