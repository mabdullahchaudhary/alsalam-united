import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  House,
  Warehouse,
  Tent,
  Wall,
  Package,
  Wrench,
  Info,
  Phone,
  ArrowRight,
  CaretDown,
  List,
  X,
  Globe,
  WhatsappLogo,
  Door,
  CarProfile,
} from "@phosphor-icons/react";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const isArabic = i18n.language === "ar";

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMobileSubmenu, setActiveMobileSubmenu] = useState(null);
  const [isSwitchingLang, setIsSwitchingLang] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    document.documentElement.lang = isArabic ? "ar" : "en";
  }, [isArabic]);

  // Smooth scroll and hide/show logic
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          setScrolled(currentScrollY > 20);

          if (currentScrollY > lastScrollY && currentScrollY > 100) {
            setIsVisible(false);
          } else if (currentScrollY < lastScrollY || currentScrollY <= 100) {
            setIsVisible(true);
          }

          lastScrollY = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: t("navbar.home", "Home"), path: "/", isScroll: false, Icon: House },
    {
      name: t("navbar.wholesale", "Wholesale"),
      path: "#products",
      isScroll: true,
      Icon: Package,
      submenu: [
        {
          name: t("navbar.portable_cabins", "Portable Cabins"),
          path: "#products",
          isScroll: true,
          Icon: Tent,
        },
        {
          name: t("navbar.doors_windows", "Doors & Windows"),
          path: "#products",
          isScroll: true,
          Icon: Door,
        },
        {
          name: t("navbar.sandwich_panels", "Sandwich Panels"),
          path: "#products",
          isScroll: true,
          Icon: Wall,
        },
      ],
    },
    {
      name: t("navbar.services", "Services"),
      path: "#services",
      isScroll: true,
      Icon: Wrench,
      submenu: [
        {
          name: t("navbar.warehouses", "Warehouses"),
          path: "#services",
          isScroll: true,
          Icon: Warehouse,
        },
        {
          name: t("navbar.car_shades", "Car Shades"),
          path: "#services",
          isScroll: true,
          Icon: CarProfile,
        },
      ],
    },
    {
      name: t("navbar.about_us", "About Us"),
      path: "#about",
      isScroll: true,
      Icon: Info,
    },
    {
      name: t("navbar.contact", "Contact"),
      path: "#contact",
      isScroll: true,
      Icon: Phone,
    },
  ];

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const handleNavClick = (link) => {
    setIsMobileMenuOpen(false);
    if (link.isScroll) {
      const targetId = link.path.replace("#", "");
      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => {
          const element = document.getElementById(targetId);
          element?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
      } else {
        const element = document.getElementById(targetId);
        element?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      navigate(link.path);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const toggleLanguage = () => {
    setIsSwitchingLang(true);
    const newLang = isArabic ? "en" : "ar";
    setIsMobileMenuOpen(false);
    i18n.changeLanguage(newLang);
    setTimeout(() => setIsSwitchingLang(false), 100);
  };

  const waLink = `https://wa.me/96596641643?text=${encodeURIComponent(
    isArabic
      ? "مرحباً، أود الحصول على عرض سعر من شركة السلام المتحدة."
      : "Hello, I would like to get a quote from Al-Salam United Co.",
  )}`;

  return (
    <>
      {isSwitchingLang && (
        <style>{`
          *, *::before, *::after {
            transition: none !important;
            animation: none !important;
          }
        `}</style>
      )}

      {/* Main Header Container */}
      <header
        className={`fixed top-0 z-50 w-full font-sans pointer-events-none flex flex-col items-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        {/* Top Banner (Images) */}
        <div
          className={`w-full pointer-events-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            scrolled
              ? "bg-white/90 backdrop-blur-md border-b border-black/5 shadow-sm"
              : "bg-white"
          }`}
        >
          <div
            className={`hidden lg:flex max-w-[85rem] mx-auto px-8 items-center justify-between w-full transition-all duration-500 ${
              scrolled
                ? "h-14 opacity-0 -translate-y-full absolute"
                : "h-24 opacity-100 translate-y-0 relative"
            }`}
          >
            <img
              src="/assets/left.png"
              className="h-14 w-auto object-contain opacity-90 mix-blend-multiply"
              alt="Partner Left"
            />

            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="shrink-0 outline-none group flex items-center justify-center"
            >
              <img
                src="/assets/logo.png"
                className="h-[5.5rem] w-auto object-contain transition-transform duration-500 group-hover:scale-[1.03] drop-shadow-sm mix-blend-multiply"
                alt="Al-Salam United"
              />
            </Link>

            <img
              src="/assets/right.png"
              className="h-14 w-auto object-contain opacity-90 mix-blend-multiply"
              alt="Partner Right"
            />
          </div>

          {/* Mobile Top Banner */}
          <div
            className={`flex lg:hidden w-full px-5 items-center justify-between gap-4 transition-all duration-500 ${
              scrolled
                ? "h-0 opacity-0 overflow-hidden"
                : "h-20 opacity-100 py-3"
            }`}
          >
            <img
              src="/assets/left.png"
              className="h-12 w-auto max-w-[40%] object-contain opacity-95 mix-blend-multiply"
              alt=""
            />
            <img
              src="/assets/right.png"
              className="h-12 w-auto max-w-[40%] object-contain opacity-95 mix-blend-multiply"
              alt=""
            />
          </div>
        </div>

        {/* Navigation Bar */}
        <div
          className={`w-full flex justify-center px-4 md:px-6 pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${scrolled ? "pt-3" : "pt-5"}`}
        >
          <nav className="pointer-events-auto w-full lg:w-max min-w-[75%] bg-white/80 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-black/5 rounded-full h-14 lg:h-[4.2rem] flex items-center justify-between px-4 lg:px-8 transition-all duration-500">
            {/* Mobile Nav Content */}
            <div className="flex lg:hidden items-center justify-between w-full">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 text-secondary bg-transparent outline-none cursor-pointer hover:text-primary transition-colors"
              >
                <List size={26} weight="bold" />
              </button>

              <Link
                to="/"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="flex items-center justify-center outline-none absolute left-1/2 transform -translate-x-1/2"
              >
                <img
                  src="/assets/logo.png"
                  className="h-10 sm:h-12 w-auto object-contain drop-shadow-sm mix-blend-multiply"
                  alt="Al-Salam United"
                />
              </Link>

              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 p-2 text-secondary font-bold text-[11px] uppercase tracking-widest hover:text-primary transition-colors bg-transparent outline-none cursor-pointer"
              >
                <Globe size={20} className="text-primary" />
                <span>{isArabic ? "EN" : "عربي"}</span>
              </button>
            </div>

            {/* Desktop Nav Content */}
            <div className="hidden lg:flex items-center justify-between w-full gap-10">
              {scrolled && (
                <Link
                  to="/"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  className="shrink-0 outline-none animate-fade-up"
                >
                  <img
                    src="/assets/logo.png"
                    className="h-10 w-auto object-contain drop-shadow-sm mix-blend-multiply"
                    alt="Al-Salam United"
                  />
                </Link>
              )}

              <div className="flex items-center gap-8">
                {navLinks.map((link) => (
                  <div key={link.name} className="group relative">
                    <button
                      onClick={() => !link.submenu && handleNavClick(link)}
                      className="flex items-center gap-1.5 text-secondary font-semibold text-[11px] tracking-[0.1em] uppercase py-6 hover:text-primary transition-colors bg-transparent border-none outline-none cursor-pointer"
                    >
                      <span>{link.name}</span>
                      {link.submenu && (
                        <CaretDown
                          size={14}
                          className="text-primary opacity-70 group-hover:rotate-180 transition-transform duration-300 ml-0.5"
                        />
                      )}
                    </button>

                    {link.submenu && (
                      <div className="absolute top-[90%] inset-s-1/2 -translate-x-1/2 rtl:translate-x-1/2 pt-2 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50">
                        <div className="bg-white/95 backdrop-blur-xl rounded-2xl border border-black/5 shadow-[0_10px_40px_rgb(0,0,0,0.08)] p-2.5 min-w-[260px]">
                          {link.submenu.map((item) => (
                            <button
                              key={item.name}
                              onClick={() => handleNavClick(item)}
                              className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-black/5 text-secondary hover:text-primary transition-colors text-start bg-transparent border-none outline-none cursor-pointer"
                            >
                              <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                                <item.Icon size={16} className="text-primary" />
                              </div>
                              <span className="text-[11px] font-bold uppercase tracking-widest">
                                {item.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-6">
                <button
                  onClick={toggleLanguage}
                  className="flex items-center gap-1.5 text-secondary font-bold text-[11px] tracking-widest uppercase hover:text-primary transition-colors bg-transparent border-none outline-none cursor-pointer"
                >
                  <Globe size={18} className="text-primary" />
                  <span>{isArabic ? "EN" : "عربي"}</span>
                </button>

                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary text-white px-7 py-3 rounded-full font-bold text-[11px] uppercase tracking-widest hover:bg-opacity-90 hover:shadow-md transition-all duration-300 flex items-center gap-2 border-none outline-none cursor-pointer group"
                >
                  <WhatsappLogo
                    size={18}
                    weight="fill"
                    className="group-hover:scale-110 transition-transform duration-300"
                  />
                  {t("navbar.contact_us", "Contact Us")}
                </a>
              </div>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Sidebar */}
      <div
        className={`fixed inset-0 z-[100] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isMobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        <div
          className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-500 ${isMobileMenuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setIsMobileMenuOpen(false)}
        />

        <div
          className={`absolute top-0 inset-s-0 w-[85vw] max-w-[340px] h-full bg-white shadow-2xl flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isMobileMenuOpen ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full"}`}
        >
          <div className="h-20 px-6 flex items-center justify-between border-b border-black/5 shrink-0 bg-gray-50/50">
            <img
              src="/assets/logo.png"
              alt="Al-Salam United"
              className="h-10 w-auto object-contain mix-blend-multiply"
            />
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-9 h-9 flex items-center justify-center bg-white border border-gray-100 shadow-sm rounded-full text-secondary hover:bg-primary hover:text-white transition-colors outline-none cursor-pointer shrink-0"
            >
              <X size={16} weight="bold" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-6 px-5 flex flex-col gap-2">
            {navLinks.map((link) => (
              <div key={link.name} className="w-full">
                <button
                  type="button"
                  onClick={(e) => {
                    if (link.submenu) {
                      e.preventDefault();
                      setActiveMobileSubmenu(
                        activeMobileSubmenu === link.name ? null : link.name,
                      );
                    } else {
                      handleNavClick(link);
                    }
                  }}
                  className="group flex items-center justify-between w-full p-3.5 rounded-xl hover:bg-gray-50 transition-colors bg-transparent outline-none cursor-pointer text-start"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 transition-colors group-hover:bg-white group-hover:shadow-sm">
                      <link.Icon
                        size={18}
                        className="text-secondary group-hover:text-primary transition-colors"
                      />
                    </div>
                    <span className="font-semibold text-[13px] tracking-wide text-secondary group-hover:text-primary transition-colors">
                      {link.name}
                    </span>
                  </div>
                  {link.submenu ? (
                    <CaretDown
                      size={16}
                      weight="bold"
                      className={`transition-transform duration-300 text-secondary ${activeMobileSubmenu === link.name ? "rotate-180" : ""}`}
                    />
                  ) : (
                    <ArrowRight
                      size={16}
                      weight="bold"
                      className="text-black/20 rtl:rotate-180 group-hover:text-primary transition-all group-hover:ltr:translate-x-1 group-hover:rtl:-translate-x-1"
                    />
                  )}
                </button>

                {link.submenu && activeMobileSubmenu === link.name && (
                  <div className="mt-1 mb-2 ml-4 mr-4 space-y-1 border-l-2 border-primary/10 pl-3 rtl:pl-0 rtl:border-l-0 rtl:border-r-2 rtl:pr-3 overflow-hidden animate-fade-up">
                    {link.submenu.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => handleNavClick(item)}
                        className="flex items-center gap-3 w-full rounded-lg px-3 py-3 text-start text-[11px] font-bold text-secondary uppercase tracking-widest bg-transparent hover:bg-gray-50 hover:text-primary transition-colors outline-none cursor-pointer"
                      >
                        <item.Icon
                          size={16}
                          className="text-primary opacity-80 shrink-0"
                        />
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="p-6 border-t border-black/5 bg-gray-50/50 shrink-0">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 bg-primary text-white py-4 rounded-xl font-bold text-[11px] uppercase tracking-widest hover:bg-opacity-90 transition-colors shadow-sm outline-none cursor-pointer group"
            >
              <WhatsappLogo
                size={18}
                weight="fill"
                className="group-hover:scale-110 transition-transform duration-300"
              />
              <span>{t("navbar.contact_us", "Contact Us")}</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
