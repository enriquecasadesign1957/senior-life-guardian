/** Título y descripción del head. El H1 y el cuerpo siguen en el artículo. */
const HEADS: Record<string, { title: string; description: string }> = {
  "teleasistencia-adultos-mayores-chile": {
    title: "Teleasistencia para adultos mayores en Chile: precios y guía",
    description:
      "Guía de teleasistencia para adultos mayores en Chile: alertas a la familia, ubicación GPS y precios del plan mensual o anual.",
  },
  "localizador-gps-adulto-mayor": {
    title: "Localizador GPS para adultos mayores en Chile",
    description:
      "El localizador GPS para adultos mayores muestra dónde está tu familiar cuando hay una alerta, para que la familia pueda actuar a tiempo.",
  },
  "boton-de-panico-para-adultos-mayores": {
    title: "Botón de pánico para adultos mayores en Chile",
    description:
      "El botón de pánico para adultos mayores avisa a la familia desde el celular, con ubicación, WhatsApp, SMS y llamada si nadie responde.",
  },
  "alarma-sos-para-adultos-mayores": {
    title: "Cómo instalar una alarma SOS en el celular del adulto mayor",
    description:
      "Guía para dejar el celular de mamá o papá como alarma SOS: instalación simple, guardianes y aviso por WhatsApp, SMS y llamada si no pueden marcar.",
  },
};

export function archivedArticleHead(
  slug: string,
): { title: string; description: string } | undefined {
  return HEADS[slug];
}
