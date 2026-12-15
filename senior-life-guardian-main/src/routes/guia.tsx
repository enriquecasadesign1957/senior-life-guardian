import { createFileRoute, Link } from "@tanstack/react-router";
import { isInternational } from "@/lib/market";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  KeyRound,
  MapPin,
  MessageCircle,
  Shield,
  Smartphone,
  Users,
  Bell,
  Apple,
  ArrowUp,
} from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site-layout";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { checkoutUrl } from "@/lib/plans";
import { SENIOR_SAFE_INSTALL_GUIDE_URL, SENIOR_SAFE_PLAY_STORE_URL } from "@/lib/app-url";
import { seniorSafeWhatsAppMeUrl } from "@/lib/twilio";
import { buildPublicPageMeta, breadcrumbJsonLd, jsonLdHeadScript } from "@/lib/seo";

export const Route = createFileRoute("/guia")({
  head: () => {
    const page = buildPublicPageMeta({
      title: "Cómo instalar Senior Safe en el celular del abuelo — Guía paso a paso",
      description:
        isInternational
          ? "Cómo instalar Senior Safe: Google Play en Android, guía iPhone, guardianes, WhatsApp, GPS y botón SOS. Latinoamérica."
          : "Cómo instalar Senior Safe: Google Play en Android, guía iPhone, guardianes, WhatsApp, GPS y botón SOS. Chile.",
      pathname: "/guia",
      ogTitle: "Instalar Senior Safe en el celular del abuelo",
    });

    return {
      ...page,
      scripts: [
        jsonLdHeadScript(
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Guía de instalación", path: "/guia" },
          ]),
        ),
      ],
    };
  },
  component: GuiaPage,
});

const PETROL = "var(--brand-petrol)";
const DEEP = "var(--brand-petrol-deep)";
const GREEN = "#16a34a";
const RED = "#dc2626";

const STEPS = [
  {
    n: 1,
    title: "Contrata el Plan Único",
    desc: isInternational
      ? "Entra a alarmaseniorsafe.com, elige mensual o anual y paga con Lemon Squeezy. Al terminar verás un código QR o un enlace para el celular del adulto mayor."
      : "Entra a alarmaseniorsafe.cl, elige mensual o anual y paga con Webpay Plus. Al terminar verás un código QR o un enlace para el celular del adulto mayor.",
    tip: "Guarda el comprobante de pago por si lo necesitas después.",
  },
  {
    n: 2,
    title: "Descarga la app en el celular (Android)",
    desc: "En Google Play busca “Senior Safe” o abre play.google.com/store/apps/details?id=cl.alarmaseniorsafe.app. Instala e inicia sesión con el mismo correo del plan. En iPhone usa la guía Safari más abajo.",
    tip: "La app oficial de Android ya está en Google Play.",
  },
  {
    n: 3,
    title: "Abre Senior Safe e inicia sesión",
    desc: "Al abrir la app, inicia sesión con el correo de la cuenta. Luego crea el PIN, agrega guardianes y activa ubicación.",
    tip: "Si ya pagaste y no encuentras la app, escríbenos por WhatsApp.",
  },
  {
    n: 4,
    title: "Configura la protección y haz la primera pulsación",
    desc: "Dentro de la app: crea un PIN de 4 dígitos, acepta el permiso de ubicación y agrega a tus familiares guardianes. Haz la primera pulsación del botón rojo durante la instalación, con tu familiar al lado. Es una práctica guiada: la app activa la ubicación y WhatsApp, y no avisa a nadie. Desde la segunda pulsación, el botón envía la alerta real.",
    tip: "Al pulsar y confirmar el envío tienes 3 segundos para cancelar. Después, Senior Safe avisa por SMS a tus guardianes de inmediato, por WhatsApp unos 15 segundos más tarde y, si nadie confirma, llama por teléfono hacia el minuto, a un guardián por vez.",
  },
  {
    n: 5,
    title: "Activa las alertas por WhatsApp",
    desc: "Escribe ACTIVAR o cualquier mensaje al WhatsApp comercial de Senior Safe (+56 9 7140 4580). Así vinculamos tu cuenta con las notificaciones familiares.",
    tip: "Solo necesitas hacerlo una vez después de contratar.",
  },
  {
    n: 6,
    title: "Uso diario — ya estás protegido",
    desc: "El adulto mayor usa el botón rojo SOS si necesita ayuda. Si el celular detecta una posible caída, muestra una cuenta de 30 segundos, vibra y suena en los últimos 15. La persona puede cancelar. Si la cuenta llega a cero, la app avisa a los guardianes.",
    tip: "Mantén el celular con batería y conexión a internet cuando sea posible.",
  },
];

function GuiaPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section
          className="py-16 md:py-20 text-white"
          style={{ background: `linear-gradient(135deg, ${DEEP}, ${PETROL})` }}
        >
          <div className="max-w-3xl mx-auto px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold mb-6">
              <Download className="w-4 h-4" />
              Guía paso a paso
            </div>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              Cómo instalar Senior Safe en el celular del abuelo
            </h1>
            <p className="text-lg text-white/90 leading-relaxed max-w-2xl mx-auto">
              En Android: descarga desde Google Play. En iPhone: agrega a la pantalla de inicio con Safari.
              Luego conecta a la familia en pocos minutos.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={SENIOR_SAFE_PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white font-bold shadow-lg"
                style={{ color: DEEP }}
              >
                Disponible en Google Play
                <ArrowRight className="w-5 h-5" />
              </a>
              <a
                href={seniorSafeWhatsAppMeUrl("Hola, necesito ayuda para instalar Senior Safe")}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full font-bold ring-2 ring-white/30 text-white"
              >
                <MessageCircle className="w-5 h-5" />
                Ayuda por WhatsApp
              </a>
            </div>
          </div>
        </section>

        <section className="py-14 md:py-16 bg-background">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">Antes de empezar</h2>
            <ul className="grid sm:grid-cols-2 gap-4">
              {[
                "Un smartphone Android o iPhone compatible",
                "Conexión a internet (Wi‑Fi o datos móviles)",
                "Haber contratado el Plan Único en alarmaseniorsafe.cl",
                "Los teléfonos de familiares que serán guardianes",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 bg-card border border-border rounded-2xl p-4 text-sm md:text-base"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: GREEN }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-14 md:py-16" style={{ background: "var(--gradient-soft)" }}>
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Los 6 pasos</h2>
            <div className="space-y-6">
              {STEPS.map((step) => (
                <article
                  key={step.n}
                  className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-sm"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0"
                      style={{ background: DEEP }}
                    >
                      {step.n}
                    </span>
                    <div>
                      <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                      <p className="mt-3 text-sm font-medium" style={{ color: PETROL }}>
                        💡 {step.tip}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 md:py-16 bg-background">
          <div className="max-w-4xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Cómo instalar según tu teléfono</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-3xl p-6 md:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <Smartphone className="w-8 h-8" style={{ color: GREEN }} />
                  <h3 className="text-xl font-bold">Android</h3>
                </div>
                <ol className="space-y-4 text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="font-bold text-foreground">1.</span>
                    Abre{" "}
                    <a
                      href={SENIOR_SAFE_PLAY_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline underline-offset-2"
                      style={{ color: PETROL }}
                    >
                      Google Play — Senior Safe
                    </a>
                    .
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-foreground">2.</span>
                    Toca <strong className="text-foreground">Instalar</strong> y espera a que termine.
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-foreground">3.</span>
                    Abre la app e inicia sesión con el correo de tu plan.
                  </li>
                </ol>
              </div>

              <div className="bg-card border border-border rounded-3xl p-6 md:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <Apple className="w-8 h-8" style={{ color: PETROL }} />
                  <h3 className="text-xl font-bold">iPhone (Safari)</h3>
                </div>
                <ol className="space-y-4 text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="font-bold text-foreground">1.</span>
                    Abre el enlace en <strong className="text-foreground">Safari</strong> (no en Chrome).
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="font-bold text-foreground shrink-0">2.</span>
                    <span>
                      Toca el botón <strong className="text-foreground inline-flex items-center gap-1">
                        Compartir <ArrowUp className="w-4 h-4" />
                      </strong>{" "}
                      (cuadrado con flecha hacia arriba).
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-foreground">3.</span>
                    Elige <strong className="text-foreground">Agregar a pantalla de inicio</strong> y confirma.
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 md:py-16" style={{ background: "var(--gradient-soft)" }}>
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">Dentro de la app</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: KeyRound, label: "PIN de seguridad", color: DEEP },
                { icon: Users, label: "Guardianes familiares", color: GREEN },
                { icon: MapPin, label: "GPS activado", color: "#f59e0b" },
                { icon: Shield, label: "Sensor de caídas", color: PETROL },
                { icon: Bell, label: "Primera pulsación: práctica guiada", color: RED },
                { icon: MessageCircle, label: "ACTIVAR o cualquier mensaje", color: "#25D366" },
              ].map(({ icon: Icon, label, color }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 bg-card border border-border rounded-2xl p-4"
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ background: color }}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="font-semibold text-sm md:text-base">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 md:py-16 bg-background">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">¿Aún no has contratado?</h2>
            <p className="text-muted-foreground mb-8">
              El primer paso es activar tu Plan Único. Luego sigues esta misma guía para instalar.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/checkout"
                search={{ mode: "contratar", plan: "unico", periodo: "mensual" }}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-white font-bold"
                style={{ background: DEEP }}
              >
                Contratar ahora
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={checkoutUrl()}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border border-border font-semibold"
              >
                Ver checkout
              </a>
            </div>
            <p className="mt-8 text-xs text-muted-foreground break-all">
              Enlace de esta guía: {SENIOR_SAFE_INSTALL_GUIDE_URL}
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
