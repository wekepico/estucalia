// Utilidades SEO compartidas.

import type { Metadata } from "next";

export const SITE_URL = "https://www.grupoestucalia.com";

export type SeoLang = "es" | "en" | "fr";

export const toSeoLang = (raw?: string | null): SeoLang =>
  raw === "en" || raw === "fr" ? raw : "es";

/**
 * Canonical y hreflang de una página: cada idioma declara como canonical su
 * propia URL pública con ?lang=. No se usa el canonical del backend.
 *
 * @param path ruta sin dominio, o función si el slug cambia según el idioma.
 */
export function buildAlternates(
  lang: SeoLang,
  path: string | ((l: SeoLang) => string),
) {
  const url = (l: SeoLang) =>
    `${SITE_URL}${typeof path === "function" ? path(l) : path}?lang=${l}`;

  return {
    canonical: url(lang),
    languages: {
      es: url("es"),
      en: url("en"),
      fr: url("fr"),
      "x-default": url("es"),
    },
  };
}

export const stripHtml = (value?: string | null): string =>
  String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Las redes necesitan un raster público, independiente del SVG de la cabecera.
export const SOCIAL_FALLBACK_IMAGE = {
  url: `${SITE_URL}/img/branding/estucalia-social.png`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Grupo Estucalia",
};

type SocialImage = string | URL | { url: string | URL };

function rasterImages<T extends SocialImage>(
  images: T | T[] | null | undefined,
): T[] {
  return (Array.isArray(images) ? images : images ? [images] : []).filter(
    (image) => {
      const source = typeof image === "string" || image instanceof URL
        ? image : image.url;
      const path = String(source ?? "").trim();
      if (!path) return false;
      try {
        const url = new URL(path, SITE_URL);
        return (url.protocol === "https:" || url.protocol === "http:") &&
          /\.(?:png|jpe?g)$/i.test(url.pathname);
      } catch {
        return false;
      }
    },
  );
}

/** Solo normaliza imágenes sociales; conserva el resto de los metadatos. */
export function withRasterSocialImages(metadata: Metadata): Metadata {
  const ogImages = rasterImages(metadata.openGraph?.images);
  const twitterImages = rasterImages(metadata.twitter?.images);
  const ogFirst = ogImages[0];
  const twitterFallback = typeof ogFirst === "string" || ogFirst instanceof URL
    ? ogFirst : ogFirst?.url ?? SOCIAL_FALLBACK_IMAGE.url;

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: ogImages.length ? ogImages : [SOCIAL_FALLBACK_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      ...metadata.twitter,
      images: twitterImages.length ? twitterImages : [twitterFallback],
    },
  };
}
