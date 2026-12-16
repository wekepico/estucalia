"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useMemo } from "react";
import { useLanguage } from "@/app/context/LanguageContext";
import { useApplications } from "@/lib/data-hooks/useApplications";
import { useCategories } from "@/lib/data-hooks/useCategories";
import { getLocalizedField, getLocalizedSlug } from "@/lib/i18nHelpers";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Menu, X, ChevronDown, ChevronUp } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import DropdownEmpresa from "./ui/DropdownEmpresa";
import DropdownIdioma from "./ui/DropdownIdioma";
import { Button } from "./ui/button";
import MorteroCal from "../../public/img/mortero-cal.svg";
import MorteroMonocapa from "../../public/img/mortero-monocapa.svg";
import MorteroImpreso from "../../public/img/mortero-impreso.svg";
import MorteroPolivalente from "../../public/img/mortero-juntas.svg";
import MorteroProtector from "../../public/img/mortero-protector-agua.svg";
import AccesoriosHerramientas from "../../public/img/accerios-y-herramientas.svg";
import MorteroCola from "../../public/img/mortero-cola.svg";
import MorteroPiedra from "../../public/img/mortero-piedra.svg";
import MorteroUnion from "../../public/img/mortero puente union.svg";
import { htmlToText } from "@/lib/utils";
import { useSpaces } from "@/lib/data-hooks/useSpaces";

const cleanMenuText = (value: unknown) =>
  htmlToText(String(value ?? ""))
    .replace(/\s+/g, " ")
    .trim();

export default function ClientNavigation() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const usesNewBrand = pathname === "/" || pathname === "/empresa";
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [openMobileSubmenus, setOpenMobileSubmenus] = useState<number[]>([]);
  const headerRef = useRef<HTMLElement>(null);
  const { data: spacesData } = useSpaces();

  // Obtener aplicaciones y categorías del backend
  const { data: applicationsData } = useApplications();
  const { data: categoriesData } = useCategories();

  const mobileLabels = {
    es: { open: "Abrir menú", close: "Cerrar menú" },
    en: { open: "Open menu", close: "Close menu" },
    fr: { open: "Ouvrir le menu", close: "Fermer le menu" },
  }[language];
  const mobileHref = (href: string) =>
    language === "es" ? href : `${href}?lang=${language}`;

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
    setOpenMobileSubmenus([]); // Reset submenus al abrir/cerrar sidebar
  };

  const toggleMobileSubmenu = (index: number) => {
    setOpenMobileSubmenus((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const isMobileSubmenuOpen = (index: number) => {
    return openMobileSubmenus.includes(index);
  };

  useEffect(() => {
    const handleScroll = () => {
      setHoveredMenu(null);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLElement>, href: string) => {
    e.preventDefault();
    setIsOpen(false);
    router.push(href);
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s]+/g, "-")
      .replace(/--+/g, "-");
  };

  // Generar items de aplicaciones desde el backend
  const submenuItemsAplications = useMemo(() => {
    if (!applicationsData?.data?.length) return [];

    return applicationsData.data.map((app) => ({
      slug: getLocalizedSlug(app, language) || app.slug,
      label: htmlToText(getLocalizedField(app, "name", language) || app.slug),
    }));
  }, [applicationsData, language]);

  // Generar items de productos desde el backend
  const submenuItemsProducts = useMemo(() => {
    if (!categoriesData?.data?.length) return [];

    return categoriesData.data
      .filter((cat) => cat.active)
      .sort((a, b) => a.order - b.order)
      .map((cat) => {
        const raw = getLocalizedField(cat, "name", language) || cat.slug;
        return {
          slug: getLocalizedSlug(cat as any, language) || cat.slug,
          label: cleanMenuText(raw) || cat.slug,
          icon: cat.image_url,
        };
      });
  }, [categoriesData, language]);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- language is needed to recalculate when language changes
  const submenuItemsSpaces = useMemo(() => {
    if (!spacesData?.data?.length) return [];

    return spacesData.data
      .filter((space) => space.is_active)
      .sort((a, b) => a.order - b.order)
      .map((space) => {
        const raw =
          language === "en"
            ? space.title_en
            : language === "fr"
              ? space.title_fr
              : space.title;

        const label =
          cleanMenuText(raw || space.title || space.slug) || space.slug;

        return {
          slug: getLocalizedSlug(space as any, language) || space.slug,
          label,
        };
      });
  }, [spacesData, language]);

  const productsIcon = [
    {
      id: "limeMortar",
      key: "cal",
      icon: (
        <Image
          src={MorteroCal}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto brightness-0 invert"
        />
      ),
    },
    {
      id: "tileAdhesive",
      key: "cola",
      icon: (
        <Image
          src={MorteroCola}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto text-white brightness-0 invert"
          style={{ width: "auto" }}
        />
      ),
    },
    {
      id: "singleLayerMortar",
      key: "monocapa",
      icon: (
        <Image
          src={MorteroMonocapa}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto font-[600] brightness-0 invert"
        />
      ),
    },
    {
      id: "stampedMortar",
      key: "impreso",
      icon: (
        <Image
          src={MorteroImpreso}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto brightness-0 invert"
        />
      ),
    },
    {
      id: "groutMortar",
      key: "juntas",
      icon: (
        <Image
          src={MorteroPolivalente}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto brightness-0 invert"
        />
      ),
    },
    {
      id: "accessoriesAndTools",
      key: "accesorios",
      icon: (
        <Image
          src={AccesoriosHerramientas}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto brightness-0 invert"
        />
      ),
    },
    {
      id: "stoneMortar",
      key: "piedra",
      icon: (
        <Image
          src={MorteroPiedra}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto brightness-0 invert"
        />
      ),
    },
    {
      id: "waterProtector",
      key: "protector",
      icon: (
        <Image
          src={MorteroProtector}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto brightness-0 invert"
        />
      ),
    },
    {
      id: "bondingBridge",
      key: "union",
      icon: (
        <Image
          src={MorteroUnion}
          alt=""
          width={180}
          height={100}
          className="h-32 md:h-12 w-auto brightness-0 invert"
        />
      ),
    },
  ];

  // eslint-disable-next-line react-hooks/exhaustive-deps -- language is needed to recalculate when language changes
  const menuLinks = useMemo(
    () => [
      {
        href: "/categories",
        label: "navigation.products.label",
        submenu: submenuItemsProducts.map((item) => ({
          label: item.label,
          href: item.slug,
          icon: item.icon,
        })),
      },
      {
        href: "/aplicaciones",
        label: "navigation.applications.label",
        submenu: submenuItemsAplications.map((item) => ({
          label: item.label,
          href: item.slug,
        })),
      },
      {
        href: "/espacios",
        label: "navigation.spaces.label",
        submenu: submenuItemsSpaces.map((item) => ({
          label: item.label,
          href: item.slug,
        })),
      },
      {
        href: "/acabados",
        label: "navigation.finishes",
        submenu: [],
      },
      {
        href: "/inspiracion",
        label: "navigation.inspiration",
        submenu: [],
      },
      {
        href: "/profesionales",
        label: "navigation.professionals",
        submenu: [
          {
            label: t("navigation.professionalsSubmenu.builders"),
            href: "constructores-arquitectos",
          },
          {
            label: t("navigation.professionalsSubmenu.applicators"),
            href: "aplicadores",
          },
          {
            label: t("navigation.professionalsSubmenu.services"),
            href: "servicios",
          },
          {
            label: t("navigation.professionalsSubmenu.certifications"),
            href: "certificaciones",
          },
        ],
      },
    ],
    [submenuItemsProducts, submenuItemsAplications, submenuItemsSpaces, t],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps -- language is needed to recalculate when language changes
  const companyLinks = useMemo(
    () => [
      { href: "/empresa", label: t("navigation.about") },
      { href: "/trabaja-con-nosotros", label: t("navigation.workWithUs") },
      { href: "/blog", label: t("navigation.blog") },
      { href: "/contacto", label: t("navigation.contact") },
    ],
    [t, language],
  );

  return (
    <>
      <header
        onClick={() => setHoveredMenu(null)}
        className={`w-full bg-black fixed z-50 ${usesNewBrand ? "estucalia-brand-header" : ""}`}
      >
        <div className="relative font-[600] max-w-[240rem] text-lg mx-auto">
          <div className="flex justify-between items-center border-gray-500 bg-[var(--estucalia-wine)] md:px-15 sm:px-10 px-5 lg:px-20 py-6">
            <DropdownEmpresa />

            <div className="absolute left-1/2 transform -translate-x-1/2">
              <Link href="/" className="block">
                <Image
                  src="/img/branding/estucalia-horizontal-negativo.svg"
                  alt={t("navigation.homeLink")}
                  width={353}
                  height={97}
                  className="h-[34px] w-auto max-w-[42vw] object-contain sm:h-10"
                />
              </Link>
            </div>

            {/* Desktop: idioma visible solo en lg+ */}
            <div className="hidden lg:flex items-center">
              <DropdownIdioma />
            </div>
            {/* Mobile: idioma a la derecha, junto al menú */}
            <div className="flex items-center justify-start gap-2 lg:hidden w-full">
              <Button
                onClick={toggleSidebar}
                aria-label={isOpen ? mobileLabels.close : mobileLabels.open}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
              >
                {isOpen ? <X /> : <Menu />}
              </Button>
            </div>
            <div className="hidden max-lg:block">
              <DropdownIdioma />
            </div>
          </div>
          <div aria-hidden="true" className="h-[1px]"></div>

          <nav
            ref={headerRef}
            className={`top-0 w-full left-0 right-0 z-10 bg-black  "flex justify-center relative"
            `}
          >
            <div
              className={`absolute z-[-1] ${
                hoveredMenu ? "opacity-100 visible" : "opacity-0 invisible"
              } transition-all duration-300 ease-in-out top-[2.85rem] w-[102vw] h-[435px] mt-2 backdrop-blur-[3.5px] backdrop-opacity-90`}
              style={{
                background: "rgba(0, 5, 0, 0.6)",
              }}
              onMouseLeave={() => setHoveredMenu(null)}
            ></div>
            <div
              className={`lg:flex items-center relative justify-center py-2 hidden`}
            >
              <NavigationMenu>
                <NavigationMenuList className="flex gap-8">
                  {menuLinks.map((link, index) => (
                    <div
                      className="relative w-full min-w-max"
                      key={index + "Navigation"}
                    >
                      <NavigationMenuItem
                        key={index + "nav-Link"}
                        onMouseEnter={
                          link.submenu.length === 0
                            ? undefined
                            : () => setHoveredMenu(link.label)
                        }
                      >
                        <div
                          key={index}
                          onMouseEnter={() => setHoveredLink(link.label)}
                          onMouseLeave={() => setHoveredLink(null)}
                          onClick={
                            link.submenu.length === 0
                              ? (e) => handleLinkClick(e, link.href)
                              : undefined
                          }
                        >
                          <div
                            className={`${
                              link.submenu.length === 0
                                ? "cursor-pointer"
                                : "cursor-default"
                            } text-white pb-2`}
                          >
                            {t(link.label)}
                            <div
                              className={`
                              bottom-0 left-0 h-[2px] bg-white 
                              origin-center transform transition-transform duration-300 
                              ${hoveredLink === link.label || pathname.includes(link.href) ? "scale-x-100" : "scale-x-0"}
                            `}
                            ></div>
                          </div>
                        </div>
                      </NavigationMenuItem>

                      {link.submenu.length > 0 && (
                        <div
                          className={`absolute left-0 ${
                            hoveredMenu === link.label
                              ? "opacity-100 visible"
                              : "opacity-0 invisible"
                          } transition-all w-max duration-300 ease-in-out top-full flex flex-col bg-transparent h-[4200px]`}
                          onMouseLeave={() => setHoveredMenu(null)}
                        >
                          <ul
                            className={`font-[500]  ${link.label === "navigation.products.label" ? "grid grid-cols-3 gap-x-24 gap-y-6 mt-16 " : " flex flex-col py-4 space-y-4"}  `}
                          >
                            {link.submenu.map((subItem, subIndex) => (
                              <li
                                key={subIndex}
                                className={
                                  link.label === "navigation.products.label"
                                    ? " text-base text-left flex items-center justify-left"
                                    : "hover:underline"
                                }
                              >
                                <Link
                                  href={`${link.href}/${subItem.href}`.replace(
                                    /\/$/,
                                    "",
                                  )}
                                  className={`text-white flex gap-2 ${link.label === "navigation.products.label" ? "justify-center items-center" : ""}`}
                                  onClick={(e: React.MouseEvent<HTMLElement>) =>
                                    handleLinkClick(
                                      e,
                                      `${link.href}/${subItem.href}`,
                                    )
                                  }
                                >
                                  {link.label === "navigation.products.label" &&
                                    "icon" in subItem &&
                                    typeof subItem.icon === "string" && (
                                      <Image
                                        src={subItem.icon}
                                        alt={subItem.label}
                                        width={48}
                                        height={48}
                                        className="brightness-0 invert"
                                      />
                                    )}

                                  <p
                                    className={`${subItem.label.toLocaleLowerCase() === "mortero piedra decorativa" || subItem.label.toLocaleLowerCase() === "decorative stone mortar" || subItem.label.toLocaleLowerCase() === "single-layer mortar" ? "w-32 text-left line-clamp-2" : " text-left"}
                                                 ${link.label === "navigation.products.label" && subItem.label.toLocaleLowerCase() !== "mortero piedra decorativa" && subItem.label.toLocaleLowerCase() !== "decorative stone mortar" && subItem.label.toLocaleLowerCase() !== "single-layer mortar" ? "max-w-[min-content]" : ""}`}
                                  >
                                    {link.label === "navigation.products.label"
                                      ? subItem.label.toUpperCase()
                                      : subItem.label}
                                  </p>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </nav>
        </div>

        {isOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={toggleSidebar}
          ></div>
        )}

        <div
          id="mobile-navigation"
          className={`fixed left-0 top-0 z-50 h-full max-h-[100dvh] w-64 max-w-full overflow-y-auto overscroll-contain bg-black transition-transform duration-300 ease-in-out lg:hidden ${
            isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between gap-3 p-4">
            <Link href={mobileHref("/")} onClick={() => setIsOpen(false)} className="block min-w-0">
              <Image
                src="/img/branding/estucalia-horizontal-negativo.svg"
                alt={t("navigation.homeLink")}
                width={353}
                height={97}
                className="h-8 w-auto max-w-full object-contain"
              />
            </Link>
            <Button
              variant="outline"
              className="text-white rounded-full"
              onClick={toggleSidebar}
              aria-label={mobileLabels.close}
            >
              <X />
            </Button>
          </div>
          <nav className="p-4">
            <NavigationMenu>
              <NavigationMenuList className="flex flex-col items-start gap-4">
                <div className="text-white  font-semibold">
                  {t("navigation.company")}
                </div>
                <div className="ml-3 mb-4">
                  <ul className="space-y-2 text-white">
                    {companyLinks.map((link, index) => (
                      <li key={index}>
                        <Link
                          href={mobileHref(link.href)}
                          onClick={() => setIsOpen(false)}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {menuLinks.map((link, index) => (
                  <NavigationMenuItem key={index} className="w-full">
                    <div className="flex items-center justify-between w-full">
                      {link.submenu.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => toggleMobileSubmenu(index)}
                          aria-expanded={isMobileSubmenuOpen(index)}
                          aria-controls={`mobile-submenu-${index}`}
                          className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left text-white"
                        >
                          {t(link.label)}
                          {isMobileSubmenuOpen(index) ? (
                            <ChevronUp size={20} aria-hidden="true" />
                          ) : (
                            <ChevronDown size={20} aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <Link
                          href={mobileHref(link.href)}
                          onClick={() => setIsOpen(false)}
                          className="flex min-h-[44px] items-center text-white"
                        >
                          {t(link.label)}
                        </Link>
                      )}
                    </div>
                    {link.submenu.length > 0 && (
                      <div
                        id={`mobile-submenu-${index}`}
                        className="ml-4"
                        hidden={!isMobileSubmenuOpen(index)}
                      >
                        <ul className="space-y-2 py-2">
                          {link.submenu.map((subItem, subIndex) => (
                            <li key={subIndex}>
                              <Link
                                href={mobileHref(
                                  `${link.href}/${subItem.href}`.replace(/\/$/, ""),
                                )}
                                onClick={() => setIsOpen(false)}
                                className="text-white text-sm block py-1 hover:underline transition-colors duration-200"
                              >
                                {subItem.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </nav>
        </div>
      </header>
    </>
  );
}
