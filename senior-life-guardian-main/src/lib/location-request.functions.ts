import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  assertFamilySession,
  assertSeniorAccess,
  seniorAccessTokenSchema,
} from "@/lib/senior-access-auth";
import { syncDeviceStatus } from "@/lib/device-status-sync";
import {
  LOCATION_REQUEST_COOLDOWN_MS,
  LOCATION_REQUEST_TTL_MS,
  isLocationRequestExpired,
  isValidLocationPair,
  type LocationRequestSource,
  type LocationRequestStatus,
} from "@/lib/location-request";

const familySessionSchema = z.object({
  family_member_id: z.string().uuid(),
  contract_signup_id: z.string().uuid(),
  session_token: seniorAccessTokenSchema,
});

const seniorSchema = z.object({
  signupId: z.string().uuid(),
  accessToken: seniorAccessTokenSchema,
});

type LocationRequestRow = {
  id: string;
  contract_signup_id: string;
  family_member_id: string;
  status: LocationRequestStatus;
  source: LocationRequestSource | null;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  requested_at: string;
  expires_at: string;
  fulfilled_at: string | null;
  located_at: string | null;
};

async function assertActiveFamilyMember(familyMemberId: string, contractSignupId: string) {
  const { data } = await supabaseAdmin
    .from("family_members")
    .select("id, contract_signup_id, activo")
    .eq("id", familyMemberId)
    .maybeSingle();
  if (!data || !data.activo || data.contract_signup_id !== contractSignupId) {
    throw new Error("Sesión inválida. Ingresa de nuevo al Portal Familia.");
  }
}

async function logLocationAccess(
  familyMemberId: string,
  signupId: string,
  action: string,
  metadata?: Record<string, unknown>,
) {
  try {
    await supabaseAdmin.from("family_access_log").insert({
      family_member_id: familyMemberId,
      contract_signup_id: signupId,
      action,
      metadata: (metadata ?? null) as never,
    });
  } catch {
    /* el registro no debe bloquear la consulta */
  }
}

async function expireStaleRequests(signupId: string) {
  const now = new Date().toISOString();
  await supabaseAdmin
    .from("location_requests")
    .update({ status: "expired" })
    .eq("contract_signup_id", signupId)
    .eq("status", "pending")
    .lte("expires_at", now);
}

async function readLastKnown(signupId: string) {
  const { data } = await supabaseAdmin
    .from("device_status")
    .select("last_lat, last_lng, last_location_at")
    .eq("contract_signup_id", signupId)
    .maybeSingle();
  if (!data || !isValidLocationPair(data.last_lat, data.last_lng)) return null;
  return {
    lat: data.last_lat as number,
    lng: data.last_lng as number,
    at: data.last_location_at,
  };
}

function publicRequest(row: LocationRequestRow) {
  return {
    id: row.id,
    status: row.status,
    source: row.source,
    lat: row.lat,
    lng: row.lng,
    accuracy: row.accuracy,
    requested_at: row.requested_at,
    expires_at: row.expires_at,
    fulfilled_at: row.fulfilled_at,
    located_at: row.located_at,
  };
}

const REQUEST_COLUMNS =
  "id, contract_signup_id, family_member_id, status, source, lat, lng, accuracy, requested_at, expires_at, fulfilled_at, located_at";

export const requestFamilyLocation = createServerFn({ method: "POST" })
  .inputValidator((input) => familySessionSchema.parse(input))
  .handler(async ({ data }) => {
    await assertFamilySession(data.family_member_id, data.contract_signup_id, data.session_token);
    await assertActiveFamilyMember(data.family_member_id, data.contract_signup_id);
    const signupId = data.contract_signup_id;
    await expireStaleRequests(signupId);

    const { data: pending } = await supabaseAdmin
      .from("location_requests")
      .select(REQUEST_COLUMNS)
      .eq("contract_signup_id", signupId)
      .eq("family_member_id", data.family_member_id)
      .eq("status", "pending")
      .order("requested_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (pending && !isLocationRequestExpired(pending.expires_at)) {
      return {
        request: publicRequest(pending as LocationRequestRow),
        lastKnown: await readLastKnown(signupId),
        reused: true,
      };
    }

    const { data: recent } = await supabaseAdmin
      .from("location_requests")
      .select("requested_at")
      .eq("family_member_id", data.family_member_id)
      .order("requested_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (
      recent &&
      Date.now() - new Date(recent.requested_at).getTime() < LOCATION_REQUEST_COOLDOWN_MS
    ) {
      throw new Error("Espera unos segundos antes de pedir la ubicación otra vez.");
    }

    const expiresAt = new Date(Date.now() + LOCATION_REQUEST_TTL_MS).toISOString();
    const { data: created, error } = await supabaseAdmin
      .from("location_requests")
      .insert({
        contract_signup_id: signupId,
        family_member_id: data.family_member_id,
        status: "pending",
        expires_at: expiresAt,
      })
      .select(REQUEST_COLUMNS)
      .single();

    if (error || !created) {
      throw new Error("No pudimos pedir la ubicación. Inténtalo de nuevo.");
    }

    await logLocationAccess(data.family_member_id, signupId, "location_requested", {
      request_id: created.id,
    });

    return {
      request: publicRequest(created as LocationRequestRow),
      lastKnown: await readLastKnown(signupId),
      reused: false,
    };
  });

export const getFamilyLocationRequest = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    familySessionSchema.extend({ request_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data }) => {
    await assertFamilySession(data.family_member_id, data.contract_signup_id, data.session_token);
    await assertActiveFamilyMember(data.family_member_id, data.contract_signup_id);
    await expireStaleRequests(data.contract_signup_id);

    const { data: row } = await supabaseAdmin
      .from("location_requests")
      .select(REQUEST_COLUMNS)
      .eq("id", data.request_id)
      .eq("contract_signup_id", data.contract_signup_id)
      .eq("family_member_id", data.family_member_id)
      .maybeSingle();

    if (!row) throw new Error("No encontramos ese pedido de ubicación.");

    return {
      request: publicRequest(row as LocationRequestRow),
      lastKnown: await readLastKnown(data.contract_signup_id),
    };
  });

export const claimPendingLocationRequest = createServerFn({ method: "POST" })
  .inputValidator((input) => seniorSchema.parse(input))
  .handler(async ({ data }) => {
    await assertSeniorAccess(data.signupId, data.accessToken);
    await expireStaleRequests(data.signupId);

    const { data: pending } = await supabaseAdmin
      .from("location_requests")
      .select("id, expires_at")
      .eq("contract_signup_id", data.signupId)
      .eq("status", "pending")
      .order("requested_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!pending || isLocationRequestExpired(pending.expires_at)) {
      return { requestId: null as string | null };
    }
    return { requestId: pending.id };
  });

export const fulfillLocationRequest = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    seniorSchema
      .extend({
        requestId: z.string().uuid(),
        lat: z.number().finite().optional(),
        lng: z.number().finite().optional(),
        accuracy: z.number().finite().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    await assertSeniorAccess(data.signupId, data.accessToken);

    const { data: row } = await supabaseAdmin
      .from("location_requests")
      .select("id, status, expires_at, family_member_id")
      .eq("id", data.requestId)
      .eq("contract_signup_id", data.signupId)
      .maybeSingle();

    if (!row || row.status !== "pending") {
      return { ok: false as const };
    }

    if (isLocationRequestExpired(row.expires_at)) {
      await supabaseAdmin.from("location_requests").update({ status: "expired" }).eq("id", row.id);
      return { ok: false as const };
    }

    const fresh = isValidLocationPair(data.lat, data.lng);
    const lastKnown = fresh ? null : await readLastKnown(data.signupId);
    const lat = fresh ? (data.lat as number) : (lastKnown?.lat ?? null);
    const lng = fresh ? (data.lng as number) : (lastKnown?.lng ?? null);
    const source: LocationRequestSource | null = fresh ? "fresh" : lastKnown ? "last_known" : null;
    const now = new Date().toISOString();
    const locatedAt = fresh ? now : (lastKnown?.at ?? null);

    if (lat == null || lng == null || !source) {
      await supabaseAdmin
        .from("location_requests")
        .update({ status: "expired", fulfilled_at: now })
        .eq("id", row.id)
        .eq("status", "pending");
      return { ok: false as const };
    }

    const { data: saved } = await supabaseAdmin
      .from("location_requests")
      .update({
        status: "fulfilled",
        source,
        lat,
        lng,
        accuracy: fresh ? (data.accuracy ?? null) : null,
        fulfilled_at: now,
        located_at: locatedAt,
      })
      .eq("id", row.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (!saved) return { ok: false as const };

    if (fresh) {
      await syncDeviceStatus({
        contractSignupId: data.signupId,
        last_lat: lat,
        last_lng: lng,
        gps_enabled: true,
        internet_connected: true,
        locationWrite: true,
      });
    }

    await logLocationAccess(row.family_member_id, data.signupId, "location_fulfilled", {
      request_id: row.id,
      source,
    });

    return { ok: true as const, source };
  });
