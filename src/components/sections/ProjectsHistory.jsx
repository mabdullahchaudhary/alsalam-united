import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Buildings, CircleNotch, ArrowRight } from "@phosphor-icons/react";
import api from "../../config/api";

const ProjectsHistory = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [projects, setProjects] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    fetch(api.url(api.endpoints.projectsCrud), { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setProjects(data);
        } else if (data && data.data && Array.isArray(data.data)) {
          setProjects(data.data);
        } else {
          setProjects([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setLoading(false);
      });

    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    const failsafe = setTimeout(() => setIsVisible(true), 1500);

    return () => {
      controller.abort();
      observer.disconnect();
      clearTimeout(failsafe);
    };
  }, []);

  if (loading) {
    return (
      <section className="w-full py-20 bg-[#FAFAFA] flex justify-center items-center min-h-[40vh]">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="blog"
      className="w-full bg-[#FAFAFA] font-sans pt-16 lg:pt-24 pb-20 lg:pb-32 px-4 sm:px-6 lg:px-8 border-t border-gray-100"
    >
      <div className="max-w-[75rem] mx-auto">
        <div
          className={`flex flex-col items-center justify-center text-center max-w-3xl mx-auto mb-12 sm:mb-16 transition-all duration-1000 ease-out ${isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm mb-4 cursor-default">
            <Buildings size={14} weight="fill" className="text-primary" />
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-widest">
              {t("projects.subtitle", "Our Work")}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-secondary tracking-tight leading-[1.1] mb-5">
            {t("projects.title1", "Execution History")}
          </h2>
          <p className="text-gray-500 font-medium text-sm sm:text-base leading-relaxed">
            {t(
              "projects.desc",
              "Explore our history of large-scale execution. From remote site cabins to vast steel structures, Alsalam United delivers on time.",
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((proj, index) => (
            <div
              key={proj.id}
              onClick={() => {
                navigate(`/project/${proj.slug ? proj.slug : proj.id}`);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 hover:-translate-y-1.5 transition-all duration-300 border border-gray-100 cursor-pointer flex flex-col text-start transform ease-out ${isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`}
              style={{ transitionDelay: `${index * 100}ms` }}
              dir={isArabic ? "rtl" : "ltr"}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-50">
                <img
                  src={proj.image_path}
                  loading="lazy"
                  alt={isArabic ? proj.client_name_ar : proj.client_name_en}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div
                  className={`absolute top-3 ${isArabic ? "start-3" : "end-3"} bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-md flex items-center gap-1.5 shadow-sm`}
                >
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-secondary">
                    {isArabic ? proj.duration_ar : proj.duration_en}
                  </span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col w-full">
                <h3 className="text-lg font-bold text-secondary mb-2 group-hover:text-primary transition-colors line-clamp-1 w-full">
                  {isArabic ? proj.client_name_ar : proj.client_name_en}
                </h3>
                <p className="text-gray-500 font-medium text-xs line-clamp-2 mb-4 leading-relaxed w-full">
                  {isArabic ? proj.project_details_ar : proj.project_details_en}
                </p>
                <div
                  className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50 text-xs font-bold text-gray-400 group-hover:text-primary transition-colors w-full"
                  dir="ltr"
                >
                  <span className="uppercase tracking-wider">
                    {t("projects.view", "View")} Case Study
                  </span>
                  <ArrowRight
                    size={14}
                    weight="bold"
                    className={`transition-transform duration-300 ${isArabic ? "group-hover:-translate-x-1 rotate-180" : "group-hover:translate-x-1"}`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsHistory;
