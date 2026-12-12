/**
 * Un solo 301 hacia el host canónico.
 * Chile: http y www van a https://alarmaseniorsafe.cl.
 * .com: www va a https://alarmaseniorsafe.com.
 * Solo GET y HEAD. /api, /webpay y /oneclick no se tocan
 * (ahí están los callbacks de pago).
 */

const EXCLUDED_PREFIXES = ["/api", "/webpay", "/oneclick"];

export function hostCanonicalRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  let url: URL;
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

function canonicalHostFor(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (host === "alarmaseniorsafe.cl" || host === "www.alarmaseniorsafe.cl") {
    if (url.protocol === "https:" && host === "alarmaseniorsafe.cl") return null;
    return "alarmaseniorsafe.cl";
  }
  if (host === "www.alarmaseniorsafe.com") return "alarmaseniorsafe.com";
  return null;
}

function isExcludedPath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  return EXCLUDED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
