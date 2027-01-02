import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type DeviceStatusPatch = {
  contractSignupId: string;
  last_seen_at?: string;
  /** undefined = conservar valor anterior */
  battery_level?: number | null;
  gps_enabled?: boolean | null;
  internet_connected?: boolean | null;
  app_version?: string | null;
  last_lat?: number | null;
  last_lng?: number | null;
  /** Solo la lectura pedida por el guardián reemplaza un punto reciente. */
  locationWrite?: boolean;
};

type DeviceStatusRow = {
  battery_level: number | null;
  gps_enabled: boolean | null;
  internet_connected: boolean | null;
  app_version: string | null;
  last_lat: number | null;
  last_lng: number | null;
  last_location_at: string | null;
};

/** Tras una lectura pedida, un latido con coordenadas viejas no la reemplaza. */
const FRESH_LOCATION_HOLD_MS = 20_000;

const DEVICE_STATUS_COLUMNS =
  "battery_level, gps_enabled, internet_connected, app_version, last_lat, last_lng, last_location_at";

function coordsChanged(
  prevLat: number | null,
  prevLng: number | null,
  nextLat: number | null,
  nextLng: number | null,
): boolean {
  return prevLat !== nextLat || prevLng !== nextLng;
}

function pickField<T>(patchValue: T | undefined, existingValue: T | null | undefined): T | null {
  return patchValue !== undefined ? patchValue : (existingValue ?? null);
}

async function readDeviceStatus(contractSignupId: string): Promise<DeviceStatusRow | null> {
  const { data, error } = await supabaseAdmin
    .from("device_status")
    .select(DEVICE_STATUS_COLUMNS)
    .eq("contract_signup_id", contractSignupId)
    .maybeSingle();
  if (error) {
    console.error("[device_status] read failed:", error.message);
    throw error;
  }
  return (data ?? null) as DeviceStatusRow | null;
}

/** Una fila por adulto mayor. Solo actualiza campos enviados (no borra batería/internet al sincronizar GPS). */
export async function syncDeviceStatus(patch: DeviceStatusPatch, attempt = 0) {
  const now = patch.last_seen_at ?? new Date().toISOString();
  const prev = await readDeviceStatus(patch.contractSignupId);
  const incomingLat = patch.last_lat;
  const incomingLng = patch.last_lng;
  const hasIncomingCoords =
    typeof incomingLat === "number" &&
    typeof incomingLng === "number" &&
    Number.isFinite(incomingLat) &&
    Number.isFinite(incomingLng);
  const heldAt = prev?.last_location_at ? new Date(prev.last_location_at).getTime() : 0;
  const holdFresh =
    !patch.locationWrite &&
    hasIncomingCoords &&
    prev?.last_lat != null &&
    prev.last_lng != null &&
    heldAt > 0 &&
    Date.now() - heldAt < FRESH_LOCATION_HOLD_MS &&
    coordsChanged(prev.last_lat, prev.last_lng, incomingLat, incomingLng);

  const locationMoved =
    hasIncomingCoords &&
    !holdFresh &&
    (patch.locationWrite ||
      coordsChanged(prev?.last_lat ?? null, prev?.last_lng ?? null, incomingLat, incomingLng));

  const telemetry = {
    last_seen_at: now,
    battery_level: pickField(patch.battery_level, prev?.battery_level),
    gps_enabled: pickField(patch.gps_enabled, prev?.gps_enabled),
    internet_connected: pickField(patch.internet_connected, prev?.internet_connected),
    app_version: pickField(patch.app_version, prev?.app_version),
    updated_at: new Date().toISOString(),
  };

  if (!prev) {
    const { error } = await supabaseAdmin.from("device_status").insert({
      contract_signup_id: patch.contractSignupId,
      ...telemetry,
      last_lat: hasIncomingCoords ? incomingLat : null,
      last_lng: hasIncomingCoords ? incomingLng : null,
      last_location_at: hasIncomingCoords ? now : null,
    });
    if (!error) return { ok: true as const, at: now };
    if (error.code !== "23505" || attempt > 0) {
      console.error("[device_status] sync failed:", error.message);
      throw error;
    }
    // Otra escritura creó la fila. Releer y actualizar sin pisar el punto guardado.
    return syncDeviceStatus(patch, attempt + 1);
  }

  const { error: telemetryError } = await supabaseAdmin
    .from("device_status")
    .update(telemetry)
    .eq("contract_signup_id", patch.contractSignupId);

  if (telemetryError) {
    console.error("[device_status] sync failed:", telemetryError.message);
    throw telemetryError;
  }

  if (locationMoved && hasIncomingCoords) {
    let locationQuery = supabaseAdmin
      .from("device_status")
      .update({
        last_lat: incomingLat,
        last_lng: incomingLng,
        last_location_at: now,
        updated_at: new Date().toISOString(),
      })
      .eq("contract_signup_id", patch.contractSignupId);

    if (!patch.locationWrite) {
      const holdCutoff = new Date(Date.now() - FRESH_LOCATION_HOLD_MS).toISOString();
      locationQuery = locationQuery.or(
        `last_location_at.is.null,last_location_at.lte."${holdCutoff}"`,
      );
    }

    const { error: locationError } = await locationQuery;
    if (locationError) {
      console.error("[device_status] location sync failed:", locationError.message);
      throw locationError;
    }
  }

  return { ok: true as const, at: now };
}
