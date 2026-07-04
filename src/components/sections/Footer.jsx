import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  MapPin,
  FacebookLogo,
  LinkedinLogo,
  TwitterLogo,
  InstagramLogo,
  WhatsappLogo,
  EnvelopeSimple,
  Phone,
} from "@phosphor-icons/react";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  // Hardcoded fallback social links to ensure no fetch errors break the design
  const [socialLinks] = useState([
    { id: 1, platform: "Facebook", url: "#" },
    { id: 2, platform: "Instagram", url: "#" },
    { id: 3, platform: "LinkedIn", url: "#" },
    { id: 4, platform: "Twitter", url: "#" },
  ]);

  const handleScrollNavigation = (targetId) => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element)
          element.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    } else {
      const element = document.getElementById(targetId);
      if (element)
        element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const waLink = `https://wa.me/96555002663?text=${encodeURIComponent(isArabic ? "مرحباً، أود الحصول على عرض سعر مخصص لمشروعي." : "Hello, I would like to get a custom quote for my project.")}`;

  return (
    <footer className="w-full bg-secondary text-accent font-sans pt-20 pb-8 relative overflow-hidden">
      {/* Decorative Gradient */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/10 to-transparent"></div>

      <div className="max-w-[85rem] mx-auto px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-8 mb-20">
          {/* Column 1: Branding */}
          <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex flex-col items-start gap-3"
            >
              <div className="rounded-2xl bg-accent p-2 shadow-sm">
                <img
                  src="/assets/logo.png"
                  alt="Al-Salam United logo"
                  className="h-14 w-auto object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-lg sm:text-xl tracking-tight text-accent">
                  {isArabic ? "شركة السلام المتحدة" : "Al-Salam United Co."}
                </span>
                <span className="text-[10px] font-bold text-accent/50 tracking-[0.2em] uppercase">
                  {isArabic ? "للمقاولات العامة" : "Construction"}
                </span>
              </div>
            </Link>
            <p className="text-accent/70 text-sm leading-relaxed max-w-xs">
              {t(
                "footer.company_desc",
                "Enterprise logistics, structural material wholesale, and end-to-end building construction with absolute precision.",
              )}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="min-w-0 flex flex-col gap-4 sm:gap-6">
            <h4 className="font-bold uppercase tracking-widest text-[10px] sm:text-xs text-accent/50">
              {t("footer.navigation", "Navigation")}
            </h4>
            <ul className="flex flex-col gap-3 sm:gap-4">
              {[
                { name: t("navbar.about_us", "About Us"), target: "about" },
                { name: t("navbar.services", "Services"), target: "services" },
                {
                  name: t("navbar.wholesale", "Wholesale"),
                  target: "products",
                },
              ].map((link, i) => (
                <li key={i}>
                  <button
                    onClick={() => handleScrollNavigation(link.target)}
                    className="text-accent/70 hover:text-primary transition-colors text-xs sm:text-sm font-medium outline-none"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div className="min-w-0 flex flex-col gap-4 sm:gap-6">
            <h4 className="font-bold uppercase tracking-widest text-[10px] sm:text-xs text-accent/50">
              {t("footer.connect", "Connect")}
            </h4>
            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="flex items-center gap-3 text-accent/70 text-xs sm:text-sm min-w-0">
                <Phone size={18} className="text-primary" />
                <span className="truncate" dir="ltr">
                  +965 55002663 / 66995446
                </span>
              </div>
              <div className="flex items-center gap-3 text-accent/70 text-xs sm:text-sm min-w-0">
                <EnvelopeSimple size={18} className="text-primary" />
                <span className="truncate">K1a1h1@hotmail.com</span>
              </div>
              <div className="flex items-start gap-3 text-accent/70 text-xs sm:text-sm">
                <MapPin size={18} className="text-primary mt-0.5 shrink-0" />
                <span className="leading-relaxed">
                  {t(
                    "footer.address",
                    "Fahaheel, Al Dabbous Street, Bldg 7, Office 6, Kuwait",
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Column 4: Social & CTA */}
          <div className="min-w-0 flex flex-col gap-4 sm:gap-6">
            <h4 className="font-bold uppercase tracking-widest text-[10px] sm:text-xs text-accent/50">
              {t("footer.follow_us", "Follow Us")}
            </h4>
            <div className="flex items-center gap-3 flex-wrap">
              {socialLinks.map((link) => {
                const IconComponent = {
                  Facebook: FacebookLogo,
                  Instagram: InstagramLogo,
                  Twitter: TwitterLogo,
                  LinkedIn: LinkedinLogo,
                }[link.platform];
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    className="w-10 h-10 rounded-full bg-accent/5 flex items-center justify-center hover:bg-primary transition-colors"
                  >
                    <IconComponent size={18} />
                  </a>
                );
              })}
            </div>
            <a
              href={waLink}
              className="inline-flex items-center justify-center gap-2 bg-primary text-secondary py-3 rounded-lg font-bold text-sm hover:bg-primary-hover transition-all"
            >
              <WhatsappLogo size={18} weight="fill" />
              {t("footer.contact_us", "Contact Us")}
            </a>
          </div>
        </div>

        {/* Bottom Bar (Cleaned) */}
        <div className="pt-8 border-t border-accent/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-accent/40 text-xs font-medium text-center sm:text-start">
            {isArabic
              ? `© ${currentYear} شركة السلام المتحدة. جميع الحقوق محفوظة.`
              : `© ${currentYear} Al-Salam United Co. All rights reserved.`}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
