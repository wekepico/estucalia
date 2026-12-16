export const MONOCAPA = "/files/declaracion-conformidad-estucalia-morteros.pdf";
export const CEMENTOS_COLA = "/files/declaracion-conformidad-cementos-cola-estucalia-morteros.pdf";
export const KOLATHERM_ELITE_PLUS = "/files/declaracion-prestaciones-kolatherm-elite-plus.pdf";

const coveredMonocapa = new Set([
  "crisolex-r-raspado",
  "crisolex-p-piedra",
  "more-best-raspado-blanco",
  "plastite-m-mortero-impreso-multi-acabado",
  "euro-money-f-hidrofugo-capa-gruesa",
  "euro-money-f-hidrofugo-capa-fina",
]);
const coveredCementosCola = new Set([
  "kolatec-estandar-c1",
  "kolatec-piscinas-c1t",
  "kolatec-lanic-cemento-cola-c2te",
  "kolatec-flex-cemento-cola-c2te-s1",
]);

function fileName(url: string | null | undefined) {
  const name = url?.split(/[?#]/, 1)[0].split("/").pop() ?? "";
  try {
    return decodeURIComponent(name).toLowerCase();
  } catch {
    return name.toLowerCase();
  }
}

export function declarationPath(...urls: Array<string | null | undefined>) {
  for (const url of urls) {
    switch (fileName(url)) {
      case "declaracion.conformidad.morteros.monocapa_grupo.estucalia.pdf":
      case "declaracion-conformidad-estucalia-morteros.pdf":
      case "declaracion-conformidad-morteros-monocapa":
      case "declaracion-conformidad-estucalia-morteros":
        return MONOCAPA;
      case "declaracion-conformidad-cementos-cola-estucalia-morteros.pdf":
      case "declaracion-conformidad-cementos-cola":
        return CEMENTOS_COLA;
      case "declaracion-prestaciones-kolatherm-elite-plus.pdf":
      case "declaracion-prestaciones-kolatherm-elite-plus":
        return KOLATHERM_ELITE_PLUS;
    }
  }
  return null;
}

export function productDocumentPath(
  slug: string,
  ...urls: Array<string | null | undefined>
) {
  const declaration = declarationPath(...urls);
  if (declaration === MONOCAPA) return coveredMonocapa.has(slug) ? declaration : null;
  if (declaration === CEMENTOS_COLA) return coveredCementosCola.has(slug) ? declaration : null;
  if (declaration === KOLATHERM_ELITE_PLUS) return slug === "kolatherm-elite-plus" ? declaration : null;
  if (urls.some((url) => fileName(url) === "dit-plus-espanol.pdf")) return null;
  if (
    slug === "eurotint-tinte-natural" &&
    urls.some((url) => fileName(url) === "eurosol desmoldeante.pdf")
  ) {
    return "/files/EUROTINT%20tinte%20natural.pdf";
  }
  return urls.find(Boolean) || null;
}
