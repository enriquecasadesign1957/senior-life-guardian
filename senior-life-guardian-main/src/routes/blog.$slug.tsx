import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-layout";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { BlogArticleEnd } from "@/components/blog-article-end";
import { archivedArticleHead } from "@/lib/archived-article-head";
import { getArchivedBlogArticle, type ArchivedBlogArticle } from "@/lib/archived-blog";
import { articlePublishedTime, formatBlogDate } from "@/lib/blog";
import { PRODUCTION_SITE_URL } from "@/lib/app-url";
import { SENIOR_SAFE_WHATSAPP_COMMERCIAL_E164 } from "@/lib/twilio";
import { isInternational } from "@/lib/market";
import { PLAN, formatPlanPrice } from "@/lib/plans";
import {
  SEO_OG_IMAGE,
  SEO_OG_IMAGE_HEIGHT,
  SEO_OG_IMAGE_WIDTH,
  blogArticleJsonLd,
  breadcrumbJsonLd,
  buildPublicPageMeta,
  jsonLdHeadScript,
} from "@/lib/seo";

const ARCHIVED_COVER_WIDTH = 1536;
const ARCHIVED_COVER_HEIGHT = 1024;

export const Route = createFileRoute("/blog/$slug")({
  beforeLoad: ({ params, matches }) => {
    // Root head reads the match list from before notFound() updates the store.
    if (isInternational || !getArchivedBlogArticle(params.slug)) {
      const leaf = matches[matches.length - 1];
      if (leaf) leaf.status = "notFound";
      throw notFound();
    }
  },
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
    const headCopy = archivedArticleHead(article.slug);
    const page = buildPublicPageMeta({
      title: headCopy?.title ?? article.title,
      description: headCopy?.description ?? article.description,
      pathname,
      ogType: "article",
    });
    const cover = article.image ? `${PRODUCTION_SITE_URL}${article.image}` : "";
    const meta = cover
      ? [
          ...page.meta.filter(
            (item) =>
              !("property" in item && item.property?.startsWith("og:image")) &&
              !("name" in item && item.name === "twitter:image"),
          ),
          { property: "og:image", content: cover },
          { property: "og:image:width", content: String(ARCHIVED_COVER_WIDTH) },
          { property: "og:image:height", content: String(ARCHIVED_COVER_HEIGHT) },
          { property: "og:image:alt", content: article.title },
          { name: "twitter:image", content: cover },
        ]
      : page.meta;
    return {
      ...page,
      meta: article.publishedAt
        ? [
            ...meta,
            {
              property: "article:published_time",
              content: articlePublishedTime(article.publishedAt),
            },
          ]
        : meta,
      scripts: [
        jsonLdHeadScript(
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: article.title, path: pathname },
          ]),
        ),
        jsonLdHeadScript(
          articleJsonLd(article, {
            title: headCopy?.title,
            description: headCopy?.description,
          }),
        ),
      ],
    };
  },
  notFoundComponent: SoroArticleNotFound,
  component: SoroArticlePage,
});

function articleJsonLd(
  article: ArchivedBlogArticle,
  headCopy?: { title?: string; description?: string },
) {
  const cover = article.image ? `${PRODUCTION_SITE_URL}${article.image}` : SEO_OG_IMAGE;
  return blogArticleJsonLd({
    title: headCopy?.title ?? article.title,
    description: headCopy?.description ?? article.description,
    pathname: `/blog/${article.slug}`,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    imageUrl: cover,
    imageWidth: article.image ? ARCHIVED_COVER_WIDTH : Number(SEO_OG_IMAGE_WIDTH),
    imageHeight: article.image ? ARCHIVED_COVER_HEIGHT : Number(SEO_OG_IMAGE_HEIGHT),
  });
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

/** Mismo formato que el correo de instalación. El número vive en twilio.ts. */
function commercialWhatsAppLabel(): string {
  const digits = SENIOR_SAFE_WHATSAPP_COMMERCIAL_E164.replace(/\D/g, "");
  if (digits.startsWith("569") && digits.length >= 11) {
    return `+56 9 ${digits.slice(3, 7)} ${digits.slice(7)}`;
  }
  return digits ? `+${digits}` : "";
}

function SoroArticlePage() {
  const { article } = Route.useLoaderData();
  const contentHtml = article.contentHtml.replaceAll(
    "{{WHATSAPP_COMMERCIAL}}",
    commercialWhatsAppLabel(),
  );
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
                alt={article.title}
                width={ARCHIVED_COVER_WIDTH}
                height={ARCHIVED_COVER_HEIGHT}
                fetchPriority="high"
                decoding="async"
                className="mt-8 w-full rounded-3xl border border-border object-cover"
              />
            </div>
          ) : null}
          <div className="mx-auto max-w-3xl px-6 py-12 md:py-16 [&_a]:underline [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-foreground [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-foreground [&_li]:mt-2 [&_ol]:mt-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-5 [&_p]:text-lg [&_p]:leading-relaxed [&_p]:text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:mt-5 [&_ul]:list-disc [&_ul]:pl-6">
            <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
            {article.slug === "teleasistencia-adultos-mayores-chile" ? (
              <section>
                <h2>Precio del plan</h2>
                <p>
                  {`El Plan Único cuesta $${formatPlanPrice(PLAN.monthly)} al mes o $${formatPlanPrice(PLAN.yearly)} al año (${PLAN.yearlySavingsLabel.toLowerCase()}).`}
                </p>
              </section>
            ) : null}
          </div>
          <BlogArticleEnd slug={article.slug} />
        </article>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
