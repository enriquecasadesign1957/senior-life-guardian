/**
 * Cliente REST oficial Webpay Plus (Transbank) v1.2.
 * @see https://www.transbankdevelopers.cl/referencia/webpay
 */

import { PRODUCTION_SITE_URL } from "@/lib/app-url";

function envValue(name: string): string {
  return process.env[name]?.trim() || "";
}

export function transbankEnvFirst(...names: string[]): string {
  for (const name of names) {
    const value = envValue(name);
    if (value) return value;
  }
  return "";
}

/** Código de comercio de integración. Vive en el entorno, no en el repositorio. */
export function transbankSandboxCommerceCode(): string {
  return envValue("TRANSBANK_SANDBOX_CC");
}

/** API key de integración. Vive en el entorno, no en el repositorio. */
export function transbankSandboxApiKey(): string {
  return envValue("TRANSBANK_SANDBOX_API_KEY");
}

const SANDBOX_API_HOST = "https://webpay3gint.transbank.cl";
const PRODUCTION_API_HOST = "https://webpay3g.transbank.cl";

/** Dominio oficial — fallback si el hosting no expone URL pública o apunta a localhost. */
export const OFFICIAL_APP_URL = PRODUCTION_SITE_URL;

const CREATE_PATH = "/rswebpaytransaction/api/webpay/v1.2/transactions";

export type TransbankEnvironment = "sandbox" | "production";

export type TransbankConfig = {
  environment: TransbankEnvironment;
  apiHost: string;
  commerceCode: string;
  apiKey: string;
};

export type CreateWebpayTransactionInput = {
  buyOrder: string;
  sessionId: string;
  amount: number;
  returnUrl: string;
};

export type CreateWebpayTransactionResult = {
  /** Token oficial Transbank (se envía como token_ws al formulario POST). */
  token: string;
  /** URL de la pasarela (webpayserver/initTransaction en integración). */
  url: string;
  buyOrder: string;
  sessionId: string;
  amount: number;
  raw: Record<string, unknown>;
};

export type ConfirmWebpayTransactionResult = {
  ok: boolean;
  status: string;
  responseCode: number | null;
  authorizationCode: string | null;
  amount: number | null;
  buyOrder: string | null;
  sessionId: string | null;
  cardLast4: string | null;
  raw: Record<string, unknown>;
};

function normalizeAppBaseUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim().replace(/\/$/, "");
  if (!trimmed) return null;
  if (/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function normalizeLocalAppUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim().replace(/\/$/, "");
  if (!trimmed) return null;
  if (/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/** Dev local: wrangler.jsonc fija producción; forzar integración Transbank. */
export function isTransbankLocalValidation(): boolean {
  if (import.meta.env?.DEV) return true;
  return (
    process.env.TRANSBANK_FORCE_SANDBOX === "1" ||
    Boolean(normalizeLocalAppUrl(process.env.LOCAL_PUBLIC_APP_URL))
  );
}

export function resolvePublicAppUrl(): string {
  const localOverride = normalizeLocalAppUrl(process.env.LOCAL_PUBLIC_APP_URL);
  if (localOverride) return localOverride;
  if (import.meta.env?.DEV) return "http://localhost:8082";

  const fromEnv =
    normalizeAppBaseUrl(process.env.PUBLIC_APP_URL) ||
    normalizeAppBaseUrl(process.env.WEBPAY_RETURN_URL) ||
    normalizeAppBaseUrl(process.env.WEBPAY_FINAL_URL) ||
    normalizeAppBaseUrl(process.env.APP_URL) ||
    normalizeAppBaseUrl(process.env.VITE_PUBLIC_APP_URL);

  return fromEnv ?? OFFICIAL_APP_URL;
}

/** URL de retorno que Transbank invoca tras el pago (return_url). */
export function buildWebpayReturnUrl(): string {
  return `${resolvePublicAppUrl()}/webpay/retorno`;
}

function parseTransbankEnvironment(): TransbankEnvironment {
  if (isTransbankLocalValidation()) return "sandbox";
  const raw = (process.env.TRANSBANK_ENVIRONMENT ?? "sandbox").trim().toLowerCase();
  if (raw === "production" || raw === "prod") return "production";
  return "sandbox";
}

export function getTransbankConfig(): TransbankConfig {
  const environment = parseTransbankEnvironment();
  const isProd = environment === "production";
  const localValidation = isTransbankLocalValidation();
  return {
    environment,
    apiHost: isProd ? PRODUCTION_API_HOST : SANDBOX_API_HOST,
    commerceCode: localValidation
      ? transbankEnvFirst("TRANSBANK_SANDBOX_CC", "TRANSBANK_CC")
      : envValue("TRANSBANK_CC") || (isProd ? "" : transbankSandboxCommerceCode()),
    apiKey: localValidation
      ? transbankEnvFirst("TRANSBANK_SANDBOX_API_KEY", "TRANSBANK_API_KEY")
      : envValue("TRANSBANK_API_KEY") || (isProd ? "" : transbankSandboxApiKey()),
  };
}

/** buy_order: máx. 26, alfanumérico (requisito Transbank). */
export function generateWebpayBuyOrder(): string {
  const suffix = Date.now()
    .toString(36)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return `SS${suffix}`.slice(0, 26);
}

/** session_id: máx. 61 caracteres. */
export function generateWebpaySessionId(signupId: string): string {
  const compact = signupId.replace(/-/g, "").slice(0, 54);
  return `sess-${compact}`.slice(0, 61);
}

function transbankHeaders(cfg: TransbankConfig): Record<string, string> {
  return {
    "Tbk-Api-Key-Id": cfg.commerceCode,
    "Tbk-Api-Key-Secret": cfg.apiKey,
    "Content-Type": "application/json",
  };
}

function enableSandboxTlsBypass(cfg: TransbankConfig) {
  if (cfg.environment === "production") return;
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

function parseJsonBody(text: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(text) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/**
 * Crea transacción en servidores Transbank (POST /transactions).
 * Devuelve token + url para redirigir al tarjetahabiente.
 */
export async function createWebpayPlusTransaction(
  input: CreateWebpayTransactionInput,
): Promise<CreateWebpayTransactionResult> {
  const cfg = getTransbankConfig();
  if (!cfg.commerceCode || !cfg.apiKey) {
    throw new Error("Webpay Plus no configurado: faltan TRANSBANK_CC o TRANSBANK_API_KEY");
  }

  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    throw new Error("Monto inválido para Webpay Plus");
  }

  const payload = {
    buy_order: input.buyOrder,
    session_id: input.sessionId,
    amount: input.amount,
    return_url: input.returnUrl,
  };

  console.info("[transbank] create transaction", {
    environment: cfg.environment,
    host: cfg.apiHost,
    commerceCode: cfg.commerceCode,
    buy_order: input.buyOrder,
    amount: input.amount,
    return_url: input.returnUrl,
  });

  enableSandboxTlsBypass(cfg);

  const res = await fetch(`${cfg.apiHost}${CREATE_PATH}`, {
    method: "POST",
    headers: transbankHeaders(cfg),
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  const body = parseJsonBody(text);

  if (!res.ok) {
    console.error("[transbank] create failed", res.status, body);
    const msg =
      (typeof body.error_message === "string" && body.error_message) ||
      (typeof body.message === "string" && body.message) ||
      text.slice(0, 200);
    throw new Error(`Transbank rechazó la creación (${res.status}): ${msg}`);
  }

  const token = typeof body.token === "string" ? body.token : "";
  const url = typeof body.url === "string" ? body.url : "";

  if (!token || !url) {
    console.error("[transbank] create missing token/url", body);
    throw new Error("Transbank no devolvió token ni URL de redirección");
  }

  console.log(
    "\n===== TOKEN TRANSBANK (token_ws) =====\n",
    token,
    "\n===== URL PASARELA WEBPAY =====\n",
    url,
    "\n====================================\n",
  );

  return {
    token,
    url,
    buyOrder: input.buyOrder,
    sessionId: input.sessionId,
    amount: input.amount,
    raw: body,
  };
}

/**
 * Confirma (commit) la transacción tras el retorno con token_ws (PUT /transactions/{token}).
 */
export async function confirmWebpayPlusTransaction(
  token: string,
): Promise<ConfirmWebpayTransactionResult> {
  const cfg = getTransbankConfig();
  if (!cfg.commerceCode || !cfg.apiKey) {
    throw new Error("Webpay Plus no configurado");
  }

  console.log(
    "\n===== TOKEN TRANSBANK DE PRUEBA (confirm) =====\n",
    token,
    "\n=============================================\n",
  );

  enableSandboxTlsBypass(cfg);

  const res = await fetch(`${cfg.apiHost}${CREATE_PATH}/${encodeURIComponent(token)}`, {
    method: "PUT",
    headers: transbankHeaders(cfg),
  });

  const text = await res.text();
  const body = parseJsonBody(text);

  const responseCode = typeof body.response_code === "number" ? body.response_code : null;
  const status = typeof body.status === "string" ? body.status : "UNKNOWN";
  const approved =
    res.ok && responseCode === 0 && (status === "AUTHORIZED" || status === "APPROVED");

  const cardDetail =
    body.card_detail && typeof body.card_detail === "object"
      ? (body.card_detail as Record<string, unknown>)
      : null;

  return {
    ok: approved,
    status,
    responseCode,
    authorizationCode: typeof body.authorization_code === "string" ? body.authorization_code : null,
    amount: typeof body.amount === "number" ? body.amount : null,
    buyOrder: typeof body.buy_order === "string" ? body.buy_order : null,
    sessionId: typeof body.session_id === "string" ? body.session_id : null,
    cardLast4:
      cardDetail && typeof cardDetail.card_number === "string" ? cardDetail.card_number : null,
    raw: body,
  };
}

/** Anula un cobro Webpay Plus ya confirmado (mismo token, monto capturado). */
export async function refundWebpayPlusTransaction(
  token: string,
  amount: number,
): Promise<{ ok: boolean; type: string | null; raw: Record<string, unknown> }> {
  const cfg = getTransbankConfig();
  if (!cfg.commerceCode || !cfg.apiKey) {
    throw new Error("Webpay Plus no configurado");
  }
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("Monto inválido para anular");
  }

  enableSandboxTlsBypass(cfg);

  const res = await fetch(`${cfg.apiHost}${CREATE_PATH}/${encodeURIComponent(token)}/refunds`, {
    method: "POST",
    headers: transbankHeaders(cfg),
    body: JSON.stringify({ amount }),
  });

  const text = await res.text();
  const body = parseJsonBody(text);

  return {
    ok: res.ok,
    type: typeof body.type === "string" ? body.type : null,
    raw: body,
  };
}
