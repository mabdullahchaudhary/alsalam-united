import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../config/api";
import * as PhosphorIcons from "@phosphor-icons/react";
import { Play, WhatsappLogo } from "@phosphor-icons/react";

const API_URL = api.url("/alsalam/api/hero/get.php");

const defaultFallbackSlides = [
  {
    image_path:
      "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=1920&auto=format&fit=crop",
    link_url: "#products",
    title_text_en: "Portable Cabin",
    title_text_ar: "كبائن محمولة",
    icon_name: "Tent",
  },
  {
    image_path:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1920&auto=format&fit=crop",
    link_url: "#products",
    title_text_en: "Doors & Windows",
    title_text_ar: "أبواب ونوافذ",
    icon_name: "Door",
  },
  {
    image_path:
      "https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?q=80&w=1920&auto=format&fit=crop",
    link_url: "#products",
    title_text_en: "Sandwich Panel",
    title_text_ar: "ألواح ساندوتش",
    icon_name: "Wall",
  },
  {
    image_path:
      "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?q=80&w=1920&auto=format&fit=crop",
    link_url: "#services",
    title_text_en: "Warehouses & Shades",
    title_text_ar: "مستودعات ومظلات",
    icon_name: "Warehouse",
  },
];

const defaultFallbackStats = [
  {
    id: 1,
    stat_value: 150,
    stat_suffix_en: "+",
    stat_suffix_ar: "+",
    stat_label_en: "Projects",
    stat_label_ar: "مشاريع",
    icon_name: "Buildings",
  },
  {
    id: 2,
    stat_value: 100,
    stat_suffix_en: "+",
    stat_suffix_ar: "+",
    stat_label_en: "Fleet Unit",
    stat_label_ar: "وحدة أسطول",
    icon_name: "Truck",
  },
  {
    id: 3,
    stat_value: 50,
    stat_suffix_en: "k+",
    stat_suffix_ar: "ألف+",
    stat_label_en: "Qty Supp.",
    stat_label_ar: "الكمية الموردة",
    icon_name: "ChartBar",
  },
  {
    id: 4,
    stat_value: 10,
    stat_suffix_en: "+",
    stat_suffix_ar: "+",
    stat_label_en: "Years Exp.",
    stat_label_ar: "سنوات خبرة",
    icon_name: "Trophy",
  },
];

const AnimatedNumber = ({ end, suffix = "", isArabic }) => {
  const [count, setCount] = useState(0);
  const nodeRef = useRef(null);

  useEffect(() => {
    const targetNumber = parseInt(end, 10);
    if (isNaN(targetNumber) || targetNumber <= 0) {
      setCount(0);
      return;
    }

    let animationFrame;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let startTimestamp = null;
          const duration = 2500;
          const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min(
              (timestamp - startTimestamp) / duration,
              1,
            );
            const ease = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(ease * targetNumber));
            if (progress < 1) {
              animationFrame = window.requestAnimationFrame(step);
            } else {
              setCount(targetNumber);
            }
          };
          animationFrame = window.requestAnimationFrame(step);
          if (nodeRef.current) observer.unobserve(nodeRef.current);
        }
      },
      { threshold: 0.1 },
    );

    if (nodeRef.current) observer.observe(nodeRef.current);
    return () => {
      if (observer) observer.disconnect();
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [end]);

  return (
    <span
      ref={nodeRef}
      className="flex items-center justify-center gap-0.5"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <span>{count}</span>
      <span>{suffix}</span>
    </span>
  );
};

const Hero = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [dynamicSlides, setDynamicSlides] = useState([]);
  const [dynamicStats, setDynamicStats] = useState([]);
  const [currentWord, setCurrentWord] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setDynamicSlides(defaultFallbackSlides);
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error && data.stats) {
          setDynamicStats(
            data.stats.length > 0 ? data.stats : defaultFallbackStats,
          );
        } else {
          setDynamicStats(defaultFallbackStats);
        }
      })
      .catch(() => setDynamicStats(defaultFallbackStats));
  }, []);

  const dynamicWords = [
    { text: t("hero.dynamic_words.logistics", "Logistics") },
    { text: t("hero.dynamic_words.warehouses", "Warehouses") },
    { text: t("hero.dynamic_words.panels", "Sandwich Panels") },
    { text: t("hero.dynamic_words.construction", "Construction") },
  ];

  const SLIDE_DURATION = 5000;

  useEffect(() => {
    const loadTimeout = setTimeout(() => setIsLoaded(true), 150);

    const wordInterval = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % dynamicWords.length);
    }, 2800);

    let slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % (dynamicSlides.length || 4));
      setProgress(0);
    }, SLIDE_DURATION);

    let progressTimer = setInterval(() => {
      setProgress((oldProgress) => {
        if (oldProgress >= 100) return 0;
        return oldProgress + 100 / (SLIDE_DURATION / 50);
      });
    }, 50);

    return () => {
      clearTimeout(loadTimeout);
      clearInterval(wordInterval);
      clearInterval(slideTimer);
      clearInterval(progressTimer);
    };
  }, [dynamicWords.length, dynamicSlides.length, currentSlide]);

  const handleManualSlide = (index) => {
    setCurrentSlide(index);
    setProgress(0);
  };

  const waLink = `https://wa.me/96596641643?text=${encodeURIComponent(
    isArabic
      ? "مرحباً، أود مناقشة مشروع جديد مع شركة السلام المتحدة."
      : "Hello, I'm interested in starting a new project with Alsalam United.",
  )}`;

  return (
    <section className="relative w-full min-h-[100dvh] bg-black overflow-hidden font-sans flex flex-col justify-between">
      {/* 1. FULLSCREEN BACKGROUND SLIDER */}
      <div className="absolute inset-0 w-full h-full z-0">
        {dynamicSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1500 ease-in-out ${currentSlide === index ? "opacity-100 z-10" : "opacity-0 z-0"}`}
          >
            <img
              src={slide.image_path}
              alt={isArabic ? slide.title_text_ar : slide.title_text_en}
              className={`w-full h-full object-cover transition-transform duration-[10000ms] ease-out ${currentSlide === index ? "scale-105" : "scale-100"}`}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90 pointer-events-none" />
          </div>
        ))}
      </div>

      {/* 2. CENTERED TEXT CONTENT */}
      {/* flex-1 ensures it pushes thumbnails down if space is limited, pb-8 added for spacing */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 text-center pt-[160px] lg:pt-[190px] pb-8">
        <div className="max-w-[55rem] mx-auto flex flex-col items-center gap-5 sm:gap-7">
          <div
            className={`flex items-center gap-2.5 bg-white/10 backdrop-blur-md pl-1.5 pr-5 py-1.5 rounded-full border border-white/20 shadow-xl transform transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
              <img
                src="/assets/logo.png"
                alt="Logo"
                className="w-[85%] h-[85%] object-contain"
              />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-white uppercase tracking-[0.15em]">
              {t("hero.company_name", "Alsalam United")}
            </span>
          </div>

          <h1
            className={`text-4xl sm:text-5xl lg:text-7xl font-black text-white leading-[1.15] sm:leading-[1.1] tracking-tight w-full transform transition-all duration-1000 delay-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
          >
            {t("hero.heading_line1", "Advanced Supply &")}
            <br />
            <span className="relative inline-grid overflow-hidden align-bottom text-primary min-h-[1.2em]">
              {dynamicWords.map((item, index) => (
                <span
                  key={index}
                  className={`col-start-1 row-start-1 whitespace-nowrap transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    currentWord === index
                      ? "translate-y-0 opacity-100 z-10"
                      : "translate-y-full opacity-0 z-0 pointer-events-none"
                  }`}
                >
                  {item.text}
                </span>
              ))}
            </span>
            <br />
            {t("hero.heading_line2", "Infrastructure")}
          </h1>

          <p
            className={`text-sm sm:text-lg text-white/70 font-medium leading-relaxed max-w-2xl transform transition-all duration-1000 delay-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
          >
            {t(
              "hero.description",
              "Leveraging 10+ years of engineering excellence. We provide premium wholesale materials including Sandwich Panels & Cement Boards, with a robust logistics network.",
            )}
          </p>

          <div
            className={`flex flex-wrap items-center justify-center gap-4 mt-2 transform transition-all duration-1000 delay-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
          >
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer group bg-primary text-white px-8 py-3.5 rounded-full font-bold text-[13px] uppercase tracking-wider shadow-[0_0_30px_rgba(21,145,163,0.4)] hover:shadow-[0_0_40px_rgba(21,145,163,0.7)] hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 outline-none"
            >
              <WhatsappLogo
                size={20}
                weight="fill"
                className="group-hover:scale-110 transition-transform"
              />
              <span>{t("hero.start_project", "Start Project")}</span>
            </a>

            <Link
              to="#blog"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("blog")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="cursor-pointer group bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-3.5 rounded-full font-bold text-[13px] uppercase tracking-wider hover:bg-white/20 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 outline-none"
            >
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-primary transition-colors">
                <Play
                  size={10}
                  weight="fill"
                  className="text-white rtl:rotate-180 transition-colors"
                />
              </div>
              <span>{t("hero.our_work", "Our Work")}</span>
            </Link>
          </div>
        </div>

        <div
          className={`mt-10 lg:mt-14 w-full max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-0 divide-x-0 sm:divide-x sm:rtl:divide-x-reverse divide-white/10 bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-5 shadow-2xl transform transition-all duration-1000 delay-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
        >
          {dynamicStats.map((stat) => {
            const IconComponent =
              PhosphorIcons[stat.icon_name] || PhosphorIcons.ChartBar;
            return (
              <div
                key={stat.id}
                className="flex flex-col items-center justify-center group"
              >
                <div className="flex items-center justify-center gap-2 sm:mb-1">
                  <IconComponent
                    size={24}
                    weight="duotone"
                    className="text-primary opacity-90 group-hover:scale-110 transition-transform duration-300 hidden sm:block"
                  />
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    <AnimatedNumber
                      end={stat.stat_value}
                      suffix={
                        isArabic ? stat.stat_suffix_ar : stat.stat_suffix_en
                      }
                      isArabic={isArabic}
                    />
                  </h3>
                </div>
                <p
                  className="text-[10px] sm:text-[11px] font-bold text-white/60 uppercase tracking-widest text-center"
                  dir={isArabic ? "rtl" : "ltr"}
                >
                  {isArabic ? stat.stat_label_ar : stat.stat_label_en}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. COMPACT THUMBNAILS (shrink-0 ensures it's never compressed/hidden) */}
      <div
        className={`relative z-20 w-full shrink-0 pb-8 sm:pb-10 pt-4 px-4 flex justify-center transform transition-all duration-1000 delay-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
      >
        <div className="flex flex-row items-center justify-center gap-2 sm:gap-3 w-full max-w-[45rem]">
          {dynamicSlides.map((slide, index) => {
            const IconComp =
              PhosphorIcons[slide.icon_name] || PhosphorIcons.Image;
            const isActive = currentSlide === index;

            return (
              <button
                key={index}
                onClick={() => handleManualSlide(index)}
                className={`relative group overflow-hidden rounded-xl sm:rounded-2xl cursor-pointer outline-none transition-all duration-500 text-start h-14 sm:h-20 w-full flex flex-col justify-end p-2 sm:p-3 border-2 ${isActive ? "border-primary scale-[1.05] shadow-[0_0_20px_rgba(21,145,163,0.4)] z-10" : "border-transparent hover:border-white/30"}`}
              >
                <img
                  src={slide.image_path}
                  alt=""
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${isActive ? "scale-110" : "group-hover:scale-110"}`}
                />
                <div
                  className={`absolute inset-0 transition-colors duration-500 ${isActive ? "bg-black/30" : "bg-black/70 group-hover:bg-black/50"}`}
                />

                {isActive && (
                  <div className="absolute top-0 left-0 h-[3px] bg-primary/30 w-full">
                    <div
                      className="h-full bg-primary transition-all duration-75 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                <div className="relative z-10 flex items-center gap-1.5 sm:gap-2">
                  <div
                    className={`hidden sm:flex w-6 h-6 rounded-full items-center justify-center shrink-0 transition-colors duration-500 ${isActive ? "bg-primary text-white" : "bg-white/20 text-white/80"}`}
                  >
                    <IconComp size={12} weight="fill" />
                  </div>
                  <span
                    className={`font-bold text-[8px] sm:text-[10px] leading-tight tracking-wide uppercase line-clamp-2 transition-colors duration-500 ${isActive ? "text-white" : "text-white/60 group-hover:text-white"}`}
                  >
                    {isArabic ? slide.title_text_ar : slide.title_text_en}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Hero;
