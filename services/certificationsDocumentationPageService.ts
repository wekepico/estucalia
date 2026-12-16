// services/certificationsDocumentationPageService.ts

import axiosInstance from "./axiosConfig";
import { getImageUrl } from "@/lib/i18nHelpers";
import {
  CEMENTOS_COLA,
  KOLATHERM_ELITE_PLUS,
  MONOCAPA,
  declarationPath,
} from "@/lib/technicalDocuments";

export type Lang = "es" | "en" | "fr";

// ✅ CORREGIDO: Estructura real del backend
export interface CertificationsDocumentationApiResponse {
  success: boolean;
  data: {
    title: string | null;
    documents: Array<{
      key: string | null;
      title: string | null;
      file?: { url: string | null; path: string | null };
      downloadUrl?: string | null;
    }>;
    solutions: {
      title: string | null;
      description: string | null;
      items: Array<{
        slug: string;
        label: string | null;
      }>;
    };
    seo: {
      title: string | null;
      description: string | null;
    } | null;
  };
}

export interface CertificationsDocumentationData {
  title: string | null;
  documents: Array<{
    key: string;
    title: string | null;
    file: { url: string | null; path: string | null };
    downloadUrl: string | null;
  }>;
  solutions: {
    title: string | null;
    description: string | null;
    items: Array<{
      slug: string;
      label: string | null;
    }>;
  };
  seo: {
    title: string | null;
    description: string | null;
  } | null;
}

const officialTitles = {
  es: ["Declaración de conformidad · Morteros monocapa", "Declaración de conformidad · Cementos cola", "Declaración de prestaciones · KOLATHERM® ÉLITE PLUS"],
  fr: ["Déclaration de conformité · Enduits monocouches", "Déclaration de conformité · Mortiers-colles", "Déclaration des performances · KOLATHERM® ÉLITE PLUS"],
  en: ["Declaration of conformity · One-coat renders", "Declaration of conformity · Cementitious adhesives", "Declaration of performance · KOLATHERM® ÉLITE PLUS"],
};

function normalizeDocuments(
  raw: CertificationsDocumentationApiResponse["data"]["documents"] = [],
  lang: Lang,
): CertificationsDocumentationData["documents"] {
  const official = [MONOCAPA, CEMENTOS_COLA, KOLATHERM_ELITE_PLUS].map((path, index) => ({
    key: path.split("/").pop()!.replace(/\.pdf$/, ""),
    title: officialTitles[lang][index],
    file: { url: path, path },
    downloadUrl: path,
  }));
  const mapped = new Set<string>();
  const documents = raw.flatMap<CertificationsDocumentationData["documents"][number]>((doc, index) => {
    const path = declarationPath(doc?.key, doc?.file?.path, doc?.file?.url, doc?.downloadUrl);
    const replacement = official.find((item) => item.downloadUrl === path);
    if (replacement) {
      if (mapped.has(replacement.downloadUrl)) return [];
      mapped.add(replacement.downloadUrl);
      return [replacement];
    }
    return [{
      key: doc?.key ?? `doc-${index}`,
      title: doc?.title ?? null,
      file: {
        url: getImageUrl(doc?.file?.url ?? null),
        path: doc?.file?.path ?? null,
      },
      downloadUrl: doc?.downloadUrl ?? null,
    }];
  });
  return [...documents, ...official.filter((item) => !mapped.has(item.downloadUrl))];
}

// ✅ CORREGIDO: Normalizar con la estructura correcta
function normalize(
  raw: CertificationsDocumentationApiResponse["data"] | undefined,
  lang: Lang,
): CertificationsDocumentationData {
  if (!raw) {
    console.warn(
      "⚠️ normalize: raw data is undefined, returning empty structure",
    );
    return {
      title: null,
      documents: normalizeDocuments([], lang),
      solutions: {
        title: null,
        description: null,
        items: [],
      },
      seo: null,
    };
  }

  return {
    title: raw.title ?? null,
    documents: normalizeDocuments(raw.documents ?? [], lang),
    solutions: {
      title: raw.solutions?.title ?? null,
      description: raw.solutions?.description ?? null,
      items: (raw.solutions?.items ?? []).map((it) => ({
        slug: it.slug,
        label: it.label ?? null,
      })),
    },
    seo: raw.seo ?? null,
  };
}

export const getCertificationsDocumentationPage = async (
  lang: Lang = "es",
): Promise<CertificationsDocumentationData> => {
  console.log("🌐 [SERVICE] calling API with lang:", lang);

  try {
    const res = await axiosInstance.get<CertificationsDocumentationApiResponse>(
      "/v1/certificaciones-documentacion",
      { params: { lang } },
    );

    console.log("🌐 [SERVICE] API response:", res.data);

    // ✅ Extraer data directamente
    const responseData = res.data?.data;
    console.log("🌐 [SERVICE] extracted data:", responseData);

    const normalized = normalize(responseData, lang);
    console.log("🌐 [SERVICE] normalized data:", normalized);

    return normalized;
  } catch (error) {
    console.error("🌐 [SERVICE] API error:", error);
    return normalize(undefined, lang);
  }
};
