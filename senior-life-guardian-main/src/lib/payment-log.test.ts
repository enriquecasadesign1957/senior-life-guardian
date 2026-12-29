import assert from "node:assert/strict";
import test from "node:test";
import { maskPaymentToken, maskPaymentUrl, redactPaymentSecrets } from "./payment-log.ts";

test("un token de pago muestra solo los últimos 4 caracteres", () => {
  assert.equal(maskPaymentToken("e9b5c1a0f3d24b7e91aa00c1"), "00c1");
  assert.equal(maskPaymentToken("  abcd  "), "****");
  assert.equal(maskPaymentToken("abc"), "****");
});

test("el cuerpo de error de Transbank no conserva token ni tbk_user", () => {
  const redacted = redactPaymentSecrets({
    token: "0123456789abcdef",
    tbk_user: "usuario-secreto-1234",
    token_ws: "ws-token-zzzz",
    response_code: -1,
    details: [{ TBK_TOKEN: "otro-token-9876" }],
  }) as {
    token: string;
    tbk_user: string;
    token_ws: string;
    response_code: number;
    details: Array<{ TBK_TOKEN: string }>;
  };

  assert.equal(redacted.token, "cdef");
  assert.equal(redacted.tbk_user, "1234");
  assert.equal(redacted.token_ws, "zzzz");
  assert.equal(redacted.response_code, -1);
  assert.equal(redacted.details[0].TBK_TOKEN, "9876");
});

test("una URL de pasarela no deja el token en la query", () => {
  assert.equal(
    maskPaymentUrl("https://webpay.cl/pay?TBK_TOKEN=0123456789abcdef&foo=1"),
    "https://webpay.cl/pay?TBK_TOKEN=cdef&foo=1",
  );
});
