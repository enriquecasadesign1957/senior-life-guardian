import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHILE_ORIGIN = "https://alarmaseniorsafe.cl";
const COM_ORIGIN = "https://alarmaseniorsafe.com";

const MAIN_LASTMOD = "2026-12-12";
const MAIN_PATHS = new Set([
  "/",
  "/como-funciona",
  "/alarma-familiar",
  "/planes",
  "/guia",
  "/blog",
  "/privacidad",
  "/terminos",
]);

function pathnameOf(loc) {
  if (loc === COM_ORIGIN || loc === `${COM_ORIGIN}/`) return "/";
  if (!loc.startsWith(COM_ORIGIN)) return "";
  return loc.slice(COM_ORIGIN.length) || "/";
}

export function rewriteInternationalSitemap(xml, archivedSlugs) {
  const archived = new Set(archivedSlugs);
  const swapped = xml.replaceAll(CHILE_ORIGIN, COM_ORIGIN);
  return swapped.replace(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>\s*/g, (block, loc) => {
    const pathname = pathnameOf(loc);
    const match = loc.match(/\/blog\/([^/]+)$/);
    if (match && archived.has(match[1])) return "";
    if (pathname === "/las-condes") return "";
    if (!loc.startsWith(COM_ORIGIN)) return "";
    if (MAIN_PATHS.has(pathname) && !block.includes("<lastmod>")) {
      return block.replace("</loc>", `</loc>\n    <lastmod>${MAIN_LASTMOD}</lastmod>`);
    }
    return block;
  });
}

export function rewriteInternationalRobots(text) {
  return text.replace(`Sitemap: ${CHILE_ORIGIN}/sitemap.xml`, `Sitemap: ${COM_ORIGIN}/sitemap.xml`);
}

function main() {
  if (process.env.VITE_MARKET !== "international") return;
  const clientDir = path.join(root, "dist/client");
  const sitemapPath = path.join(clientDir, "sitemap.xml");
  const robotsPath = path.join(clientDir, "robots.txt");
  const articles = JSON.parse(
    fs.readFileSync(path.join(root, "src/content/archived-blog-articles.json"), "utf8"),
  );
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  fs.writeFileSync(
    sitemapPath,
    rewriteInternationalSitemap(
      sitemap,
      articles.map((article) => article.slug),
    ),
  );
  if (fs.existsSync(robotsPath)) {
    fs.writeFileSync(robotsPath, rewriteInternationalRobots(fs.readFileSync(robotsPath, "utf8")));
  }
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (entry === fileURLToPath(import.meta.url)) main();
