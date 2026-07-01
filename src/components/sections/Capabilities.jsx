import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Package,
  GearSix,
  CircleNotch,
} from "@phosphor-icons/react";
import * as PhosphorIcons from "@phosphor-icons/react";
import api from "../../config/api";

const Capabilities = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [data, setData] = useState({ products: [], services: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch(api.url(api.endpoints.capabilitiesGetAll), {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((fetchedData) => {
        if (
          fetchedData &&
          Array.isArray(fetchedData.products) &&
          Array.isArray(fetchedData.services)
        ) {
          setData(fetchedData);
        } else {
          setData({ products: [], services: [] });
        }
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleCardNavigation = (type, item) => {
    navigate(`/${type}/${item.slug ? item.slug : item.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading)
    return (
      <div className="w-full min-h-[40vh] flex items-center justify-center bg-[#FAFAFA]">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </div>
    );

  const safeProducts = Array.isArray(data?.products) ? data.products : [];
  const safeServices = Array.isArray(data?.services) ? data.services : [];

  return (
    <div className="w-full bg-[#FAFAFA] flex flex-col gap-16 pb-20 px-4 sm:px-6 lg:px-8 font-sans pt-0">
      {/* PRODUCTS SECTION */}
      <section
        id="products"
        className="max-w-[75rem] mx-auto w-full scroll-mt-24"
      >
        {/* Centered Heading & Rounded Badge */}
        <div className="flex flex-col items-center justify-center text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm mb-4 cursor-default">
            <Package size={14} weight="fill" className="text-primary" />
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-widest">
              {t("capabilities.wholesale", "Wholesale Inventory")}
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-secondary tracking-tight">
            {t("capabilities.premium_materials", "Premium Materials")}
          </h2>
        </div>

        {/* Grid: 2 columns on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {safeProducts.map((product) => {
            const Icon =
              PhosphorIcons[product.icon_name] || PhosphorIcons.Package;
            return (
              <div
                key={product.id}
                onClick={() => handleCardNavigation("products", product)}
                className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-gray-100 flex flex-col hover:shadow-xl hover:border-primary/30 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer text-start"
                dir={isArabic ? "rtl" : "ltr"}
              >
                <div className="relative aspect-square sm:aspect-[16/10] w-full overflow-hidden bg-gray-50">
                  <img
                    src={product.image_path}
                    loading="lazy"
                    alt={isArabic ? product.title_ar : product.title_en}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div
                    className={`absolute top-2 ${isArabic ? "start-2" : "end-2"} sm:top-3 sm:${isArabic ? "start-3" : "end-3"} w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm group-hover:bg-primary transition-colors duration-300`}
                  >
                    <Icon
                      size={14}
                      weight="duotone"
                      className="text-secondary group-hover:text-white transition-colors duration-300"
                    />
                  </div>
                </div>
                <div className="p-3 sm:p-5 flex-1 flex flex-col">
                  <h3 className="text-sm sm:text-lg font-bold text-secondary mb-1 sm:mb-2 group-hover:text-primary transition-colors line-clamp-1">
                    {isArabic ? product.title_ar : product.title_en}
                  </h3>
                  <p className="text-gray-500 font-medium text-[10px] sm:text-xs leading-relaxed line-clamp-2 mb-3 sm:mb-4">
                    {isArabic ? product.description_ar : product.description_en}
                  </p>
                  <div
                    className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between text-[10px] sm:text-xs font-bold text-gray-400 group-hover:text-primary transition-colors"
                    dir="ltr"
                  >
                    <span className="uppercase tracking-wider">
                      {t("capabilities.view_details", "Specs")}
                    </span>
                    <ArrowRight
                      size={12}
                      weight="bold"
                      className={`transition-transform duration-300 sm:w-[14px] sm:h-[14px] ${isArabic ? "group-hover:-translate-x-1 rotate-180" : "group-hover:translate-x-1"}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section
        id="services"
        className="max-w-[75rem] mx-auto w-full scroll-mt-24"
      >
        {/* Centered Heading & Rounded Badge */}
        <div className="flex flex-col items-center justify-center text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm mb-4 cursor-default">
            <GearSix size={14} weight="fill" className="text-primary" />
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-widest">
              {t("capabilities.execution", "Execution Excellence")}
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-secondary tracking-tight">
            {t("capabilities.services", "Engineering Services")}
          </h2>
        </div>

        {/* Grid: 2 columns on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {safeServices.map((service) => {
            const Icon =
              PhosphorIcons[service.icon_name] || PhosphorIcons.Wrench;
            return (
              <div
                key={service.id}
                onClick={() => handleCardNavigation("services", service)}
                className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-gray-100 flex flex-col hover:shadow-xl hover:border-primary/30 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer text-start"
                dir={isArabic ? "rtl" : "ltr"}
              >
                <div className="relative aspect-square sm:aspect-[16/10] w-full overflow-hidden bg-gray-50">
                  <img
                    src={service.image_path}
                    loading="lazy"
                    alt={isArabic ? service.title_ar : service.title_en}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div
                    className={`absolute top-2 ${isArabic ? "start-2" : "end-2"} sm:top-3 sm:${isArabic ? "start-3" : "end-3"} w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm group-hover:bg-primary transition-colors duration-300`}
                  >
                    <Icon
                      size={14}
                      weight="duotone"
                      className="text-secondary group-hover:text-white transition-colors duration-300"
                    />
                  </div>
                </div>
                <div className="p-3 sm:p-5 flex-1 flex flex-col">
                  <h3 className="text-sm sm:text-lg font-bold text-secondary mb-1 sm:mb-2 group-hover:text-primary transition-colors line-clamp-1">
                    {isArabic ? service.title_ar : service.title_en}
                  </h3>
                  <p className="text-gray-500 font-medium text-[10px] sm:text-xs leading-relaxed line-clamp-2 mb-3 sm:mb-4">
                    {isArabic ? service.description_ar : service.description_en}
                  </p>
                  <div
                    className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between text-[10px] sm:text-xs font-bold text-gray-400 group-hover:text-primary transition-colors"
                    dir="ltr"
                  >
                    <span className="uppercase tracking-wider">
                      {t("capabilities.explore", "Explore")}
                    </span>
                    <ArrowRight
                      size={12}
                      weight="bold"
                      className={`transition-transform duration-300 sm:w-[14px] sm:h-[14px] ${isArabic ? "group-hover:-translate-x-1 rotate-180" : "group-hover:translate-x-1"}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Capabilities;
