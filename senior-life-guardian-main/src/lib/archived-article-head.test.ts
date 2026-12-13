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
  const install = archivedArticleHead("alarma-sos-para-adultos-mayores");
  const installArticle = articles.find((item) => item.slug === "alarma-sos-para-adultos-mayores");
  assert.equal(install?.title, "Cómo instalar una alarma SOS en el celular del adulto mayor");
  assert.equal(
    install?.description,
    "Guía para dejar el celular de mamá o papá como alarma SOS: instalación simple, guardianes y aviso por WhatsApp, SMS y llamada si no pueden marcar.",
  );
  assert.equal(installArticle?.title, "Cómo instalar una alarma SOS en el celular");
  assert.equal(install?.description.length, 146);
  assert.equal(install?.title.length, 59);
  assert.match(installArticle?.contentHtml ?? "", /\{\{WHATSAPP_COMMERCIAL\}\}/);
  assert.doesNotMatch(installArticle?.contentHtml ?? "", /56971404580/);
  assert.equal(installArticle?.publishedAt, "2026-08-15");
  assert.equal(
    (installArticle as { updatedAt?: string } | undefined)?.updatedAt,
    "2026-12-13",
  );
  assert.match(installArticle?.contentHtml ?? "", /<h2>Avisos de uso<\/h2>/);
  assert.match(installArticle?.contentHtml ?? "", /ambulancias 131, Bomberos 132 y Carabineros 133/);
  assert.match(installArticle?.contentHtml ?? "", /cualquier mensaje al WhatsApp de Senior Safe/);
  assert.match(installArticle?.contentHtml ?? "", /Es una práctica guiada/);
  assert.doesNotMatch(installArticle?.contentHtml ?? "", /Qué puedes comprobar/);
  assert.doesNotMatch(installArticle?.contentHtml ?? "", /ensayar/);
  assert.match(
    installArticle?.contentHtml ?? "",
    /El plan se contrata en alarmaseniorsafe\.cl; la app es para entrar con el correo de ese plan\./,
  );
  assert.doesNotMatch(installArticle?.contentHtml ?? "", /\[VERIFICAR/);
  assert.doesNotMatch(installArticle?.contentHtml ?? "", /permitir siempre/i);
  assert.doesNotMatch(installArticle?.contentHtml ?? "", /una sola vez/);
  for (const slug of [
    "teleasistencia-adultos-mayores-chile",
    "localizador-gps-adulto-mayor",
    "boton-de-panico-para-adultos-mayores",
  ]) {
    const length = archivedArticleHead(slug)?.description.length ?? 0;
    assert.ok(length >= 120 && length <= 160, `${slug} ${length}`);
  }
});
