import { normalizeBlogSlug } from "./soro-html.ts";

/** Dominio canónico de Chile. El Worker de .com pasa su propio origen. */
export const CHILE_CANONICAL_ORIGIN = "https://alarmaseniorsafe.cl";

/**
 * 301 de /blog?post=<slug> a la URL final del artículo.
 * Solo GET y HEAD, y solo si el slug está publicado en el sitio.
 * La dirección es absoluta, así www y http llegan en un solo salto.
 */
/**
 * Un slug archivado existe en Chile. En el build internacional esas páginas
 * responden 404, así que el 301 solo puede apuntar a un artículo editorial.
 */
export function legacyBlogSlugExists(
  slug: string,
  options: {
    international: boolean;
    isArchived: (slug: string) => boolean;
    isEditorial: (slug: string) => boolean;
  },
): boolean {
  if (options.isEditorial(slug)) return true;
  if (options.international) return false;
  return options.isArchived(slug);
}

export function redirectLegacyBlogPost(
  request: Request,
  options: {
    origin?: string;
    slugExists: (slug: string) => boolean;
  },
): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }

  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  if (pathname !== "/blog") return null;

  const raw = url.searchParams.get("post");
  if (raw == null) return null;

  const slug = normalizeBlogSlug(raw);
  if (!slug || !options.slugExists(slug)) return null;

  const origin = (options.origin ?? CHILE_CANONICAL_ORIGIN).replace(/\/$/, "");
  return new Response(null, {
    status: 301,
    headers: {
      location: `${origin}/blog/${slug}`,
    },
  });
}
