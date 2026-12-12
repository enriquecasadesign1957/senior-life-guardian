import assert from "node:assert/strict";
import test from "node:test";
import articles from "../content/archived-blog-articles.json" with { type: "json" };
import { RELATED_BLOG_SLUGS } from "./blog-related-slugs.ts";

const EDITORIAL = [
  "alarma-sos-para-adultos-mayores-que-si-responde",
  "como-hablar-con-padres-seguridad-sin-perder-independencia",
  "revista-seguridad-destaca-lanzamiento-senior-safe",
  "como-la-ia-salva-vidas-emergencias-domesticas",
];

test("cada artículo publicado tiene tres relacionados que también existen", () => {
  const published = new Set([...articles.map((article) => article.slug), ...EDITORIAL]);
  assert.equal(published.size, 27);
  assert.equal(Object.keys(RELATED_BLOG_SLUGS).length, 27);
  for (const slug of published) {
    const related = RELATED_BLOG_SLUGS[slug];
    assert.ok(related, slug);
    assert.equal(new Set(related).size, 3, slug);
    assert.equal(related.includes(slug), false, slug);
    for (const item of related) {
      assert.equal(published.has(item), true, `${slug} -> ${item}`);
    }
  }
});
