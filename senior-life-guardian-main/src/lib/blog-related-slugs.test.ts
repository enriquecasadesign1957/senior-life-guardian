import assert from "node:assert/strict";
import test from "node:test";
import articles from "../content/archived-blog-articles.json" with { type: "json" };
import { relatedBlogSlugs } from "./blog-related-slugs.ts";

const EDITORIAL = [
  "alarma-sos-para-adultos-mayores-que-si-responde",
  "como-hablar-con-padres-seguridad-sin-perder-independencia",
  "revista-seguridad-destaca-lanzamiento-senior-safe",
  "como-la-ia-salva-vidas-emergencias-domesticas",
];

const PREFERRED = [
  "teleasistencia-adultos-mayores-chile",
  "deteccion-de-caidas-con-celular-para-mayores",
  "que-hacer-si-mama-cae-y-como-pedir-ayuda",
];

test("cada artículo usa los tres relacionados indicados, sin enlazarse a sí mismo", () => {
  const published = [...articles.map((article) => article.slug), ...EDITORIAL];
  assert.equal(new Set(published).size, 27);
  for (const slug of published) {
    const related = relatedBlogSlugs(slug);
    assert.equal(new Set(related).size, 3, slug);
    assert.equal(related.includes(slug), false, slug);
    if (PREFERRED.includes(slug)) {
      assert.deepEqual(
        related,
        PREFERRED.map((candidate) =>
          candidate === slug ? "localizador-gps-adulto-mayor" : candidate,
        ),
      );
    } else {
      assert.deepEqual(related, PREFERRED);
    }
  }
});
