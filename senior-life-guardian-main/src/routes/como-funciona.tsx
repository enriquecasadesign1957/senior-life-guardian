import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Play, Star } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site-layout";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { EmergencySimulator } from "@/components/sales-demo/emergency-simulator";
import { checkoutUrl, formatPlanPrice, PLAN } from "@/lib/plans";
import { isInternational, paymentLabel } from "@/lib/market";
import { buildPublicPageMeta, breadcrumbJsonLd, jsonLdHeadScript } from "@/lib/seo";

const YOUTUBE_VIDEO_ID = "xSOKFh1oZnI";
const YOUTUBE_THUMB = `https://img.youtube.com/vi/${YOUTUBE_VIDEO_ID}/maxresdefault.jpg`;

type TestimonialSegment = { text: string; highlight?: boolean };

const TESTIMONIALS: {
  segments: TestimonialSegment[];
  author: string;
  role: string;
}[] = [
  {
    segments: [
      { text: isInternational
          ? "Estaba buscando una alarma para mi mamá, pero todas cobraban sobre 30 dólares al mes. Encontré Senior Safe y "
          : "Estaba buscando una alarma para mi mamá en Villa Alemana, pero todas cobraban sobre 30 mil pesos al mes. Encontré Senior Safe y " },
      { text: `por $${formatPlanPrice(PLAN.monthly)} tengo la tranquilidad`, highlight: true },
      { text: " de que si le pasa algo, el aviso me llega al segundo por WhatsApp y me llama automáticamente. Excelente servicio." },
    ],
    author: "Carmen R.",
    role: "Hija y cuidadora · Villa Alemana",
  },
  {
    segments: [
      { text: "Lo uso yo mismo cuando salgo a trabajar temprano en Santiago Centro por el tema de la delincuencia. El menú con los 3 botones de emergencia (Salud, Accidente, Delincuencia) es súper rápido y " },
      { text: "mis hermanos saben exactamente mi ubicación GPS", highlight: true },
      { text: " en el mapa si pasa algo." },
    ],
    author: "Jorge M.",
    role: "Usuario universal · Santiago Centro",
  },
  {
    segments: [
      { text: "La bajamos desde Google Play en el celular de mi papá en un minuto. Inició sesión con el correo y " },
      { text: "funciona impecable", highlight: true },
      { text: ". Totalmente recomendado por el precio." },
    ],
    author: "Paulina S.",
    role: "Viña del Mar",
  },
];

const TRUST_CTA_ITEMS = [
  `Pago seguro con ${paymentLabel}`,
  "Sin contratos ni permanencia",
  "Cancela con 1 click cuando quieras",
] as const;

export const Route = createFileRoute("/como-funciona")({
  head: () => {
    const page = buildPublicPageMeta({
      title: "Alerta familiar WhatsApp, SMS y GPS — Cómo funciona Senior Safe",
      description:
        isInternational
          ? `Simulador SOS en vivo: mira cómo Senior Safe envía alerta familiar por WhatsApp, SMS, GPS y llamada automática. Desde $${formatPlanPrice(PLAN.monthly)} USD/mes, sin permanencia.`
          : "Simulador SOS en vivo: mira cómo Senior Safe envía alerta familiar por WhatsApp, SMS, GPS y llamada automática. Desde $6.900/mes, sin permanencia.",
      pathname: "/como-funciona",
      ogTitle: "Alerta familiar WhatsApp, SMS y GPS",
    });

    return {
      ...page,
      scripts: [
        jsonLdHeadScript(
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Cómo funciona", path: "/como-funciona" },
          ]),
        ),
      ],
    };
  },
  component: ComoFuncionaPage,
});

function StarRating() {
  return (
    <div className="flex items-center gap-0.5 mb-4" aria-label="5 estrellas">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] fill-amber-400 text-amber-400 shrink-0"
          aria-hidden
        />
      ))}
    </div>
  );
}

function VideoReinforcementSection() {
  const [playing, setPlaying] = useState(false);

  return (
    <section
      aria-labelledby="video-tranquilidad"
      className="mt-10 md:mt-14 pt-8 md:pt-10 border-t border-slate-200"
    >
      <h2
        id="video-tranquilidad"
        className="text-lg sm:text-xl md:text-2xl font-bold text-center text-slate-900 leading-snug px-1"
      >
        Mira cómo Senior Safe protege a tu familiar en caso de emergencia
      </h2>
      <p className="text-center text-muted-foreground text-sm sm:text-base max-w-xl mx-auto mt-2 mb-5 md:mb-6 leading-relaxed px-1 line-clamp-2 sm:line-clamp-none">
        Ya probaste el simulador — ahora conoce el servicio completo en 2 minutos.
      </p>

      <div className="relative aspect-video w-full max-w-2xl mx-auto rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-slate-900">
        {playing ? (
          <iframe
            src={`https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?rel=0&modestbranding=1&autoplay=1`}
            title="Alarma Senior Safe — video explicativo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 flex flex-col items-center justify-center w-full h-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00845a]"
            aria-label="Reproducir video: cómo funciona Senior Safe"
          >
            <img
              src={YOUTUBE_THUMB}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
              loading="lazy"
            />
            <span className="absolute inset-0 bg-slate-950/35 group-hover:bg-slate-950/25 transition-colors" />
            <span className="relative z-10 flex flex-col items-center gap-3 px-4">
              <span className="flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#00845a] text-white shadow-2xl group-hover:scale-105 group-hover:bg-[#006b48] transition-all duration-300">
                <Play className="w-6 h-6 sm:w-9 sm:h-9 ml-1 fill-current" aria-hidden />
              </span>
              <span className="text-white text-sm sm:text-base font-bold drop-shadow-md text-center leading-snug">
                Ver video explicativo
              </span>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}

function ComoFuncionaFaq() {
  const items: { q: string; a: string }[] = [
    {
      q: "¿Cómo llega la alerta a la familia?",
      a: "El SMS llega a los guardianes de inmediato. El WhatsApp les llega 15 segundos después, y la llamada, hacia el minuto, si nadie confirmó. Las llamadas se detienen si alguien confirma; el WhatsApp sale igual.",
    },
    {
      q: "¿A quién avisa?",
      a: "A hasta 3 personas que ustedes eligen: hijos, nietos, vecinos o cuidadores. Avisa a esa red, no a una central.",
    },
    {
      q: "¿Cuánto tarda?",
      a: "Hay 3 segundos para cancelar el envío. Si no se cancela, el SMS sale en ese momento. El WhatsApp, 15 segundos después. La llamada, a los 60 segundos, solo si nadie confirmó. El tiempo también depende de la conexión a internet y de la cobertura.",
    },
    {
      q: "¿Qué pasa si el celular detecta una caída?",
      a: "Si registra un golpe y 3 segundos sin movimiento, vibra y muestra una cuenta de 30 segundos. La persona puede cancelar. Si no cancela, recién ahí sale la alerta a la familia. El celular tiene que ir con la persona. Depende del sensor del teléfono y no cubre todos los casos. En iPhone funciona desde Safari y no está comprobado en segundo plano.",
    },
    {
      q: "¿La ubicación va en la alerta?",
      a: "Sí. La alerta incluye la ubicación del celular, con un enlace a Google Maps, cuando el teléfono puede obtenerla.",
    },
    {
      q: "¿Puedo cancelar si fue un error?",
      a: "En el botón rojo hay 3 segundos para cancelar antes del SMS. En una posible caída hay 30 segundos en pantalla. Si se cancela a tiempo, la familia no recibe el aviso.",
    },
    {
      q: "¿La primera pulsación del botón rojo avisa a la familia?",
      a: "No. Haz la primera pulsación durante la instalación, con tu familiar al lado. Es una práctica guiada: la app activa la ubicación y WhatsApp, y no avisa a nadie. Desde la segunda pulsación, el botón envía la alerta real.",
    },
    {
      q: "¿Reemplaza llamar a emergencias?",
      a: isInternational
        ? "No. Senior Safe avisa a tu familia. En una emergencia llama al número de emergencias de tu país."
        : "No. Senior Safe avisa a tu familia. En una emergencia llama al 131 (ambulancia), al 132 (Bomberos) o al 133 (Carabineros).",
    },
  ];

  return (
    <section
      id="preguntas"
      aria-labelledby="faq-como-funciona"
      className="mt-10 md:mt-14 pt-8 md:pt-10 border-t border-slate-200"
    >
      <h2
        id="faq-como-funciona"
        className="text-lg sm:text-xl md:text-2xl font-bold text-center text-slate-900 leading-snug px-1"
      >
        Preguntas frecuentes
      </h2>
      <div className="max-w-2xl mx-auto mt-6">
        {items.map((item) => (
          <details key={item.q} className="border-b border-slate-200 py-3">
            <summary className="cursor-pointer font-semibold text-slate-900 text-base leading-snug">
              {item.q}
            </summary>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">{item.a}</p>
          </details>
        ))}
      </div>
      <p className="text-center mt-6 text-sm">
        <Link to="/" hash="faq" className="font-semibold text-slate-900 underline underline-offset-4">
          Más respuestas en la FAQ completa
        </Link>
      </p>
    </section>
  );
}

function ComoFuncionaPage() {
  const monthlyLabel = `$${formatPlanPrice(PLAN.monthly)}/mes`;

  return (
    <div className="min-h-screen bg-background text-foreground antialiased overflow-x-hidden">
      <SiteHeader />
      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-2 md:py-12">
        <Link
          to="/"
          className="hidden sm:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 md:mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          Volver al inicio
        </Link>

        {/* 1. Hero */}
        <header className="text-center max-w-3xl mx-auto">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight tracking-tight px-1">
            Alerta familiar por WhatsApp, SMS y GPS
          </h1>
          <p className="mt-2 md:mt-4 text-sm sm:text-base md:text-lg text-muted-foreground leading-snug md:leading-relaxed max-w-2xl mx-auto px-1 line-clamp-2 md:line-clamp-none">
            Un botón SOS avisa en segundos a tu familia — con ubicación en Google Maps y llamada si nadie confirma.
          </p>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto px-1">
            Al pulsar y confirmar el envío tienes 3 segundos para cancelar. Después, Senior Safe avisa por SMS a tus guardianes de inmediato, por WhatsApp unos 15 segundos más tarde y, si nadie confirma, llama por teléfono hacia el minuto, a un guardián por vez.
          </p>
        </header>

        {/* 2. Simulador interactivo — inmediatamente tras el hero */}
        <section aria-labelledby="simulador-titulo" className="mt-3 md:mt-6">
          <h2 id="simulador-titulo" className="sr-only">
            Simulador interactivo Senior Safe
          </h2>
          <p className="text-center text-xs sm:text-sm font-semibold text-sky-700 mb-2 md:mb-3">
            ¡Pruébalo en tiempo real! Toca S.O.S abajo ↓
          </p>
          <EmergencySimulator
            embedded
            showIntro={false}
            showConversionTrigger
            priorityMobile
            categoryHint="Toca una opción y avisaremos a tu familia en segundos."
            smsFirst
          />
          <p className="mt-3 text-center text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl mx-auto px-1">
            En el simulador los tiempos están abreviados. En una alerta real la llamada entra a los 60 segundos, si nadie confirma.
          </p>
        </section>

        {/* 3. Video — refuerzo después del simulador */}
        <VideoReinforcementSection />
        <ComoFuncionaFaq />
      </main>

      {/* 4. Testimonios */}
      <section
        aria-labelledby="testimonios-titulo"
        className="bg-slate-50 border-y border-slate-100 py-10 md:py-16 mt-8 md:mt-12"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2
            id="testimonios-titulo"
            className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-slate-900 mb-8 md:mb-10 leading-snug px-1"
          >
            Familias chilenas que ya confían en Senior Safe
          </h2>
          <ul className="grid gap-5 sm:gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <li
                key={item.author}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow flex flex-col min-w-0"
              >
                <StarRating />
                <blockquote className="text-slate-700 text-sm sm:text-[15px] leading-relaxed flex-1 break-words">
                  &ldquo;
                  {item.segments.map((seg, i) =>
                    seg.highlight ? (
                      <strong key={i} className="font-bold text-slate-900">
                        {seg.text}
                      </strong>
                    ) : (
                      <span key={i}>{seg.text}</span>
                    ),
                  )}
                  &rdquo;
                </blockquote>
                <footer className="mt-5 pt-4 border-t border-slate-100 text-sm min-w-0">
                  <cite className="not-italic font-semibold text-slate-900">{item.author}</cite>
                  <span className="block text-muted-foreground mt-0.5 text-xs sm:text-sm leading-snug">
                    {item.role}
                  </span>
                </footer>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA final */}
      <section aria-labelledby="cta-contratar" className="py-12 md:py-20 bg-background">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2
            id="cta-contratar"
            className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 mb-3 leading-snug px-1"
          >
            ¿Listo para proteger a los tuyos por solo {monthlyLabel}?
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-7 md:mb-8 leading-relaxed px-1">
            Sin contratos amarrados, sin equipos caros. Todo el control en tu celular.
          </p>
          <a
            href={checkoutUrl()}
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto max-w-md mx-auto px-6 py-4 sm:px-8 sm:py-4 md:px-10 md:py-5 rounded-full text-white text-sm sm:text-base md:text-lg font-bold shadow-xl hover:scale-[1.02] hover:shadow-2xl transition-all duration-300 bg-[#00845a] hover:bg-[#006b48] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00845a]"
          >
            Proteger a mi familia ahora — {monthlyLabel}
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden />
          </a>
          <ul
            className="mt-5 md:mt-6 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs sm:text-sm text-slate-600 leading-snug px-1"
            aria-label="Garantías de compra"
          >
            {TRUST_CTA_ITEMS.map((item, i) => (
              <li key={item} className="flex items-center gap-1.5 shrink-0">
                {i > 0 && (
                  <span className="hidden sm:inline text-slate-300 mx-0.5" aria-hidden>
                    ·
                  </span>
                )}
                <span className="text-[#00845a] font-bold" aria-hidden>
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
