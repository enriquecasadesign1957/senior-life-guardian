import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Play } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-layout";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { isInternational } from "@/lib/market";
import { buildPublicPageMeta } from "@/lib/seo";
import { PLAN_KEY } from "@/lib/plans";
import {
  CONVENIO_LAS_CONDES,
  convenioCheckoutPath,
  convenioPrecio,
} from "@/lib/convenio-las-condes";

const VIDEOS: { id: string; title: string; short: boolean }[] = [
  { id: "LcSkaWS1c-U", title: "Promoción limitada. Primer mes $50", short: false },
  { id: "k7cuCUbCDgo", title: "Alerta familiar: WhatsApp, SMS, GPS y llamada", short: false },
  { id: "xSOKFh1oZnI", title: "Alarma Senior Safe", short: false },
  { id: "ypEr2P9wEpA", title: "Mi mamá vive sola. ¿Y si se cae?", short: true },
  { id: "NInSAR7kpDo", title: "Cuidar a quienes más queremos ahora tiene un beneficio de oro", short: true },
  { id: "X_PHrC5GQOI", title: "Convenio Tarjeta Vecino de Las Condes y Alarma Senior Safe", short: true },
  { id: "YCNNzUkciyY", title: "Tu mamá vive sola. Esto le puede salvar la vida", short: true },
  { id: "Ot_AVEYvWdw", title: "Alarma Senior Safe", short: true },
];

export const Route = createFileRoute("/las-condes")({
  head: () =>
    buildPublicPageMeta({
      title: "Convenio Tarjeta Vecino Las Condes — Senior Safe",
      description:
        "Vecinos de Las Condes: 15% con Tarjeta Vecino o 20% con Tarjeta Vecino Adulto Mayor en el Plan Único de Senior Safe. App en el celular, botón de emergencia y aviso a hasta 3 familiares.",
      pathname: "/las-condes",
      ogTitle: "Convenio Tarjeta Vecino · Las Condes",
      ogDescription:
        "Plan Único desde $5.520 al mes con Tarjeta Vecino Adulto Mayor. Aplicación en el celular, no es un aparato ni una central de monitoreo.",
      ...(isInternational ? { robots: "noindex, nofollow" } : {}),
    }),
  component: LasCondesPage,
});

function LasCondesPage() {
  const offer = CONVENIO_LAS_CONDES;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section
          className="text-white"
          style={{ background: "linear-gradient(135deg, var(--brand-petrol-deep), var(--brand-petrol))" }}
        >
          <div className="max-w-6xl mx-auto px-6 py-14 md:py-20">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#ffd66b]">
              Convenio Tarjeta Vecino · Municipalidad de Las Condes
            </p>
            <h1 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight leading-[1.1] max-w-3xl">
              La alarma va en el celular del adulto mayor
            </h1>
            <p className="mt-5 text-lg md:text-xl text-white/90 max-w-2xl leading-relaxed">
              Botón de emergencia. Aviso a hasta 3 familiares por WhatsApp, SMS y llamada.
            </p>
            <p className="mt-4 text-sm md:text-base text-white/80 max-w-2xl">
              Es una aplicación. No es un aparato ni una central de monitoreo.
            </p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-12 md:py-16">
          <div className="grid md:grid-cols-2 gap-5">
            <OfferCard
              title={offer.adultoMayor.label}
              percent={offer.adultoMayor.percent}
              monthly={offer.adultoMayor.monthly}
              yearly={offer.adultoMayor.yearly}
              code={offer.adultoMayor.code}
              emphasized
            />
            <OfferCard
              title={offer.vecino.label}
              percent={offer.vecino.percent}
              monthly={offer.vecino.monthly}
              yearly={offer.vecino.yearly}
              code={offer.vecino.code}
            />
          </div>
          <p className="mt-6 text-sm text-muted-foreground leading-relaxed max-w-3xl">
            El precio de lista del Plan Único es {convenioPrecio(offer.listMonthly)} al mes
            o {convenioPrecio(offer.listYearly)} al año. El descuento se confirma al verificar que la Tarjeta Vecino esté activa.
          </p>
        </section>

        <section className="bg-[var(--brand-cream)] border-y border-border">
          <div className="max-w-6xl mx-auto px-6 py-12 md:py-16 grid md:grid-cols-3 gap-6">
            <Step n="1" title="Abre la aplicación" text="Está en el celular del adulto mayor." />
            <Step n="2" title="Presiona el botón" text="El botón de emergencia avisa de inmediato." />
            <Step n="3" title="La familia recibe el aviso" text="Hasta 3 familiares, por WhatsApp, SMS y llamada." />
          </div>
        </section>

        <VideosSection />
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}

function OfferCard({
  title,
  percent,
  monthly,
  yearly,
  code,
  emphasized = false,
}: {
  title: string;
  percent: number;
  monthly: number;
  yearly: number;
  code: string;
  emphasized?: boolean;
}) {
  return (
    <article
      className="rounded-3xl border p-6 md:p-7 shadow-sm"
      style={emphasized ? { borderColor: "var(--brand-petrol)", background: "color-mix(in oklab, var(--brand-petrol) 6%, white)" } : undefined}
    >
      <div className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--brand-petrol-deep)" }}>
        {percent}% de descuento
      </div>
      <h2 className="mt-2 text-2xl font-bold">{title}</h2>
      <p className="mt-4 text-4xl font-bold tracking-tight">
        {convenioPrecio(monthly)}
        <span className="text-lg font-semibold text-muted-foreground">/mes</span>
      </p>
      <p className="mt-1 text-muted-foreground">o {convenioPrecio(yearly)} al año</p>
      <p className="mt-1 text-sm text-muted-foreground line-through">
        Antes {convenioPrecio(CONVENIO_LAS_CONDES.listMonthly)} / {convenioPrecio(CONVENIO_LAS_CONDES.listYearly)}
      </p>
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <Link
          to="/checkout"
          search={{ mode: "contratar", plan: PLAN_KEY, periodo: "mensual", codigo: code }}
          className="inline-flex justify-center px-5 py-3 rounded-full text-white font-semibold"
          style={{ background: "#16a34a" }}
        >
          Mensual
        </Link>
        <Link
          to="/checkout"
          search={{ mode: "contratar", plan: PLAN_KEY, periodo: "anual", codigo: code }}
          className="inline-flex justify-center px-5 py-3 rounded-full font-semibold border"
          style={{ borderColor: "var(--brand-petrol)", color: "var(--brand-petrol-deep)" }}
        >
          Anual
        </Link>
      </div>
      <p className="mt-4 text-xs text-muted-foreground break-all">
        alarmaseniorsafe.cl{convenioCheckoutPath(code, "mensual")}
      </p>
    </article>
  );
}

function VideosSection() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const wide = VIDEOS.filter((video) => !video.short);
  const shorts = VIDEOS.filter((video) => video.short);

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 md:py-16" aria-labelledby="videos-senior-safe">
      <h2 id="videos-senior-safe" className="text-2xl md:text-3xl font-bold tracking-tight">
        Videos de Senior Safe
      </h2>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Cómo funciona la alarma en el celular y el convenio Tarjeta Vecino de Las Condes.
      </p>
      <div className="mt-8 grid md:grid-cols-2 gap-6">
        {wide.map((video) => (
          <VideoCard key={video.id} video={video} playing={playingId === video.id} onPlay={() => setPlayingId(video.id)} />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {shorts.map((video) => (
          <VideoCard key={video.id} video={video} playing={playingId === video.id} onPlay={() => setPlayingId(video.id)} />
        ))}
      </div>
    </section>
  );
}

function VideoCard({
  video,
  playing,
  onPlay,
}: {
  video: { id: string; title: string; short: boolean };
  playing: boolean;
  onPlay: () => void;
}) {
  return (
    <figure className="min-w-0">
      <div
        className={`relative overflow-hidden rounded-3xl bg-slate-950 shadow-sm border border-border ${video.short ? "aspect-[9/16]" : "aspect-video"}`}
      >
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1&autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={onPlay}
            className="group absolute inset-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-label={`Reproducir: ${video.title}`}
          >
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="absolute inset-0 bg-slate-950/30 group-hover:bg-slate-950/20 transition-colors" />
            <span className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-950 shadow-lg">
              <Play className="h-6 w-6 fill-current translate-x-0.5" aria-hidden />
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-sm font-semibold leading-snug">{video.title}</figcaption>
    </figure>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div>
      <div
        className="w-9 h-9 rounded-full text-white font-bold flex items-center justify-center"
        style={{ background: "var(--brand-petrol-deep)" }}
      >
        {n}
      </div>
      <h3 className="mt-3 font-bold text-lg">{title}</h3>
      <p className="mt-1 text-muted-foreground">{text}</p>
    </div>
  );
}
