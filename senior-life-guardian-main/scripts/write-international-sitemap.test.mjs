import assert from "node:assert/strict";
import test from "node:test";
import {
  rewriteInternationalRobots,
  rewriteInternationalSitemap,
} from "./write-international-sitemap.mjs";

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://alarmaseniorsafe.cl/</loc>
  </url>
  <url>
    <loc>https://alarmaseniorsafe.cl/blog/alarma-sos-para-adultos-mayores-que-si-responde</loc>
  </url>
  <url>
    <loc>https://alarmaseniorsafe.cl/blog/teleasistencia-adultos-mayores-chile</loc>
  </url>
  <url>
    <loc>https://alarmaseniorsafe.cl/las-condes</loc>
  </url>
  <url>
    <loc>https://alarmaseniorsafe.cl/guia</loc>
  </url>
</urlset>
`;

test("el sitemap internacional usa .com y omite los artículos archivados", () => {
  const next = rewriteInternationalSitemap(xml, ["teleasistencia-adultos-mayores-chile"]);
  assert.match(next, /https:\/\/alarmaseniorsafe\.com\//);
  assert.match(next, /alarma-sos-para-adultos-mayores-que-si-responde/);
  assert.doesNotMatch(next, /alarmaseniorsafe\.cl/);
  assert.doesNotMatch(next, /teleasistencia-adultos-mayores-chile/);
  assert.doesNotMatch(next, /las-condes/);
  assert.match(
    next,
    /<loc>https:\/\/alarmaseniorsafe\.com\/guia<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/,
  );
  assert.match(
    next,
    /<loc>https:\/\/alarmaseniorsafe\.com\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/,
  );
});

test("robots del .com declara su propio sitemap", () => {
  const next = rewriteInternationalRobots("Sitemap: https://alarmaseniorsafe.cl/sitemap.xml\n");
  assert.equal(next, "Sitemap: https://alarmaseniorsafe.com/sitemap.xml\n");
});
