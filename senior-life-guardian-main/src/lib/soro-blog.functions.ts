import { createServerFn } from "@tanstack/react-start";
import {
  metaDescriptionFromExcerpt,
  normalizeBlogSlug,
  safeFeaturedImage,
  sanitizeSoroHtml,
} from "@/lib/soro-html";

/** Identificador público del embed que el índice ya carga en el navegador. */
const SORO_EMBED_ID = "11fa918b-98ba-41a6-a145-08550f87ffaf";
const SORO_ARTICLE_URL = `https://app.trysoro.com/api/embed/${SORO_EMBED_ID}/articles/`;

const HIT_TTL_MS = 60 * 60 * 1000;
const MISS_TTL_MS = 5 * 60 * 1000;

export type SoroBlogArticle = {
  slug: string;
  title: string;
  excerpt: string;
  description: string;
  contentHtml: string;
  image: string;
  publishedAt: string;
};

type CacheEntry = {
  expires: number;
  article: SoroBlogArticle | null;
};

const memoryCache = new Map<string, CacheEntry>();

type EdgeCache = {
  match: (request: Request) => Promise<Response | undefined>;
  put: (request: Request, response: Response) => Promise<void>;
};

function edgeCache(): EdgeCache | null {
  const cachesApi = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return cachesApi?.default ?? null;
}

function cacheRequest(slug: string): Request {
  return new Request(`https://alarmaseniorsafe.cl/__soro-article/${slug}`);
}

function readMemory(slug: string): SoroBlogArticle | null | undefined {
  const entry = memoryCache.get(slug);
  if (!entry) return undefined;
  if (entry.expires <= Date.now()) {
    memoryCache.delete(slug);
    return undefined;
  }
  return entry.article;
}

function writeMemory(slug: string, article: SoroBlogArticle | null) {
  memoryCache.set(slug, {
    article,
    expires: Date.now() + (article ? HIT_TTL_MS : MISS_TTL_MS),
  });
}

async function readEdge(slug: string): Promise<SoroBlogArticle | null | undefined> {
  const cache = edgeCache();
  if (!cache) return undefined;
  try {
    const response = await cache.match(cacheRequest(slug));
    if (!response) return undefined;
    const payload = (await response.json()) as { article?: SoroBlogArticle | null };
    return payload.article ?? null;
  } catch {
    return undefined;
  }
}

async function writeEdge(slug: string, article: SoroBlogArticle | null) {
  const cache = edgeCache();
  if (!cache) return;
  const maxAge = article ? Math.floor(HIT_TTL_MS / 1000) : Math.floor(MISS_TTL_MS / 1000);
  try {
    await cache.put(
      cacheRequest(slug),
      new Response(JSON.stringify({ article }), {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": `public, max-age=${maxAge}`,
        },
      }),
    );
  } catch {
    // La memoria del isolate sigue siendo la caché de esta petición.
  }
}

function asArticle(slug: string, payload: unknown): SoroBlogArticle | null {
  if (!payload || typeof payload !== "object") return null;
  const row = payload as Record<string, unknown>;
  if (normalizeBlogSlug(row.slug) !== slug) return null;
  const title = typeof row.title === "string" ? row.title.trim() : "";
  const excerpt = typeof row.excerpt === "string" ? row.excerpt.trim() : "";
  const content = typeof row.content === "string" ? row.content : "";
  if (!title || !content.trim()) return null;
  const iso = typeof row.isoDate === "string" ? row.isoDate.slice(0, 10) : "";
  return {
    slug,
    title,
    excerpt,
    description: metaDescriptionFromExcerpt(excerpt || title),
    contentHtml: sanitizeSoroHtml(content),
    image: safeFeaturedImage(row.image),
    publishedAt: /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : "",
  };
}

async function loadArticle(slug: string): Promise<SoroBlogArticle | null> {
  const remembered = readMemory(slug);
  if (remembered !== undefined) return remembered;
  const cached = await readEdge(slug);
  if (cached !== undefined) {
    writeMemory(slug, cached);
    return cached;
  }

  const response = await fetch(`${SORO_ARTICLE_URL}${encodeURIComponent(slug)}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) {
    writeMemory(slug, null);
    await writeEdge(slug, null);
    return null;
  }
  if (!response.ok) {
    throw new Error(`No se pudo leer el artículo (${response.status}).`);
  }
  const article = asArticle(slug, await response.json());
  if (!article) return null;
  writeMemory(slug, article);
  await writeEdge(slug, article);
  return article;
}

/** Artículo de Soro ya saneado, o null si ese slug no existe. */
export const loadSoroBlogArticle = createServerFn({ method: "GET" })
  .inputValidator((slug: unknown) => normalizeBlogSlug(slug))
  .handler(async ({ data }) => {
    if (!data) return null;
    return loadArticle(data);
  });
