import assert from "node:assert/strict";
import test from "node:test";
import { hreflangLinksFor } from "./hreflang.ts";

const ARTICLE = "/blog/alarma-sos-para-adultos-mayores-que-si-responde";

test("home y los artículos editoriales listan los dos dominios", () => {
  for (const international of [false, true]) {
    const links = hreflangLinksFor(ARTICLE, international);
    assert.deepEqual(
      links.map((link) => [link.hrefLang, link.href]),
      [
        ["es-CL", `https://alarmaseniorsafe.cl${ARTICLE}`],
        ["es", `https://alarmaseniorsafe.com${ARTICLE}`],
      ],
    );
    const home = hreflangLinksFor("/", international);
    assert.deepEqual(
      home.map((link) => link.href),
      ["https://alarmaseniorsafe.cl/", "https://alarmaseniorsafe.com/"],
    );
  }
});

test("una página de un solo dominio no apunta al otro", () => {
  assert.deepEqual(hreflangLinksFor("/blog/teleasistencia-adultos-mayores-chile", false), [
    {
      rel: "alternate",
      hrefLang: "es-CL",
      href: "https://alarmaseniorsafe.cl/blog/teleasistencia-adultos-mayores-chile",
    },
  ]);
  assert.deepEqual(hreflangLinksFor("/guia", true), [
    { rel: "alternate", hrefLang: "es", href: "https://alarmaseniorsafe.com/guia" },
  ]);
});
