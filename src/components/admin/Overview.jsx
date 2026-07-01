import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Package,
  SquaresFour,
  Envelope,
  CheckCircle,
} from "@phosphor-icons/react";
import api from "../../config/api";

const Overview = () => {
  const { t } = useTranslation();
  const [counts, setCounts] = useState({ products: 0, services: 0, videos: 0 });
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch(api.url(api.endpoints.dashboardCounts), { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setCounts(data);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err);
      });

    fetch(api.url(api.endpoints.contactGetMessages), {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          const unread = data.data.filter((m) => m.status !== "read").length;
          setUnreadCount(unread);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err);
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="animate-fade-in flex flex-col gap-4 sm:gap-6 text-start">
      {/* Analytics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {/* Card 1: Products */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 transition-colors hover:border-gray-300">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-50 rounded-lg flex items-center justify-center shrink-0 border border-gray-100">
            <Package size={22} weight="duotone" className="text-primary" />
          </div>
          <div>
            <div className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
              {t("admin.overview.total_products", "Total Inventory")}
            </div>
            <div className="text-xl sm:text-2xl font-black text-gray-800 leading-none">
              {counts.products}
            </div>
          </div>
        </div>

        {/* Card 2: Services */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 transition-colors hover:border-gray-300">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-50 rounded-lg flex items-center justify-center shrink-0 border border-gray-100">
            <SquaresFour size={22} weight="duotone" className="text-primary" />
          </div>
          <div>
            <div className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
              {t("admin.overview.active_services", "Active Services")}
            </div>
            <div className="text-xl sm:text-2xl font-black text-gray-800 leading-none">
              {counts.services}
            </div>
          </div>
        </div>

        {/* Card 3: New Inquiries */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 transition-colors hover:border-red-200">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-50 rounded-lg flex items-center justify-center shrink-0 border border-red-100">
            <Envelope size={22} weight="duotone" className="text-red-500" />
          </div>
          <div>
            <div className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
              {t("admin.overview.active_inquiries", "New Inquiries")}
            </div>
            <div className="text-xl sm:text-2xl font-black text-gray-800 leading-none">
              {unreadCount}
            </div>
          </div>
        </div>
      </div>

      {/* System Status Bar (Replaced old empty text section) */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle size={20} weight="fill" className="text-emerald-500" />
          <div>
            <div className="text-xs sm:text-sm font-bold text-gray-800 leading-tight">
              System Online
            </div>
            <div className="text-[10px] font-medium text-gray-500 mt-0.5">
              All enterprise modules are operational.
            </div>
          </div>
        </div>
        <div className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm w-max">
          Alsalam United OS
        </div>
      </div>
    </div>
  );
};

export default Overview;
