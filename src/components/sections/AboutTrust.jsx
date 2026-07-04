import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import * as PhosphorIcons from "@phosphor-icons/react";
import { CircleNotch, SealCheck, Trophy } from "@phosphor-icons/react";
import api from "../../config/api";

const AboutTrust = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [data, setData] = useState({
    core: {
      image_path:
        "https://images.unsplash.com/photo-1541888086425-d81bb19240f5?q=80&w=800&auto=format&fit=crop",
      experience_years_en: "10+",
      experience_years_ar: "١٠+",
    },
    features: [],
  });

  const [isVisible, setIsVisible] = useState(true);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(api.url("/alsalam/api/about/get.php"), {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((d) => {
        if (!d.error && d.core) {
          const features = Array.isArray(d.features) ? d.features : [];
          const overriddenFeatures = features.map(feat => {
            if (feat.id === 1) {
              return { ...feat, title_en: "Work Efficiency", title_ar: "كفاءة في الإنجاز", description_en: "Construction and material supply", description_ar: "المقاولات وتوريد المواد بفعالية" };
            }
            if (feat.id === 2) {
              return { ...feat, title_en: "Client Centric", title_ar: "اهتمامنا العميل", description_en: "We guarantee client satisfaction", description_ar: "رضا العميل مضمون عندنا", icon_name: "Handshake" };
            }
            if (feat.id === 4) {
              return { ...feat, title_en: "Compliance First", title_ar: "الامتثال أولاً", description_en: "Strict adherence to ISO standards", description_ar: "الالتزام الصارم بمعايير الأيزو", icon_name: "ShieldCheck" };
            }
            return feat;
          });
          setData({
            core: d.core,
            features: overriddenFeatures,
          });
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });

    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 },
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      controller.abort();
      observer.disconnect();
    };
  }, []);

  if (loading)
    return (
      <section className="w-full py-20 flex justify-center bg-[#FAFAFA]">
        <CircleNotch size={32} className="text-primary animate-spin" />
      </section>
    );

  return (
    <section
      ref={sectionRef}
      className="w-full bg-[#FAFAFA] py-16 lg:py-24 font-sans overflow-hidden"
      id="about"
    >
      <div className="max-w-[75rem] mx-auto px-4 sm:px-6 lg:px-8">
        {/* CENTERED HEADER & BADGE */}
        <div
          className={`flex flex-col items-center justify-center text-center mb-12 sm:mb-16 transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm mb-4 cursor-default">
            <SealCheck size={14} weight="fill" className="text-primary" />
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-widest">
              {t("about.subtitle", "Enterprise Standards")}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-secondary tracking-tight mb-5">
            {t("about.title1", "Architecture Trust.")}{" "}
            <span className="text-primary hover:text-secondary transition-colors duration-500 inline-block">
              {t("about.title2", "Since 2016.")}
            </span>
          </h2>

          <p className="text-sm sm:text-base text-gray-500 font-medium leading-relaxed max-w-2xl mx-auto cursor-default">
            {t(
              "about.desc",
              "Construction experience since 2016 dedicated to efficient construction material supply and logistic support.",
            )}
          </p>
        </div>

        {/* TWO-COLUMN LAYOUT */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* LEFT: 2x2 Feature Grid */}
          <div
            className={`transition-all duration-1000 delay-150 ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"}`}
          >
            {data.features && data.features.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                {data.features.map((feat) => {
                  const IconComp =
                    PhosphorIcons[feat.icon_name] || PhosphorIcons.ShieldCheck;
                  return (
                    <div
                      key={feat.id}
                      className="group p-4 sm:p-6 rounded-2xl bg-white border border-gray-100 hover:border-primary/30 transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-1 cursor-pointer"
                    >
                      <IconComp
                        size={20}
                        className="text-primary mb-3 sm:mb-4 transform group-hover:scale-110 transition-transform duration-300 sm:w-7 sm:h-7"
                      />
                      <h4 className="font-bold text-secondary text-xs sm:text-sm mb-1.5 sm:mb-2 group-hover:text-primary transition-colors duration-300 line-clamp-1">
                        {isArabic ? feat.title_ar : feat.title_en}
                      </h4>
                      <p className="text-[10px] sm:text-xs text-gray-500 leading-relaxed line-clamp-3">
                        {isArabic ? feat.description_ar : feat.description_en}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: Auto-Fit Image Section with Size Limits */}
          <div
            className={`relative flex justify-center lg:justify-end transition-all duration-1000 delay-300 ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10"}`}
          >
            {/* Added max-w-[26rem] to keep it compact on desktop, and absolute inset-0 for perfect auto-fit */}
            <div className="group relative rounded-[2rem] overflow-hidden aspect-[4/5] w-full max-w-[20rem] sm:max-w-[24rem] lg:max-w-[26rem] mx-auto lg:mx-0 shadow-2xl cursor-pointer bg-gray-50 border border-gray-100">
              <img
                src={data.core.image_path}
                alt="About Us"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-500 group-hover:opacity-90" />

              {/* Stats Badge - Compact Layout */}
              <div className="absolute bottom-5 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-4 sm:p-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-between transition-all duration-500 group-hover:bg-white/20">
                <div className="flex-1 overflow-hidden pr-2">
                  <div className="text-3xl sm:text-4xl font-black text-white mb-0.5 sm:mb-1 transform transition-transform duration-500 group-hover:scale-105 origin-left truncate">
                    {isArabic
                      ? data.core.experience_years_ar
                      : data.core.experience_years_en}
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white/80 line-clamp-1">
                    {t("about.engineering", "Years of Engineering")}
                  </div>
                </div>
                {/* Trophy with shrink-0 so it doesn't squish */}
                <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-primary rounded-full flex items-center justify-center text-white transform transition-all duration-700 group-hover:rotate-[360deg] group-hover:scale-110 shadow-lg border-2 border-white/10">
                  <Trophy size={18} weight="fill" className="sm:w-5 sm:h-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutTrust;
