import assert from "node:assert/strict";
import test from "node:test";
import { isOneclickInscriptionAbandoned } from "./oneclick-return.ts";

test("Abandonar y volver trae TBK_TOKEN con orden y sesión", () => {
  assert.equal(
    isOneclickInscriptionAbandoned({
      TBK_TOKEN: "token-de-retorno",
      TBK_ORDEN_COMPRA: "OC123",
      TBK_ID_SESION: "sesion-1",
    }),
    true,
  );
});

test("un rechazo o un timeout, que llegan solo con TBK_TOKEN, no son abandono", () => {
  assert.equal(isOneclickInscriptionAbandoned({ TBK_TOKEN: "token-de-retorno" }), false);
  assert.equal(
    isOneclickInscriptionAbandoned({
      TBK_TOKEN: "token-de-retorno",
      TBK_ORDEN_COMPRA: "   ",
      TBK_ID_SESION: "",
    }),
    false,
  );
});

test("sin TBK_TOKEN no es el abandono de la inscripción", () => {
  assert.equal(
    isOneclickInscriptionAbandoned({
      TBK_ORDEN_COMPRA: "OC123",
      TBK_ID_SESION: "sesion-1",
    }),
    false,
  );
});
