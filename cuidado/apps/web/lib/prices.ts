/**
 * Precios en pesos chilenos.
 * Dólar observado del Banco Central, 30 de noviembre de 2026: $1.033,62.
 * Cada monto de dólar se multiplica por ese valor y se redondea a $10.
 */
const USD_CLP = 1033.62;

function fromUsd(usd: number): number {
  return Math.round((usd * USD_CLP) / 10) * 10;
}

export const RESCUE_CLP = fromUsd(29);
export const PLAN_CLP = fromUsd(19);
export const RESCUE_COMMISSION_CLP = fromUsd(6);
export const AGENCY_10_CLP = fromUsd(79);
export const AGENCY_40_CLP = fromUsd(199);
export const IMAGE_PACK_CLP = fromUsd(10);

export function formatClp(amount: number): string {
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `$${grouped}`;
}
