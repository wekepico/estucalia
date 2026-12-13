"use client";

import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useEmpresa } from "@/lib/data-hooks/useEmpresa";

export default function VideoHero() {
  const { t, language } = useLanguage();

  // Obtener título del API según idioma, o usar traducción estática como fallback
  const { data: empresa } = useEmpresa();

  const title = empresa?.hero.title || t("company.hero.title");
  const videoUrl =
    empresa?.hero.video_url ||
    "https://uploads.innet.es/videos-estucalia/exterior.mp4";
  const poster = "/img/branding/estucalia-empresa.jpg";

  return (
    <section className="estucalia-brand-hero estucalia-company-hero relative h-[700px] w-full overflow-hidden">
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video
          className="w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          poster={poster}
        >
          <source src={videoUrl} type="video/mp4" />
          {t("common.videoNotSupported")}
        </video>
      </div>

      <div className="estucalia-hero-shade pointer-events-none absolute inset-0" />

      {/* Content Overlay */}
      <div className="relative h-full flex items-center justify-center text-center">
        <div className="mx-auto px-4">
          <div dangerouslySetInnerHTML={{ __html: title }} />
        </div>
      </div>
    </section>
  );
}
