"use client";

import React from "react";
import Image from "next/image";

import { useCategories } from "@/lib/data-hooks/useCategories";

import MorteroCal from "../../../public/img/mortero-cal.svg";
import MorteroMonocapa from "../../../public/img/mortero-monocapa.svg";
import MorteroImpreso from "../../../public/img/mortero-impreso.svg";
import MorteroPolivalente from "../../../public/img/mortero-juntas.svg";
import MorteroProtector from "../../../public/img/mortero-protector-agua.svg";
import AccesoriosHerramientas from "../../../public/img/accerios-y-herramientas.svg";
import MorteroCola from "../../../public/img/mortero-cola.svg";
import MorteroPiedra from "../../../public/img/mortero-piedra.svg";
import MorteroUnion from "../../../public/img/mortero puente union.svg";

type ApiCategoryItem = {
  slug: string;
  label: string | null;
};

const splitText = (texto: string) => {
  const words = (texto ?? "").toLocaleUpperCase().split(" ");
  const middle = Math.ceil(words.length / 2);
  return (
    <>
      {words.slice(0, middle).join(" ")}
      <br />
      {words.slice(middle).join(" ")}
    </>
  );
};

// Mapa de iconos por POSICIÓN (layout idéntico 3x3)
const iconsByIndex = [
  MorteroMonocapa,
  MorteroCola,
  MorteroCal,
  MorteroPolivalente,
  MorteroImpreso,
  MorteroPiedra,
  MorteroProtector,
  MorteroUnion,
  AccesoriosHerramientas,
];

export default function SolutionsSection({
  titleHtml,
  introHtml,
  items,
}: {
  titleHtml: string | null;
  introHtml: string | null;
  items: ApiCategoryItem[];
}) {
  const list = (items ?? []).slice(0, 9);

  // Iconos por slug desde el backend (misma fuente que el menú: cat.image_url)
  const { data: categoriesData } = useCategories();
  const iconBySlug = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categoriesData?.data ?? []) {
      if (!cat.image_url) continue;
      // Registrar todas las variantes de slug para asegurar la coincidencia
      for (const s of [cat.slug, cat.slug_es, cat.slug_en, cat.slug_fr]) {
        if (s) map.set(s, cat.image_url);
      }
    }
    return map;
  }, [categoriesData]);

  return (
    <section className="flex flex-col items-center justify-center bg-[#F5ECEB] py-16 md:py-40">
      <div className="mx-auto max-w-full px-5 lg:px-0">
        <div className="text-center mb-16">
          <div
            className="text-3xl font-[600] mb-10"
            dangerouslySetInnerHTML={{ __html: titleHtml ?? "" }}
          />
          <div
            className="mt-4 text-base"
            dangerouslySetInnerHTML={{ __html: introHtml ?? "" }}
          />
        </div>

        <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-2 md:grid-cols-3 lg:gap-x-[4rem] lg:gap-y-8">
          {list.map((item, index) => {
            // Preferir el icono del backend por slug (igual que el menú);
            // si no hay coincidencia, usar el SVG local por posición.
            const IconSrc =
              iconBySlug.get(item.slug) ??
              iconsByIndex[index] ??
              MorteroMonocapa;

            return (
              <div
                key={item.slug}
                className="flex min-w-0 cursor-pointer items-center gap-3 md:gap-2"
                onClick={() =>
                  (window.location.href = "/categories/" + item.slug)
                }
              >
                <div className="flex-shrink-0">
                  <Image
                    src={IconSrc}
                    alt={item.label ?? "Categoría"}
                    width={180}
                    height={100}
                    className="h-12 w-auto max-w-[3.5rem] object-contain md:max-w-none"
                    style={{ width: "auto" }}
                  />
                </div>

                <div>
                  <h3 className="break-words text-lg font-[600] leading-[1.05]">
                    {splitText(item.label ?? "")}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
