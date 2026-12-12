import assert from "node:assert/strict";
import test from "node:test";
import {
  CHILE_CANONICAL_ORIGIN,
  legacyBlogSlugExists,
  redirectLegacyBlogPost,
} from "./blog-post-redirect.ts";

const published = new Set([
  "teleasistencia-adultos-mayores-chile",
  "alarma-sos-para-adultos-mayores-que-si-responde",
]);

function redirect(url: string, method = "GET") {
  return redirectLegacyBlogPost(new Request(url, { method }), {
    slugExists: (slug) => published.has(slug),
  });
}

test("redirige un slug publicado a la URL canónica", () => {
  const response = redirect(
    "http://www.alarmaseniorsafe.cl/blog?post=teleasistencia-adultos-mayores-chile",
  );
  assert.equal(response?.status, 301);
  assert.equal(
    response?.headers.get("location"),
    `${CHILE_CANONICAL_ORIGIN}/blog/teleasistencia-adultos-mayores-chile`,
  );
});

test("HEAD también redirige y descarta otros parámetros", () => {
  const response = redirect(
    "https://alarmaseniorsafe.cl/blog?utm_source=google&post=teleasistencia-adultos-mayores-chile",
    "HEAD",
  );
  assert.equal(response?.status, 301);
  assert.equal(
    response?.headers.get("location"),
    `${CHILE_CANONICAL_ORIGIN}/blog/teleasistencia-adultos-mayores-chile`,
  );
});

test("la barra final de /blog/ también llega al artículo", () => {
  const response = redirect(
    "https://www.alarmaseniorsafe.cl/blog/?post=teleasistencia-adultos-mayores-chile",
  );
  assert.equal(response?.status, 301);
  assert.equal(
    response?.headers.get("location"),
    `${CHILE_CANONICAL_ORIGIN}/blog/teleasistencia-adultos-mayores-chile`,
  );
});

test("no redirige un slug inexistente ni el índice sin parámetros", () => {
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog?post=inexistente"), null);
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog"), null);
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog/"), null);
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog?tema=gps"), null);
});

test("no redirige POST ni otras rutas", () => {
  assert.equal(
    redirect("https://alarmaseniorsafe.cl/blog?post=teleasistencia-adultos-mayores-chile", "POST"),
    null,
  );
  assert.equal(
    redirect(
      "https://alarmaseniorsafe.cl/webpay/retorno?post=teleasistencia-adultos-mayores-chile",
    ),
    null,
  );
  assert.equal(
    redirect(
      "https://alarmaseniorsafe.cl/api/public/blog?post=teleasistencia-adultos-mayores-chile",
    ),
    null,
  );
});

test("en el build internacional un artículo archivado no se redirige", () => {
  const archived = "teleasistencia-adultos-mayores-chile";
  const editorial = "alarma-sos-para-adultos-mayores-que-si-responde";
  const options = {
    isArchived: (slug: string) => slug === archived,
    isEditorial: (slug: string) => slug === editorial,
  };
  assert.equal(legacyBlogSlugExists(archived, { ...options, international: false }), true);
  assert.equal(legacyBlogSlugExists(archived, { ...options, international: true }), false);
  assert.equal(legacyBlogSlugExists(editorial, { ...options, international: true }), true);

  const response = redirectLegacyBlogPost(
    new Request(`https://alarmaseniorsafe.com/blog?post=${archived}`),
    {
      origin: "https://alarmaseniorsafe.com",
      slugExists: (slug) => legacyBlogSlugExists(slug, { ...options, international: true }),
    },
  );
  assert.equal(response, null);
});

test("rechaza un slug que no puede ir en la ruta", () => {
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog?post=../admin"), null);
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog?post="), null);
});
