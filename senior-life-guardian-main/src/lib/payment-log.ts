/**
 * Los logs del Worker no deben guardar el token completo de Transbank.
 * El cobro sigue usando el valor original; esto solo cambia lo que se imprime.
 */

const SECRET_KEY = /^(token|tbk_token|token_ws|tbk_user|tbkuser)$/i;

/** Últimos 4 caracteres. Un valor más corto no se imprime. */
export function maskPaymentToken(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 4) return "****";
  return trimmed.slice(-4);
}

/** Enmascara token, TBK_TOKEN, token_ws y tbk_user dentro de un objeto de log. */
export function redactPaymentSecrets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactPaymentSecrets);
  if (!value || typeof value !== "object") return value;

  const out: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    if (SECRET_KEY.test(key) && typeof child === "string") {
      out[key] = maskPaymentToken(child);
    } else {
      out[key] = redactPaymentSecrets(child);
    }
  }
  return out;
}

/** Enmascara tokens que viajen en la query de una URL de pasarela. */
export function maskPaymentUrl(url: string): string {
  return url.replace(
    /([?&](?:TBK_TOKEN|token_ws|token)=)([^&#]+)/gi,
    (_match, prefix: string, raw: string) => {
      let decoded = raw;
      try {
        decoded = decodeURIComponent(raw);
      } catch {
        decoded = raw;
      }
      return `${prefix}${maskPaymentToken(decoded)}`;
    },
  );
}
