import assert from "node:assert/strict";
import test from "node:test";
import { hostCanonicalRedirect, staticAssetIfAny } from "./host-redirect.ts";

function redirect(url: string, method = "GET") {
  return hostCanonicalRedirect(new Request(url, { method }));
}

test("Chile lleva http y www al apex https en un solo salto", () => {
  const cases = [
    ["http://alarmaseniorsafe.cl/", "https://alarmaseniorsafe.cl/"],
    ["http://alarmaseniorsafe.cl/planes", "https://alarmaseniorsafe.cl/planes"],
    ["http://www.alarmaseniorsafe.cl/", "https://alarmaseniorsafe.cl/"],
    [
      "http://www.alarmaseniorsafe.cl/blog/teleasistencia-adultos-mayores-chile?utm=1",
      "https://alarmaseniorsafe.cl/blog/teleasistencia-adultos-mayores-chile?utm=1",
    ],
    ["https://www.alarmaseniorsafe.cl/guia", "https://alarmaseniorsafe.cl/guia"],
  ] as const;
  for (const [from, to] of cases) {
    const response = redirect(from);
    assert.equal(response?.status, 301, from);
    assert.equal(response?.headers.get("location"), to, from);
  }
});

test("HEAD también redirige y el apex https de Chile se queda", () => {
  const head = redirect("https://www.alarmaseniorsafe.cl/blog", "HEAD");
  assert.equal(head?.status, 301);
  assert.equal(head?.headers.get("location"), "https://alarmaseniorsafe.cl/blog");
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog"), null);
  assert.equal(redirect("https://alarmaseniorsafe.cl/blog?q=1"), null);
});

test("el .com lleva http y www al apex https en un solo salto", () => {
  const cases = [
    ["http://alarmaseniorsafe.com/", "https://alarmaseniorsafe.com/"],
    ["http://alarmaseniorsafe.com/planes", "https://alarmaseniorsafe.com/planes"],
    ["http://www.alarmaseniorsafe.com/", "https://alarmaseniorsafe.com/"],
    ["https://www.alarmaseniorsafe.com/planes", "https://alarmaseniorsafe.com/planes"],
    [
      "http://www.alarmaseniorsafe.cl/planes?utm_source=test",
      "https://alarmaseniorsafe.cl/planes?utm_source=test",
    ],
  ] as const;
  for (const [from, to] of cases) {
    const response = redirect(from);
    assert.equal(response?.status, 301, from);
    assert.equal(response?.headers.get("location"), to, from);
  }
  assert.equal(redirect("https://alarmaseniorsafe.com/"), null);
  assert.equal(redirect("http://alarmaseniorsafe.com/webpay/retorno"), null);
  assert.equal(redirect("http://alarmaseniorsafe.com/api/public/checkout", "POST"), null);
  assert.equal(redirect("http://www.alarmaseniorsafe.cl/webpay/retorno", "POST"), null);
});

test("un archivo estático en www redirige y en el apex se sirve", async () => {
  let fetched = 0;
  const assets = {
    fetch: async (request) => {
      fetched += 1;
      const path = new URL(request.url).pathname;
      if (path === "/planes") return new Response(null, { status: 404 });
      if (path === "/brochure.html") {
        return new Response(null, { status: 307, headers: { location: "/brochure" } });
      }
      if (path === "/brochure") return new Response("<html>brochure</html>", { status: 200 });
      return new Response("sitemap", { status: 200 });
    },
  };
  const www = hostCanonicalRedirect(new Request("https://www.alarmaseniorsafe.cl/sitemap.xml"));
  assert.equal(www?.status, 301);
  assert.equal(www?.headers.get("location"), "https://alarmaseniorsafe.cl/sitemap.xml");
  assert.equal(fetched, 0);

  const file = await staticAssetIfAny(new Request("https://alarmaseniorsafe.cl/sitemap.xml"), {
    ASSETS: assets,
  });
  assert.equal(file?.status, 200);
  assert.equal(await file?.text(), "sitemap");
  assert.equal(fetched, 1);

  const page = await staticAssetIfAny(new Request("https://alarmaseniorsafe.cl/planes"), {
    ASSETS: assets,
  });
  assert.equal(page, null);

  const htmlRedirect = await staticAssetIfAny(
    new Request("https://alarmaseniorsafe.cl/brochure.html"),
    { ASSETS: assets },
  );
  assert.equal(htmlRedirect?.status, 307);
  assert.equal(htmlRedirect?.headers.get("location"), "/brochure");

  const pretty = await staticAssetIfAny(new Request("https://alarmaseniorsafe.cl/brochure"), {
    ASSETS: assets,
  });
  assert.equal(pretty?.status, 200);
  assert.equal(await pretty?.text(), "<html>brochure</html>");

  const posted = await staticAssetIfAny(
    new Request("https://alarmaseniorsafe.cl/brochure.html", { method: "POST" }),
    { ASSETS: assets },
  );
  assert.equal(posted, null);

  const missing = await staticAssetIfAny(new Request("https://alarmaseniorsafe.cl/no-esta.txt"), {
    ASSETS: { fetch: async () => new Response(null, { status: 404 }) },
  });
  assert.equal(missing, null);
});

test("no redirige POST ni las rutas de pago y de API", () => {
  assert.equal(redirect("http://www.alarmaseniorsafe.cl/planes", "POST"), null);
  assert.equal(redirect("http://www.alarmaseniorsafe.com/", "PUT"), null);
  for (const url of [
    "http://alarmaseniorsafe.cl/webpay/retorno",
    "https://www.alarmaseniorsafe.cl/webpay/retorno?token_ws=abc",
    "http://www.alarmaseniorsafe.cl/oneclick/retorno",
    "https://www.alarmaseniorsafe.cl/oneclick/credit-retorno",
    "https://www.alarmaseniorsafe.com/oneclick/debit-retorno",
    "http://www.alarmaseniorsafe.cl/api/public/twilio-status-callback",
    "https://www.alarmaseniorsafe.com/api/public/checkout",
  ]) {
    assert.equal(redirect(url), null, url);
  }
});
