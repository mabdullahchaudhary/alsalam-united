import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  WhatsappLogo,
  EnvelopeSimple,
  PhoneCall,
  ChatCircleDots,
  X,
} from "@phosphor-icons/react";

const FloatingContact = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const contactLinks = [
    {
      name: t("floating.whatsapp", "WhatsApp"),
      icon: WhatsappLogo,
      href: "https://wa.me/96596641643",
      color: "bg-[#25D366]",
    },
    {
      name: t("floating.call", "Call Desk"),
      icon: PhoneCall,
      href: "tel:+96596641643",
      color: "bg-blue-600",
    },
    {
      name: t("floating.email", "Email Us"),
      icon: EnvelopeSimple,
      href: "mailto:info@alsalamunited.com",
      color: "bg-secondary",
    },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={menuRef}
      className="fixed bottom-8 end-8 z-[999] flex flex-col items-end gap-5 font-sans pointer-events-none"
    >
      {/* Menu Options */}
      <div className="flex flex-col items-end gap-4 mb-2">
        {contactLinks.map((link, index) => (
          <div
            key={index}
            className={`flex items-center gap-4 transition-all duration-500 ease-out ${
              isOpen
                ? "opacity-100 translate-y-0 scale-100"
                : "opacity-0 translate-y-6 scale-90 pointer-events-none"
            }`}
            style={{ transitionDelay: isOpen ? `${index * 80}ms` : "0ms" }}
            dir={isArabic ? "rtl" : "ltr"}
          >
            {/* Label */}
            <span className="bg-white/90 backdrop-blur-md text-secondary font-bold text-[10px] uppercase tracking-[0.2em] px-4 py-2 rounded-lg shadow-sm border border-black/5">
              {link.name}
            </span>

            {/* Button */}
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`pointer-events-auto w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-110 ${link.color}`}
            >
              <link.icon size={22} weight="fill" />
            </a>
          </div>
        ))}
      </div>

      {/* Main Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`pointer-events-auto w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-500 outline-none ${
          isOpen ? "bg-secondary rotate-180" : "bg-primary hover:scale-105"
        }`}
      >
        <div className="relative w-6 h-6 flex items-center justify-center">
          <ChatCircleDots
            size={28}
            weight="fill"
            className={`absolute transition-all duration-500 ${isOpen ? "opacity-0 scale-50" : "opacity-100 scale-100"}`}
          />
          <X
            size={28}
            weight="bold"
            className={`absolute transition-all duration-500 ${isOpen ? "opacity-100 scale-100" : "opacity-0 scale-50"}`}
          />
        </div>
      </button>
    </div>
  );
};

export default FloatingContact;
