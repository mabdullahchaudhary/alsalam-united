import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  CheckCircle,
  ShieldCheck,
  Buildings,
  ChatTeardropDots,
  CircleNotch,
  X,
  CaretLeft,
  CaretRight,
  ArrowsOutSimple,
  WhatsappLogo,
} from "@phosphor-icons/react";
import api from "../config/api";

const CapabilityDetail = () => {
  const { type, slug } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    let baseUrl = "";
    if (api.endpoints && api.endpoints.capabilitiesGetAll) {
      baseUrl = api
        .url(api.endpoints.capabilitiesGetAll)
        .replace("get_all.php", "get_single.php");
    } else {
      baseUrl = api.url("capabilities/get_single.php");
    }

    const separator = baseUrl.includes("?") ? "&" : "?";
    const fetchUrl = `${baseUrl}${separator}type=${type}&slug=${slug}`;

    fetch(fetchUrl)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setItem(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [type, slug]);

  const handlePrev = () => {
    if (!item?.gallery_images) return;
    setSelectedImageIndex((prev) =>
      prev === 0 ? item.gallery_images.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    if (!item?.gallery_images) return;
    setSelectedImageIndex((prev) => (prev + 1) % item.gallery_images.length);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedImageIndex === null || !item?.gallery_images) return;
      if (e.key === "Escape") setSelectedImageIndex(null);
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImageIndex, item]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </div>
    );

  if (!item)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] gap-4">
        <h2 className="font-bold text-2xl text-secondary">
          {t("capabilities_detail.not_found", "Data Not Found")}
        </h2>
        <button
          onClick={() => navigate(-1)}
          className="bg-primary text-white px-6 py-2 rounded-lg font-bold text-sm"
        >
          {t("capabilities_detail.go_back", "Go Back")}
        </button>
      </div>
    );

  const listItems = isArabic ? item.list_ar : item.list_en;

  const waMessage = isArabic
    ? `${t("capabilities_detail.wa_hello", "يا هلا، بغيت أستفسر بخصوص")} ${item.title_ar} من شركة السلام المتحدة.`
    : `${t("capabilities_detail.wa_hello", "Hello, I'm interested in")} ${item.title_en} from AlSalam United.`;
  const waLink = `https://wa.me/96555002663?text=${encodeURIComponent(waMessage)}`;

  return (
    // TOP MARGIN ADDED HERE (pt-28 lg:pt-32) to prevent navbar overlap
    <div className="w-full bg-[#FAFAFA] font-sans selection:bg-primary selection:text-white min-h-screen pt-28 lg:pt-32 pb-20 px-4 sm:px-6 lg:px-8 text-start">
      <div className="max-w-[75rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        {/* LEFT COLUMN: Media (Images) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative aspect-[4/3] w-full bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <img
              src={item.image_path}
              alt={isArabic ? item.title_ar : item.title_en}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Small Gallery Grid */}
          {item.gallery_images && item.gallery_images.length > 0 && (
            <div className="grid grid-cols-4 gap-3">
              {item.gallery_images.map((img, idx) => (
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

        {/* RIGHT COLUMN: Details & Content */}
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
            {t("capabilities_detail.back_to", "Back to Inventory")}
          </button>

          <h1 className="text-3xl sm:text-4xl font-black text-secondary tracking-tight mb-4">
            {isArabic ? item.title_ar : item.title_en}
          </h1>

          <p className="text-base sm:text-lg font-medium text-gray-500 leading-relaxed mb-8">
            {isArabic ? item.description_ar : item.description_en}
          </p>

          {/* Specs / Parameters list */}
          {listItems && listItems.length > 0 && (
            <div className="mb-8">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <ShieldCheck size={16} weight="fill" className="text-primary" />
                {t("capabilities_detail.key_params", "Key Parameters")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {listItems.map((listItem, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-bold text-secondary shadow-sm"
                  >
                    <CheckCircle
                      size={14}
                      weight="fill"
                      className="text-primary"
                    />
                    {listItem}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Long HTML Description */}
          <div className="prose prose-sm max-w-none text-gray-500 font-medium leading-relaxed mb-10">
            {isArabic ? (
              item.long_description_ar ? (
                <div
                  dangerouslySetInnerHTML={{ __html: item.long_description_ar }}
                />
              ) : null
            ) : item.long_description_en ? (
              <div
                dangerouslySetInnerHTML={{ __html: item.long_description_en }}
              />
            ) : null}
          </div>

          {/* Infrastructure Minified Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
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
                  {t("capabilities_detail.onsite", "Logistics & Transit")}
                </p>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {t("capabilities_detail.delivery", "Nationwide Delivery")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-lg flex items-center justify-center shrink-0">
                <ChatTeardropDots
                  size={20}
                  weight="duotone"
                  className="text-primary"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-secondary leading-none mb-1">
                  {t("capabilities_detail.commercial", "Commercial Desk")}
                </p>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {t(
                    "capabilities_detail.expert_support",
                    "Expert Engineering",
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* CTA Action */}
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-wider hover:brightness-110 hover:-translate-y-1 shadow-md transition-all outline-none w-full sm:w-max"
          >
            <WhatsappLogo
              size={20}
              weight="fill"
              className="group-hover:scale-110 transition-transform"
            />
            {t("capabilities_detail.start_project", "Request Quote")}
          </a>
        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      {selectedImageIndex !== null && item?.gallery_images && (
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
              src={item.gallery_images[selectedImageIndex]}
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

export default CapabilityDetail;
