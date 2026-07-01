import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Globe } from "@phosphor-icons/react";

const LanguageModal = () => {
  const { t, i18n } = useTranslation();

  const [isOpen, setIsOpen] = useState(() => {
    if (typeof window !== "undefined") {
      return !localStorage.getItem("languageSelected");
    }
    return false;
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.dir = i18n.language === "ar" ? "rtl" : "ltr";
      document.documentElement.lang = i18n.language || "en";
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, i18n.language]);

  const handleLanguageSelect = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("languageSelected", "true");
    setIsOpen(false);
    window.dispatchEvent(new Event("languageChanged"));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-999 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm p-4 font-sans selection:bg-primary selection:text-white">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-primary overflow-hidden flex flex-col items-center p-6 sm:p-8 transform transition-all">
        <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mb-6 shadow-sm border border-gray-100">
          <Globe size={32} weight="duotone" className="text-primary" />
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-secondary text-center tracking-tight mb-2">
          {t("select_language")}
        </h2>
        <p className="text-sm text-text-main opacity-70 font-medium text-center mb-8">
          Please select your preferred language to continue browsing our
          enterprise platform.
        </p>

        <div className="flex flex-col w-full gap-4">
          <button
            onClick={() => handleLanguageSelect("en")}
            className="w-full flex items-center justify-center py-4 px-6 rounded-xl border-2 border-gray-100 text-secondary font-bold text-base hover:border-primary hover:bg-accent transition-colors cursor-pointer outline-none"
            dir="ltr"
          >
            {t("english")}
          </button>

          <button
            onClick={() => handleLanguageSelect("ar")}
            className="w-full flex items-center justify-center py-4 px-6 rounded-xl border-2 border-gray-100 text-secondary font-bold text-lg hover:border-primary hover:bg-accent transition-colors cursor-pointer outline-none font-arabic"
            dir="rtl"
          >
            {t("arabic")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LanguageModal;
