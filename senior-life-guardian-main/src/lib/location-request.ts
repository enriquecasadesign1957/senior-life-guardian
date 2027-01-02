/** Tiempo máximo para que la app del adulto mayor responda un pedido de ubicación. */
export const LOCATION_REQUEST_TTL_MS = 60_000;

/** Espera mínima entre pedidos del mismo guardián, para no saturar el teléfono. */
export const LOCATION_REQUEST_COOLDOWN_MS = 20_000;

export type LocationRequestStatus = "pending" | "fulfilled" | "expired";
export type LocationRequestSource = "fresh" | "last_known";

export function isLocationRequestExpired(expiresAt: string, now = Date.now()): boolean {
  return new Date(expiresAt).getTime() <= now;
}

export function isValidLocationPair(
  lat: number | null | undefined,
  lng: number | null | undefined,
): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}
