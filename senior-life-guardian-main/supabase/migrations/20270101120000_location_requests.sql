-- Pedido de ubicación del guardián. Idempotente.
-- El backend usa service_role.

CREATE TABLE IF NOT EXISTS public.location_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_signup_id uuid NOT NULL,
  family_member_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  source text,
  lat double precision,
  lng double precision,
  accuracy double precision,
  requested_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  fulfilled_at timestamptz,
  CONSTRAINT location_requests_status_chk CHECK (status IN ('pending', 'fulfilled', 'expired')),
  CONSTRAINT location_requests_source_chk CHECK (source IS NULL OR source IN ('fresh', 'last_known'))
);

CREATE INDEX IF NOT EXISTS location_requests_signup_status_idx
  ON public.location_requests (contract_signup_id, status, requested_at DESC);

ALTER TABLE public.location_requests ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.location_requests TO service_role;
GRANT ALL ON public.location_requests TO postgres;

DROP POLICY IF EXISTS "service_role manages location_requests" ON public.location_requests;
CREATE POLICY "service_role manages location_requests"
  ON public.location_requests
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

NOTIFY pgrst, 'reload schema';
