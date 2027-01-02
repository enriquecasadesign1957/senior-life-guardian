/**
 * Un solo 301 hacia el host canónico.
 * Chile: http y www van a https://alarmaseniorsafe.cl.
 * .com: http y www van a https://alarmaseniorsafe.com.
 * Solo GET y HEAD. /api, /webpay y /oneclick no se tocan
 * (ahí están los callbacks de pago).
 *
 * El worker tiene que ver la petición antes que los assets:
 * si no, sitemap.xml y robots.txt se sirven en www y en http.
 */

const EXCLUDED_PREFIXES = ["/api", "/webpay", "/oneclick"];

export function hostCanonicalRedirect(request) {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }

  if (isExcludedPath(url.pathname)) return null;

  const canonicalHost = canonicalHostFor(url);
  if (!canonicalHost) return null;

  return new Response(null, {
    status: 301,
    headers: {
      location: `https://${canonicalHost}${url.pathname}${url.search}`,
    },
  });
}

/**
 * Pide el archivo en el host canónico. Cloudflare manda /pagina.html a /pagina,
 * así que esa ruta sin extensión también se consulta. Un 404 sigue hacia la app.
 */
export async function staticAssetIfAny(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const assets = env && typeof env === "object" ? env.ASSETS : undefined;
  if (!assets || typeof assets.fetch !== "function") return null;

  let pathname;
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    return null;
  }
  if (isExcludedPath(pathname)) return null;

  const response = await assets.fetch(request);
  if (response.status === 404) return null;
  return response;
}

function canonicalHostFor(url) {
  const host = url.hostname.toLowerCase();
  if (host === "alarmaseniorsafe.cl" || host === "www.alarmaseniorsafe.cl") {
    if (url.protocol === "https:" && host === "alarmaseniorsafe.cl") return null;
    return "alarmaseniorsafe.cl";
  }
  if (host === "alarmaseniorsafe.com" || host === "www.alarmaseniorsafe.com") {
    if (url.protocol === "https:" && host === "alarmaseniorsafe.com") return null;
    return "alarmaseniorsafe.com";
  }
  return null;
}

function isExcludedPath(pathname) {
  const path = pathname.toLowerCase();
  return EXCLUDED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
