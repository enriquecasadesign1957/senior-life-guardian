/** Tres artículos relacionados, los mismos para todo el blog. */
const PREFERRED_RELATED = [
  "teleasistencia-adultos-mayores-chile",
  "deteccion-de-caidas-con-celular-para-mayores",
  "que-hacer-si-mama-cae-y-como-pedir-ayuda",
] as const;

const RELATED_FALLBACK = "localizador-gps-adulto-mayor";

export function relatedBlogSlugs(slug: string): readonly [string, string, string] {
  const related = PREFERRED_RELATED.map((candidate) =>
    candidate === slug ? RELATED_FALLBACK : candidate,
  );
  return [related[0], related[1], related[2]];
}
