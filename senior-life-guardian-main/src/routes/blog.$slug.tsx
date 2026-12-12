import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-layout";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { getArchivedBlogArticle, type ArchivedBlogArticle } from "@/lib/archived-blog";
import { blogPostUrl, formatBlogDate } from "@/lib/blog";
import { PRODUCTION_SITE_URL } from "@/lib/app-url";
import { breadcrumbJsonLd, buildPublicPageMeta, jsonLdHeadScript } from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const article = getArchivedBlogArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => {
    const article = loaderData?.article;
    if (!article) {
      return {
        meta: [
          { title: "Artículo no encontrado — Senior Safe" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const pathname = `/blog/${article.slug}`;
    const page = buildPublicPageMeta({
      title: article.title,
      description: article.description,
      pathname,
      ogType: "article",
    });
    return {
      ...page,
      scripts: [
        jsonLdHeadScript(
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: article.title, path: pathname },
          ]),
        ),
        jsonLdHeadScript(articleJsonLd(article)),
      ],
    };
  },
  notFoundComponent: SoroArticleNotFound,
  component: SoroArticlePage,
});

function articleJsonLd(article: ArchivedBlogArticle) {
  const image = article.image ? `${PRODUCTION_SITE_URL}${article.image}` : "";
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    ...(image ? { image } : {}),
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    inLanguage: "es-CL",
    mainEntityOfPage: blogPostUrl(article.slug),
  };
}

function SoroArticleNotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto flex max-w-3xl flex-col items-start justify-center px-6 py-24">
        <h1 className="text-3xl font-bold text-foreground">Artículo no encontrado</h1>
        <p className="mt-3 text-muted-foreground">Ese artículo no está publicado.</p>
        <Link to="/blog" className="mt-6 text-sm font-semibold underline">
          Volver al blog
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

function SoroArticlePage() {
  const { article } = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <article>
          <header className="border-b border-border bg-background">
            <div className="mx-auto max-w-3xl px-6 py-12 md:py-16">
              <Link
                to="/blog"
                className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Volver al blog
              </Link>
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
                {article.title}
              </h1>
              {article.excerpt ? (
                <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                  {article.excerpt}
                </p>
              ) : null}
              {article.publishedAt ? (
                <time
                  dateTime={article.publishedAt}
                  className="mt-6 block text-sm text-muted-foreground"
                >
                  {formatBlogDate(article.publishedAt)}
                </time>
              ) : null}
            </div>
          </header>
          {article.image ? (
            <div className="mx-auto max-w-3xl px-6">
              <img
                src={article.image}
                alt=""
                className="mt-8 w-full rounded-3xl border border-border object-cover"
              />
            </div>
          ) : null}
          <div
            className="mx-auto max-w-3xl px-6 py-12 md:py-16 [&_a]:underline [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-foreground [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-foreground [&_li]:mt-2 [&_ol]:mt-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-5 [&_p]:text-lg [&_p]:leading-relaxed [&_p]:text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:mt-5 [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: article.contentHtml }}
          />
        </article>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
