import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  CalendarBlank,
  Buildings,
  Info,
  CircleNotch,
  Image as ImageIcon,
  X,
  CaretLeft,
  CaretRight,
  ArrowsOutSimple,
  WhatsappLogo,
} from "@phosphor-icons/react";
import api from "../config/api";

const ProjectDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const baseUrl = api.url("/alsalam/api/projects/get_single.php");
    const separator = baseUrl.includes("?") ? "&" : "?";
    const fetchUrl = `${baseUrl}${separator}slug=${slug}`;

    fetch(fetchUrl)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setProject(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  const handlePrev = () => {
    if (!project?.gallery_images) return;
    setSelectedImageIndex((prev) =>
      prev === 0 ? project.gallery_images.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    if (!project?.gallery_images) return;
    setSelectedImageIndex((prev) => (prev + 1) % project.gallery_images.length);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedImageIndex === null || !project?.gallery_images) return;
      if (e.key === "Escape") setSelectedImageIndex(null);
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImageIndex, project]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </div>
    );

  if (!project)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] gap-4">
        <h2 className="font-bold text-2xl text-secondary">Project Not Found</h2>
        <button
          onClick={() => navigate(-1)}
          className="bg-primary text-white px-6 py-2 rounded-lg font-bold text-sm"
        >
          Go Back
        </button>
      </div>
    );

  const waLink = `https://wa.me/96596641643?text=${encodeURIComponent(`Hello, I'm interested in referencing the project ${isArabic ? project.client_name_ar : project.client_name_en}.`)}`;

  return (
    <div className="w-full bg-[#FAFAFA] font-sans min-h-screen pt-28 lg:pt-32 pb-20 px-4 sm:px-6 lg:px-8 text-start">
      <div className="max-w-[75rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        {/* LEFT COLUMN: Media (Images) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative aspect-[4/3] w-full bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <img
              src={project.image_path}
              alt={isArabic ? project.client_name_ar : project.client_name_en}
              className="w-full h-full object-cover"
            />
          </div>

          {project.gallery_images && project.gallery_images.length > 0 && (
            <div className="grid grid-cols-4 gap-3">
              {project.gallery_images.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className="relative aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100 cursor-pointer group"
                >
                  <img
                    src={img}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    alt="thumbnail"
                  />
                  <div className="absolute inset-0 bg-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <ArrowsOutSimple
                      size={16}
                      weight="bold"
                      className="text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Content */}
        <div
          className="lg:col-span-7 flex flex-col"
          dir={isArabic ? "rtl" : "ltr"}
        >
          <button
            onClick={() => navigate(-1)}
            className="w-max mb-6 inline-flex items-center gap-2 text-gray-500 hover:text-primary font-bold text-[10px] uppercase tracking-widest transition-colors cursor-pointer outline-none bg-transparent border-none"
            dir={isArabic ? "rtl" : "ltr"}
          >
            <ArrowLeft
              size={14}
              weight="bold"
              className={isArabic ? "rotate-180" : ""}
            />
            {t("projects_detail.back_to", "Back to Portfolio")}
          </button>

          <h1 className="text-3xl sm:text-4xl font-black text-secondary tracking-tight mb-4">
            {isArabic ? project.client_name_ar : project.client_name_en}
          </h1>

          <p className="text-base sm:text-lg font-medium text-gray-500 leading-relaxed mb-8">
            {isArabic ? project.project_details_ar : project.project_details_en}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-lg flex items-center justify-center shrink-0">
                <CalendarBlank
                  size={20}
                  weight="duotone"
                  className="text-primary"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-secondary leading-none mb-1">
                  {t("projects_detail.duration", "Timeline")}
                </p>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {isArabic ? project.duration_ar : project.duration_en}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-lg flex items-center justify-center shrink-0">
                <Buildings
                  size={20}
                  weight="duotone"
                  className="text-primary"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-secondary leading-none mb-1">
                  {t("projects_detail.client", "Client Name")}
                </p>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest line-clamp-1">
                  {isArabic ? project.client_name_ar : project.client_name_en}
                </p>
              </div>
            </div>
          </div>

          <div className="prose prose-sm max-w-none text-gray-500 font-medium leading-relaxed mb-10">
            {isArabic ? (
              project.long_description_ar ? (
                <div
                  dangerouslySetInnerHTML={{
                    __html: project.long_description_ar,
                  }}
                />
              ) : null
            ) : project.long_description_en ? (
              <div
                dangerouslySetInnerHTML={{
                  __html: project.long_description_en,
                }}
              />
            ) : null}
          </div>

          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-wider hover:brightness-110 hover:-translate-y-1 shadow-md transition-all outline-none w-full sm:w-max mt-auto"
          >
            <WhatsappLogo
              size={20}
              weight="fill"
              className="group-hover:scale-110 transition-transform"
            />
            Discuss Project Setup
          </a>
        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      {selectedImageIndex !== null && project?.gallery_images && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-secondary/95 backdrop-blur-md transition-opacity">
          <button
            onClick={() => setSelectedImageIndex(null)}
            className="absolute top-6 end-6 z-[210] w-10 h-10 bg-white/10 hover:bg-primary border border-white/20 rounded-full flex items-center justify-center text-white transition-all cursor-pointer outline-none border-none"
          >
            <X size={20} weight="bold" />
          </button>
          <button
            onClick={handlePrev}
            className="absolute start-4 sm:start-8 z-[210] w-12 h-12 bg-white/10 hover:bg-white hover:text-secondary border border-white/20 rounded-full flex items-center justify-center text-white transition-all cursor-pointer hidden sm:flex outline-none border-none"
          >
            <CaretLeft size={24} weight="bold" />
          </button>
          <div className="relative max-w-[90vw] max-h-[85vh] flex items-center justify-center px-4 sm:px-0">
            <img
              src={project.gallery_images[selectedImageIndex]}
              alt="Enlarged view"
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl animate-[fadeIn_0.3s_ease-out]"
            />
          </div>
          <button
            onClick={handleNext}
            className="absolute end-4 sm:end-8 z-[210] w-12 h-12 bg-white/10 hover:bg-white hover:text-secondary border border-white/20 rounded-full flex items-center justify-center text-white transition-all cursor-pointer hidden sm:flex outline-none border-none"
          >
            <CaretRight size={24} weight="bold" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
