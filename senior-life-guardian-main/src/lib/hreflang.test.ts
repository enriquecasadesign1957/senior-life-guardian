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
        ["x-default", `https://alarmaseniorsafe.com${ARTICLE}`],
      ],
    );
    const home = hreflangLinksFor("/", international);
    assert.deepEqual(
      home.map((link) => [link.hrefLang, link.href]),
      [
        ["es-CL", "https://alarmaseniorsafe.cl/"],
        ["es", "https://alarmaseniorsafe.com/"],
        ["x-default", "https://alarmaseniorsafe.com/"],
      ],
    );
  }
});

test("las páginas de producto también se enlazan entre los dos dominios", () => {
  for (const path of ["/alarma-familiar", "/planes", "/como-funciona", "/guia"]) {
    const links = hreflangLinksFor(path, true);
    assert.deepEqual(
      links.map((link) => link.hrefLang),
      ["es-CL", "es", "x-default"],
    );
    assert.equal(links[2].href, `https://alarmaseniorsafe.com${path}`);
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
  assert.deepEqual(hreflangLinksFor("/las-condes", true), [
    { rel: "alternate", hrefLang: "es", href: "https://alarmaseniorsafe.com/las-condes" },
  ]);
});
