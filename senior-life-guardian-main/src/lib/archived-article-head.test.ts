import assert from "node:assert/strict";
import test from "node:test";
import articles from "../content/archived-blog-articles.json" with { type: "json" };
import { archivedArticleHead } from "./archived-article-head.ts";

test("el head de teleasistencia usa el título pedido y no cambia el H1", () => {
  const head = archivedArticleHead("teleasistencia-adultos-mayores-chile");
  const article = articles.find((item) => item.slug === "teleasistencia-adultos-mayores-chile");
  assert.equal(head?.title, "Teleasistencia para adultos mayores en Chile: precios y guía");
  assert.equal(
    head?.description,
    "Guía de teleasistencia para adultos mayores en Chile: alertas a la familia, ubicación GPS y precios del plan mensual o anual.",
  );
  assert.match(head?.description ?? "", /GPS y precios del plan mensual o anual/);
  assert.equal(article?.title, "Teleasistencia para adultos mayores en Chile");
});

test("GPS y botón de pánico tienen título y descripción propios", () => {
  const gps = archivedArticleHead("localizador-gps-adulto-mayor");
  const panic = archivedArticleHead("boton-de-panico-para-adultos-mayores");
  assert.equal(gps?.title, "Localizador GPS para adultos mayores en Chile");
  assert.match(gps?.description ?? "", /alerta/);
  assert.equal(panic?.title, "Botón de pánico para adultos mayores en Chile");
  assert.match(panic?.description ?? "", /WhatsApp/);
  assert.equal(archivedArticleHead("otro-articulo"), undefined);
  for (const slug of [
    "teleasistencia-adultos-mayores-chile",
    "localizador-gps-adulto-mayor",
    "boton-de-panico-para-adultos-mayores",
  ]) {
    const length = archivedArticleHead(slug)?.description.length ?? 0;
    assert.ok(length >= 120 && length <= 160, `${slug} ${length}`);
  }
});
