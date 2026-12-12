const ALLOWED_TAGS = new Set(["a", "h2", "h3", "li", "ol", "p", "strong", "ul"]);

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const DANGEROUS_BLOCK =
  /<\s*(script|style|iframe|object|embed|svg|math|noscript|form|template)\b[\s\S]*?<\s*\/\s*\1\s*>/gi;

/** Slug público de un artículo. Vacío si no es seguro usarlo en la URL. */
export function normalizeBlogSlug(value: unknown): string {
  if (typeof value !== "string") return "";
  const slug = value.trim().toLowerCase();
  if (slug.length < 1 || slug.length > 80 || !SLUG_RE.test(slug)) return "";
  return slug;
}

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    if (value.charCodeAt(i) < 32) return true;
  }
  return false;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function decodeAttr(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&amp;/g, "&");
}

/** Solo http(s) o una ruta del mismo sitio. Descarta javascript:, data: y protocol-relative. */
export function safeArticleHref(raw: string): string {
  const decoded = decodeAttr(raw.trim());
  if (!decoded || /\s/.test(decoded) || hasControlChar(decoded)) return "";
  if (decoded.startsWith("/") && !decoded.startsWith("//")) return decoded;
  try {
    const url = new URL(decoded);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.href;
  } catch {
    return "";
  }
}

function safeImageSrc(raw: string): string {
  const href = safeArticleHref(raw);
  if (!href.startsWith("https://")) return "";
  return href;
}

/**
 * Deja el HTML de Soro en las etiquetas que sus artículos usan hoy.
 * El resto de etiquetas se quita; el texto interior se conserva.
 */
export function sanitizeSoroHtml(input: string): string {
  let html = String(input ?? "").replace(/\0/g, "");
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  html = html.replace(DANGEROUS_BLOCK, "");
  html = html.replace(
    /<\s*(script|style|iframe|object|embed|svg|math|noscript|form|template)\b[^>]*>[\s\S]*$/gi,
    "",
  );

  return html.replace(
    /<\/?\s*([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g,
    (full, rawName: string, rawAttrs: string) => {
      const name = rawName.toLowerCase();
      if (!ALLOWED_TAGS.has(name)) return "";
      if (full.startsWith("</")) return `</${name}>`;
      if (name !== "a") return `<${name}>`;
      const match = rawAttrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      const href = safeArticleHref(match?.[1] ?? match?.[2] ?? match?.[3] ?? "");
      if (!href) return "";
      return `<a href="${escapeAttr(href)}">`;
    },
  );
}

export function safeFeaturedImage(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return safeImageSrc(raw);
}

export function metaDescriptionFromExcerpt(excerpt: string): string {
  const text = excerpt.replace(/\s+/g, " ").trim();
  if (text.length <= 160) return text;
  const cut = text
    .slice(0, 157)
    .replace(/\s+\S*$/, "")
    .trim();
  return `${cut}…`;
}
