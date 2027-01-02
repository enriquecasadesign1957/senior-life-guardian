import { useEffect, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getCurrentCoords } from "@/lib/geo";
import {
  claimPendingLocationRequest,
  fulfillLocationRequest,
} from "@/lib/location-request.functions";
import { readSeniorAccessToken } from "@/lib/senior-access-auth";
import { isNativeApp } from "@/lib/device";

const POLL_MS = 8_000;

/** Si un guardián pide la ubicación, la app lee el GPS y responde. */
export function useLocationRequestResponder(
  signupId: string | null,
  onFreshCoords?: (coords: { lat: number; lng: number; accuracy?: number }) => void,
) {
  const onFreshRef = useRef(onFreshCoords);
  onFreshRef.current = onFreshCoords;
  const claim = useServerFn(claimPendingLocationRequest);
  const fulfill = useServerFn(fulfillLocationRequest);
  const claimRef = useRef(claim);
  const fulfillRef = useRef(fulfill);
  claimRef.current = claim;
  fulfillRef.current = fulfill;

  useEffect(() => {
    if (!signupId) return;
    let alive = true;
    let busy = false;

    const tick = async () => {
      if (!alive || busy) return;
      if (!isNativeApp() && typeof document !== "undefined" && document.hidden) return;
      busy = true;
      try {
        const token = readSeniorAccessToken(signupId);
        if (!token) return;
        const pending = await claimRef.current({ data: { signupId, accessToken: token } });
        if (!pending.requestId) return;

        const coords = await getCurrentCoords({
          highAccuracy: true,
          timeoutMs: 12_000,
          maximumAgeMs: 0,
        });
        if (!alive) return;
        const saved = await fulfillRef.current({
          data: {
            signupId,
            accessToken: token,
            requestId: pending.requestId,
            ...(coords ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy } : {}),
          },
        });
        if (saved.ok && coords) onFreshRef.current?.(coords);
      } catch (e) {
        console.warn("[location-request] responder", e);
      } finally {
        busy = false;
      }
    };

    void tick();
    const id = window.setInterval(() => void tick(), POLL_MS);
    const onVisible = () => {
      if (!document.hidden || isNativeApp()) void tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [signupId]);
}
