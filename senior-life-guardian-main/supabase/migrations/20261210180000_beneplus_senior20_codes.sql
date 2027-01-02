-- Convenios Beneplus: Toyota, 4Life y Siemens. 20% sobre el Plan Único.

INSERT INTO public.discount_codes (
  code,
  label,
  partner_slug,
  percent_off,
  applies_monthly,
  applies_annual,
  active,
  one_per_customer,
  notes
)
SELECT
  v.code,
  v.label,
  v.partner_slug,
  20,
  true,
  true,
  true,
  false,
  'Convenio Beneplus. 20% sobre el Plan Único, mensual y anual.'
FROM (
  VALUES
    ('TOYOTASENIOR20', 'Toyota — beneficio Senior 20%', 'toyota'),
    ('4LIFESENIOR20', '4Life — beneficio Senior 20%', '4life'),
    ('SENIORSIEMENS20', 'Siemens — beneficio Senior 20%', 'siemens')
) AS v(code, label, partner_slug)
WHERE NOT EXISTS (
  SELECT 1 FROM public.discount_codes d WHERE upper(trim(d.code)) = v.code
);
