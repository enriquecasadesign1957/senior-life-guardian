import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-layout";
import { buildPublicPageMeta, breadcrumbJsonLd, jsonLdHeadScript } from "@/lib/seo";
import { isInternational, SUPPORT_EMAIL } from "@/lib/market";

export const Route = createFileRoute("/privacidad")({
  head: () => {
    const page = buildPublicPageMeta({
      title: "Política de Privacidad — Alarma Senior Safe",
      description:
        isInternational
          ? "Cómo recopilamos, usamos y protegemos tus datos personales en Alarma Senior Safe. Latinoamérica."
          : "Cómo recopilamos, usamos y protegemos tus datos personales en Alarma Senior Safe. Chile.",
      pathname: "/privacidad",
      robots: "index,follow",
    });

    return {
      ...page,
      scripts: [
        jsonLdHeadScript(
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Privacidad", path: "/privacidad" },
          ]),
        ),
      ],
    };
  },
  component: Privacy,
});

function Privacy() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-6 py-16 md:py-24">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">Política de Privacidad</h1>
        <p className="text-muted-foreground mb-10">Última actualización: enero 2027</p>

        <div className="prose prose-neutral max-w-none space-y-8 text-foreground">
          <section>
            <h2 className="text-2xl font-bold mb-3">1. Información que recopilamos</h2>
            <p className="text-muted-foreground leading-relaxed">
              Recopilamos la información necesaria para prestar el servicio de Alarma Senior Safe:
              nombre, email, teléfono, contactos familiares, ubicación GPS durante una alerta, la
              última ubicación conocida para el portal familia y registros de uso de la app. Cuando
              un guardián autorizado pide la ubicación, registramos esa consulta.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">2. Uso de la información</h2>
            <p className="text-muted-foreground leading-relaxed">
              Usamos tus datos exclusivamente para enviar alertas de emergencia a tus contactos,
              mostrar a los guardianes autorizados la ubicación cuando la piden, mejorar el servicio
              y comunicarnos contigo sobre tu cuenta. Nunca vendemos tus datos a terceros.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">3. Compartir información</h2>
            <p className="text-muted-foreground leading-relaxed">
              Compartimos datos solo con los contactos familiares que tú autorices y con proveedores
              necesarios para el envío de mensajes (WhatsApp, SMS y llamadas), bajo estrictos
              acuerdos de confidencialidad. La ubicación pedida por un guardián se muestra solo a
              ese guardián, dentro del portal familia.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">4. Analítica y publicidad</h2>
            <p className="text-muted-foreground leading-relaxed">
              Usamos Google Analytics 4 y, cuando corresponde, herramientas vinculadas a Google Ads para
              medir visitas, campañas y conversiones en el sitio. Estos servicios pueden usar cookies o
              identificadores similares. También usamos Microsoft Clarity para mejorar la experiencia de
              uso. Puedes limitar el seguimiento desde la configuración de tu navegador.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">5. Seguridad</h2>
            <p className="text-muted-foreground leading-relaxed">
              Aplicamos cifrado en tránsito y en reposo. Nuestra plataforma cloud cumple con estándares
              internacionales de seguridad para proteger tu información.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">6. Tus derechos</h2>
            <p className="text-muted-foreground leading-relaxed">
              Puedes acceder, modificar o eliminar tus datos en cualquier momento escribiendo a{" "}
              {SUPPORT_EMAIL}.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">7. Contacto</h2>
            <p className="text-muted-foreground leading-relaxed">
              Para cualquier consulta sobre privacidad, contáctanos en {SUPPORT_EMAIL}.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
