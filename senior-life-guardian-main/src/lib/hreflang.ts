export const CHILE_SITE_ORIGIN = "https://alarmaseniorsafe.cl";
export const INTERNATIONAL_SITE_ORIGIN = "https://alarmaseniorsafe.com";

/** Páginas que existen en los dos dominios y se enlazan entre sí. */
const PAIRED_PATHS = new Set([
  "/",
  "/alarma-familiar",
  "/planes",
  "/como-funciona",
  "/guia",
  "/blog/alarma-sos-para-adultos-mayores-que-si-responde",
  "/blog/como-hablar-con-padres-seguridad-sin-perder-independencia",
  "/blog/como-la-ia-salva-vidas-emergencias-domesticas",
  "/blog/revista-seguridad-destaca-lanzamiento-senior-safe",
]);

export type HreflangLink = {
  rel: "alternate";
  hrefLang: "es-CL" | "es" | "x-default";
  href: string;
};

export function normalizePublicPath(pathname: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (path === "/") return "/";
  return path.replace(/\/$/, "");
}

function absolute(origin: string, pathname: string): string {
  return pathname === "/" ? `${origin}/` : `${origin}${pathname}`;
}

/** Las páginas pareadas listan Chile, .com y x-default hacia .com. El resto, solo su dominio. */
export function hreflangLinksFor(pathname: string, international: boolean): HreflangLink[] {
  const path = normalizePublicPath(pathname);
  if (PAIRED_PATHS.has(path)) {
    const com = absolute(INTERNATIONAL_SITE_ORIGIN, path);
    return [
      { rel: "alternate", hrefLang: "es-CL", href: absolute(CHILE_SITE_ORIGIN, path) },
      { rel: "alternate", hrefLang: "es", href: com },
      { rel: "alternate", hrefLang: "x-default", href: com },
    ];
  }
  const origin = international ? INTERNATIONAL_SITE_ORIGIN : CHILE_SITE_ORIGIN;
  return [
    {
      rel: "alternate",
      hrefLang: international ? "es" : "es-CL",
      href: absolute(origin, path),
    },
  ];
}
