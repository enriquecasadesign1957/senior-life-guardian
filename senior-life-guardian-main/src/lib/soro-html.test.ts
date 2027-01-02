import assert from "node:assert/strict";
import test from "node:test";
import { metaDescriptionFromExcerpt, normalizeBlogSlug, sanitizeSoroHtml } from "./soro-html.ts";

test("conserva el HTML de un artículo y los enlaces https", () => {
  const html = sanitizeSoroHtml(
    '<p>Hola <strong>familia</strong></p><h2>Guía</h2><ul><li><a href="https://alarmaseniorsafe.cl/planes">Planes</a></li></ul>',
  );
  assert.match(html, /<p>Hola <strong>familia<\/strong><\/p>/);
  assert.match(html, /<a href="https:\/\/alarmaseniorsafe.cl\/planes">Planes<\/a>/);
});

test("elimina script, javascript y manejadores", () => {
  const html = sanitizeSoroHtml(
    '<p onclick="alert(1)">Texto</p><script>alert(1)</script><a href="javascript:alert(1)">x</a><img src=x onerror=alert(1)>',
  );
  assert.equal(html.includes("script"), false);
  assert.equal(html.includes("onclick"), false);
  assert.equal(html.includes("javascript"), false);
  assert.equal(html.includes("onerror"), false);
  assert.equal(html.includes("<img"), false);
  assert.match(html, /<p>Texto<\/p>/);
  assert.match(html, /x/);
});

test("rechaza slugs que no pueden ir en la ruta", () => {
  assert.equal(
    normalizeBlogSlug("teleasistencia-adultos-mayores-chile"),
    "teleasistencia-adultos-mayores-chile",
  );
  assert.equal(normalizeBlogSlug("../admin"), "");
  assert.equal(normalizeBlogSlug("post?x=1"), "");
});

test("recorta la descripción de meta sin cortar a la mitad de una palabra", () => {
  const long = `${"palabra ".repeat(40)}final`;
  const description = metaDescriptionFromExcerpt(long);
  assert.ok(description.length <= 160);
  assert.match(description, /…$/);
});
