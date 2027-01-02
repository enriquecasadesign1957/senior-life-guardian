-- Hora real de la lectura GPS. El latido de la app no debe rejuvenecerla.
-- Idempotente. El backend usa service_role.

ALTER TABLE public.device_status
  ADD COLUMN IF NOT EXISTS last_location_at timestamptz;

UPDATE public.device_status
SET last_location_at = updated_at
WHERE last_location_at IS NULL
  AND last_lat IS NOT NULL
  AND last_lng IS NOT NULL;

ALTER TABLE public.location_requests
  ADD COLUMN IF NOT EXISTS located_at timestamptz;

NOTIFY pgrst, 'reload schema';
