import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  CircleNotch,
  Plus,
  Trash,
  PencilSimple,
  X,
  UploadSimple,
  User,
} from "@phosphor-icons/react";
import api from "../../config/api";

const TestimonialsModule = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ isOpen: false, action: "", item: null });
  const [status, setStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });
  const [uploadMode, setUploadMode] = useState("link");
  const fileInputRef = useRef(null);

  const fetchData = () => {
    fetch(api.url("/alsalam/api/testimonials/get.php"))
      .then((res) => res.json())
      .then((d) => {
        if (!d.error) setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => fetchData(), []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    setStatus({ loading: true, error: "", success: "" });
    try {
      const res = await fetch(api.url(api.endpoints.upload), {
        method: "POST",
        body: formData,
      });
      const up = await res.json();
      if (up.status === "success") {
        setModal({ ...modal, item: { ...modal.item, image_path: up.url } });
        setStatus({ loading: false, error: "", success: "Image uploaded!" });
      } else setStatus({ loading: false, error: up.error, success: "" });
    } catch {
      setStatus({ loading: false, error: "Upload failed.", success: "" });
    }
  };

  const handleAction = async (payload) => {
    setStatus({ loading: true, error: "", success: "" });
    try {
      const res = await fetch(api.url("/alsalam/api/testimonials/crud.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "success") {
        setStatus({ loading: false, error: "", success: "Changes saved!" });
        fetchData();
        setTimeout(() => {
          setModal({ isOpen: false });
          setStatus({ loading: false, error: "", success: "" });
        }, 800);
      } else setStatus({ loading: false, error: result.error, success: "" });
    } catch {
      setStatus({ loading: false, error: "Network Error", success: "" });
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[16rem]">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </div>
    );

  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-gray-200 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight mb-2">
            {t("admin.testimonials.title", "Client Testimonials")}
          </h2>
          <p className="text-gray-500 font-medium text-sm">
            {t(
              "admin.testimonials.desc",
              "Manage client reviews, ratings, and avatars.",
            )}
          </p>
        </div>
        <button
          onClick={() => {
            setUploadMode("link");
            setModal({
              isOpen: true,
              action: "add",
              item: {
                name_en: "",
                name_ar: "",
                role_en: "",
                role_ar: "",
                text_en: "",
                text_ar: "",
                rating: 5,
                image_path: "",
              },
            });
          }}
          className="px-6 py-3 rounded-xl bg-secondary text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary transition-colors cursor-pointer border-none outline-none"
        >
          <Plus size={18} weight="bold" />{" "}
          {t("admin.testimonials.add_review", "Add Review")}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((r) => (
          <div
            key={r.id}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center gap-4 mb-4 border-b border-gray-50 pb-4">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                {r.image_path ? (
                  <img
                    src={r.image_path}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={24} className="text-gray-400 m-auto mt-2" />
                )}
              </div>
              <div className="flex-1 min-w-0" dir={isArabic ? "rtl" : "ltr"}>
                <h4 className="font-black text-secondary text-base truncate">
                  {isArabic ? r.name_ar : r.name_en}
                </h4>
                <p className="text-xs text-gray-500 font-bold truncate">
                  {isArabic ? r.role_ar : r.role_en}
                </p>
                <div className="flex text-primary mt-1 text-[10px]" dir="ltr">
                  {"★".repeat(r.rating)}
                  {"☆".repeat(5 - r.rating)}
                </div>
              </div>
            </div>
            <p
              className="text-sm text-gray-600 font-medium italic line-clamp-3 mb-4 flex-1"
              dir={isArabic ? "rtl" : "ltr"}
            >
              "{isArabic ? r.text_ar : r.text_en}"
            </p>
            <div className="flex gap-2 w-full mt-auto">
              <button
                onClick={() => {
                  setUploadMode("link");
                  setModal({ isOpen: true, action: "edit", item: r });
                }}
                className="flex-1 py-2 bg-gray-50 rounded-lg text-gray-600 font-bold text-xs hover:bg-secondary hover:text-white transition-colors cursor-pointer border-none flex items-center justify-center gap-1 outline-none"
              >
                <PencilSimple size={14} /> Edit
              </button>
              <button
                onClick={() => {
                  if (window.confirm("Delete this review?"))
                    handleAction({ action: "delete", id: r.id });
                }}
                className="py-2 px-3 bg-red-50 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-colors cursor-pointer border-none outline-none"
              >
                <Trash size={14} weight="bold" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal.isOpen && (
        <div className="fixed inset-0 bg-secondary/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-fade-in max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 bg-gray-50 border-b border-gray-100 shrink-0">
              <h3 className="text-xl font-black capitalize text-secondary">
                {modal.action} Testimonial
              </h3>
              <button
                onClick={() => setModal({ isOpen: false })}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-400 hover:text-primary transition-colors cursor-pointer outline-none border-none"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAction({ action: modal.action, ...modal.item });
              }}
              className="p-6 flex flex-col gap-5 overflow-y-auto"
            >
              {status.error && (
                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-xs font-bold shrink-0">
                  {status.error}
                </div>
              )}
              {status.success && (
                <div className="bg-green-50 text-green-600 px-4 py-3 rounded-xl text-xs font-bold shrink-0">
                  {status.success}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                    Client Name (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={modal.item.name_en || ""}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        item: { ...modal.item, name_en: e.target.value },
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 text-end">
                    Client Name (AR) *
                  </label>
                  <input
                    type="text"
                    required
                    dir="rtl"
                    value={modal.item.name_ar || ""}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        item: { ...modal.item, name_ar: e.target.value },
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all font-arabic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                    Company & Role (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={modal.item.role_en || ""}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        item: { ...modal.item, role_en: e.target.value },
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
                    placeholder="CEO, Construct Corp"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 text-end">
                    Company & Role (AR) *
                  </label>
                  <input
                    type="text"
                    required
                    dir="rtl"
                    value={modal.item.role_ar || ""}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        item: { ...modal.item, role_ar: e.target.value },
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all font-arabic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                    Review Text (EN) *
                  </label>
                  <textarea
                    required
                    rows="3"
                    dir="ltr"
                    value={modal.item.text_en || ""}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        item: { ...modal.item, text_en: e.target.value },
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none resize-none transition-all"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 text-end">
                    Review Text (AR) *
                  </label>
                  <textarea
                    required
                    rows="3"
                    dir="rtl"
                    value={modal.item.text_ar || ""}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        item: { ...modal.item, text_ar: e.target.value },
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none resize-none transition-all font-arabic"
                  ></textarea>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                    Rating (1-5) *
                  </label>
                  <select
                    required
                    value={modal.item.rating}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        item: {
                          ...modal.item,
                          rating: parseInt(e.target.value),
                        },
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
                  >
                    {[5, 4, 3, 2, 1].map((num) => (
                      <option key={num} value={num}>
                        {num} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">
                      Avatar Image
                    </label>
                    <div className="flex bg-gray-100 p-1 rounded-md border border-gray-200">
                      <button
                        type="button"
                        onClick={() => setUploadMode("link")}
                        className={`px-2 py-1 text-[9px] font-bold uppercase rounded cursor-pointer border-none outline-none ${uploadMode === "link" ? "bg-white text-primary shadow-sm" : "text-gray-400 bg-transparent"}`}
                      >
                        URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setUploadMode("upload")}
                        className={`px-2 py-1 text-[9px] font-bold uppercase rounded cursor-pointer border-none outline-none ${uploadMode === "upload" ? "bg-white text-primary shadow-sm" : "text-gray-400 bg-transparent"}`}
                      >
                        Upload
                      </button>
                    </div>
                  </div>

                  {uploadMode === "link" ? (
                    <input
                      type="url"
                      dir="ltr"
                      value={modal.item.image_path || ""}
                      onChange={(e) =>
                        setModal({
                          ...modal,
                          item: { ...modal.item, image_path: e.target.value },
                        })
                      }
                      placeholder="Leave empty for auto-avatar"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none transition-all"
                    />
                  ) : (
                    <div
                      className="border-2 border-dashed border-gray-200 rounded-xl p-3 text-center cursor-pointer hover:border-primary hover:bg-gray-50 transition-colors"
                      onClick={() => fileInputRef.current.click()}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleUpload}
                        className="hidden"
                        accept="image/*"
                      />
                      <UploadSimple
                        size={18}
                        className="mx-auto mb-1 text-gray-400"
                      />
                      <p className="text-[10px] font-bold text-gray-600">
                        Select file
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 shrink-0 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full py-4 mt-2 bg-secondary hover:bg-primary rounded-xl font-black text-sm uppercase tracking-widest text-white transition-colors flex items-center justify-center gap-2 cursor-pointer border-none outline-none"
                >
                  {status.loading ? (
                    <CircleNotch className="animate-spin" size={18} />
                  ) : (
                    "Save Testimonial"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestimonialsModule;
