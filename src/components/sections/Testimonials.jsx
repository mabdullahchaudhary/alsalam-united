import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChatCircleDots, Quotes, Star } from "@phosphor-icons/react";
import api from "../../config/api";

const defaultFallbackReviews = [
  {
    id: 1,
    name_en: "Ahmed Raza",
    name_ar: "أحمد رضا",
    role_en: "Project Director",
    role_ar: "مدير المشروع",
    text_en:
      "Their logistics network is exceptional. We received our materials ahead of schedule with zero damages.",
    text_ar:
      "شبكتهم اللوجستية استثنائية. استلمنا موادنا قبل الموعد المحدد وبدون أي أضرار.",
    rating: 5,
  },
  {
    id: 2,
    name_en: "Tariq Mahmood",
    name_ar: "طارق محمود",
    role_en: "CEO, BuildCorp",
    role_ar: "الرئيس التنفيذي",
    text_en:
      "High-quality sandwich panels that meet international safety standards. Highly recommended.",
    text_ar:
      "ألواح ساندوتش عالية الجودة تلبي معايير السلامة الدولية. نوصي بهم بشدة.",
    rating: 5,
  },
  {
    id: 3,
    name_en: "Sarah Ali",
    name_ar: "سارة علي",
    role_en: "Procurement Head",
    role_ar: "رئيسة المشتريات",
    text_en:
      "Reliable partner for large-scale developments. The structural precision is unmatched.",
    text_ar: "شريك موثوق للمشاريع واسعة النطاق. دقة الهيكل لا تضاهى.",
    rating: 4,
  },
  {
    id: 4,
    name_en: "Mariam Khan",
    name_ar: "مريم خان",
    role_en: "Operations Manager",
    role_ar: "مديرة العمليات",
    text_en:
      "The team stayed responsive from planning to delivery. Every milestone was handled with care.",
    text_ar:
      "كان الفريق متجاوبًا من التخطيط إلى التسليم. تمت إدارة كل مرحلة بعناية.",
    rating: 5,
  },
  {
    id: 5,
    name_en: "Usman Sheikh",
    name_ar: "عثمان شيخ",
    role_en: "Site Engineer",
    role_ar: "مهندس موقع",
    text_en:
      "Clean execution, strong materials, and a delivery process that made site coordination easier.",
    text_ar:
      "تنفيذ نظيف، مواد قوية، وعملية تسليم سهّلت تنسيق الموقع بشكل كبير.",
    rating: 5,
  },
  {
    id: 6,
    name_en: "Noor Hassan",
    name_ar: "نور حسن",
    role_en: "Development Consultant",
    role_ar: "استشارية تطوير",
    text_en:
      "A dependable partner for mixed-use projects. The communication and follow-through were excellent.",
    text_ar:
      "شريك موثوق للمشاريع متعددة الاستخدامات. كان التواصل والمتابعة ممتازين.",
    rating: 4,
  },
  {
    id: 7,
    name_en: "Bilal Ahmed",
    name_ar: "بلال أحمد",
    role_en: "Commercial Lead",
    role_ar: "مسؤول تجاري",
    text_en:
      "They balanced speed and quality well, which is rare on projects with tight deadlines.",
    text_ar:
      "حققوا توازنًا جيدًا بين السرعة والجودة، وهذا نادر في المشاريع ذات الجداول الزمنية الضيقة.",
    rating: 5,
  },
  {
    id: 8,
    name_en: "Ayesha Farooq",
    name_ar: "عائشة فاروق",
    role_en: "Client Relations",
    role_ar: "علاقات العملاء",
    text_en:
      "Professional delivery, clear updates, and a result that matched the project brief closely.",
    text_ar:
      "تنفيذ احترافي، تحديثات واضحة، ونتيجة تطابقت مع متطلبات المشروع بشكل كبير.",
    rating: 4,
  },
];

const Testimonials = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [reviews, setReviews] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  const displayedReviews = (
    reviews.length > 0 ? reviews : defaultFallbackReviews
  ).slice(0, 8);

  // Seamless duplication loop for the infinite marquee
  const marqueeReviews = [...displayedReviews, ...displayedReviews];

  const averageRating =
    displayedReviews.reduce((sum, review) => sum + (review.rating || 5), 0) /
    displayedReviews.length;

  useEffect(() => {
    const controller = new AbortController();

    fetch(api.url("/alsalam/api/testimonials/get.php"), {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        const mixedList = list.length
          ? [...list, ...defaultFallbackReviews].slice(0, 8)
          : defaultFallbackReviews;
        setReviews(mixedList);
      })
      .catch(() => {
        setReviews(defaultFallbackReviews);
      });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.15 },
    );

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      controller.abort();
      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="relative overflow-hidden bg-accent py-20 md:py-28 font-sans"
    >
      <style>{`
        @keyframes testimonials-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        /* Automatically reverses direction for pristine RTL support */
        [dir="rtl"] .marquee-container {
          animation-direction: reverse;
        }
      `}</style>

      {/* Decorative Blur Elements */}
      <div className="pointer-events-none absolute -top-24 left-0 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-96 w-96 rounded-full bg-secondary/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header Section (Styled from reference image) */}
        <div
          className={`mx-auto max-w-3xl flex flex-col items-center text-center transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* Centered Pill Badge */}
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-primary/10 bg-white px-5 py-2 shadow-sm">
            <ChatCircleDots size={18} weight="fill" className="text-primary" />
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-secondary">
              {t("testimonials.kicker", "Our Work")}
            </span>
          </div>

          {/* Heading */}
          <h2 className="text-4xl font-extrabold tracking-tight text-secondary sm:text-5xl">
            {t("testimonials.title", "Our recently completed projects")}
          </h2>

          {/* Subtitle Description */}
          <p className="mt-5 text-base leading-relaxed text-text-main sm:text-lg max-w-2xl">
            {t(
              "testimonials.description",
              "Explore our history of large-scale execution. From remote site cabins to vast steel structures, we deliver on time, every time.",
            )}
          </p>
        </div>

        {/* Minimalist Trust Stats Row */}
        <div
          className={`mt-10 mb-16 flex flex-wrap items-center justify-center gap-8 transition-all duration-700 delay-150 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-secondary">
                {averageRating.toFixed(1)}
              </span>
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    weight={i < Math.round(averageRating) ? "fill" : "regular"}
                    className="text-yellow-500"
                  />
                ))}
              </div>
            </div>
            <span className="text-xs text-text-main font-semibold tracking-wider uppercase mt-1">
              {t("testimonials.stat1Label", "Average rating")}
            </span>
          </div>

          <div className="hidden sm:block h-10 w-px bg-primary/20"></div>

          <div className="flex flex-col items-center sm:items-start">
            <span className="text-3xl font-black text-secondary">
              {displayedReviews.length < 10
                ? `0${displayedReviews.length}`
                : displayedReviews.length}
            </span>
            <span className="text-xs text-text-main font-semibold tracking-wider uppercase mt-1">
              {t("testimonials.stat2Label", "Verified Reviews")}
            </span>
          </div>
        </div>

        {/* Dynamic Infinite Scroll Marquee */}
        <div
          className={`relative mt-8 transition-all duration-1000 delay-300 ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Fluid side fades to block rough clipping edges */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-accent to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-accent to-transparent" />

          {/* Marquee Wrapper with Pause On Hover capability */}
          <div className="group flex overflow-hidden">
            <div
              className="marquee-container flex w-max items-stretch gap-6 py-4 will-change-transform group-hover:[animation-play-state:paused]"
              style={{
                animation: `testimonials-marquee ${Math.max(displayedReviews.length * 6, 30)}s linear infinite`,
              }}
            >
              {marqueeReviews.map((review, idx) => (
                <article
                  key={`${review.id || idx}-${idx}`}
                  className="flex w-[20rem] shrink-0 flex-col justify-between rounded-2xl bg-white p-6 shadow-sm ring-1 ring-primary/5 transition-all duration-300 hover:shadow-md hover:-translate-y-1"
                >
                  <div>
                    {/* Card Header Top */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, starIndex) => (
                          <Star
                            key={starIndex}
                            size={15}
                            weight={
                              starIndex < (review.rating || 5)
                                ? "fill"
                                : "regular"
                            }
                            className="text-primary"
                          />
                        ))}
                      </div>
                      <Quotes
                        size={24}
                        weight="fill"
                        className="text-primary/10"
                      />
                    </div>

                    {/* Review Core Paragraph Text */}
                    <p className="text-sm md:text-base text-text-main leading-relaxed mb-6">
                      "{isArabic ? review.text_ar : review.text_en}"
                    </p>
                  </div>

                  {/* Card Bottom Author Segment */}
                  <div className="flex items-center gap-3 border-t border-primary/5 pt-4 mt-auto">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                      {review.image_path ? (
                        <img
                          src={review.image_path}
                          alt=""
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        (isArabic ? review.name_ar : review.name_en)
                          .charAt(0)
                          .toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-secondary truncate">
                        {isArabic ? review.name_ar : review.name_en}
                      </h3>
                      <p className="text-xs text-text-main/80 truncate">
                        {isArabic ? review.role_ar : review.role_en}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
