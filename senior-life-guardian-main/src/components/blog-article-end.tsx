import { Link } from "@tanstack/react-router";
import { blogPostPath } from "@/lib/blog";
import { relatedBlogPosts } from "@/lib/blog-related";
import { formatPlanPrice, PLAN } from "@/lib/plans";

/** Cierre común de los artículos: el plan vigente y tres lecturas relacionadas. */
export function BlogArticleEnd({ slug }: { slug: string }) {
  const monthlyLabel = `$${formatPlanPrice(PLAN.monthly)}/mes`;
  const related = relatedBlogPosts(slug);

  return (
    <section className="mx-auto max-w-3xl px-6 pb-12 md:pb-16" aria-label="Sigue leyendo">
      <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
        <p className="text-lg leading-relaxed text-foreground">
          Un botón en el celular avisa a tu familia por WhatsApp, llamada y SMS.
        </p>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          Plan único desde <strong className="font-semibold text-foreground">{monthlyLabel}</strong>
          .
        </p>
        <Link to="/alarma-familiar" className="mt-4 inline-block font-semibold underline">
          Ver la alarma familiar
        </Link>
      </div>
      <div className="mt-10">
        <h2 className="text-xl font-bold text-foreground">Artículos relacionados</h2>
        <ul className="mt-4 space-y-3">
          {related.map((post) => (
            <li key={post.slug}>
              <Link to={blogPostPath(post.slug)} className="text-lg underline">
                {post.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
