import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  PencilSimple,
  CheckCircle,
  X,
  CircleNotch,
  UploadSimple,
  Image as ImageIcon,
  ChartBar,
} from "@phosphor-icons/react";
import * as PhosphorIcons from "@phosphor-icons/react";
import api from "../../config/api";

const HeroModule = () => {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [slides, setSlides] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [editType, setEditType] = useState("");
  const [saveStatus, setSaveStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });
  const [uploadMode, setUploadMode] = useState("link");
  const fileInputRef = useRef(null);

  const fetchData = (signal) => {
    fetch(api.url(api.endpoints.heroGet), { signal })
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setSlides(data.slides || []);
          setStats(data.stats || []);
        }
        setLoading(false);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setLoading(false);
      });
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, []);

  const handleEditClick = (item, type) => {
    setEditingItem({ ...item });
    setEditType(type);
    setSaveStatus({ loading: false, error: "", success: "" });
    if (type === "slide") {
      setUploadMode(item.image_path?.includes("uploads") ? "upload" : "link");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    setSaveStatus({ loading: true, error: "", success: "" });

    try {
      const res = await fetch(api.url(api.endpoints.upload), {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.status === "success") {
        setEditingItem({ ...editingItem, image_path: data.url });
        setSaveStatus({
          loading: false,
          error: "",
          success: "File uploaded instantly!",
        });
      } else {
        setSaveStatus({ loading: false, error: data.error, success: "" });
      }
    } catch {
      setSaveStatus({
        loading: false,
        error: "Network error during upload.",
        success: "",
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveStatus({ loading: true, error: "", success: "" });
    const payload = { ...editingItem, type: editType };

    try {
      const res = await fetch(api.url(api.endpoints.heroUpdate), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.status === "success") {
        setSaveStatus({
          loading: false,
          error: "",
          success: "Data saved securely!",
        });
        fetchData();
        setTimeout(() => setEditingItem(null), 800);
      } else {
        setSaveStatus({ loading: false, error: data.error, success: "" });
      }
    } catch {
      setSaveStatus({
        loading: false,
        error: "Network error during save.",
        success: "",
      });
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-64">
        <CircleNotch size={32} className="text-primary animate-spin" />
      </div>
    );

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="mb-10">
        <h2 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight mb-2">
          Hero Configuration
        </h2>
        <p className="text-gray-500 font-medium">
          Manage bilingual visual grids and performance stats.
        </p>
      </div>

      <h3 className="text-xl font-black text-secondary mb-5">
        Hero Grid Images
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {slides.map((slide) => (
          <div
            key={slide.id}
            className="bg-white rounded-3xl p-3 border border-gray-100 shadow-sm flex flex-col"
          >
            <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-gray-100 mb-3">
              <img
                src={slide.image_path}
                className="w-full h-full object-cover"
                alt=""
              />
              <div className="absolute inset-0 bg-linear-to-b from-transparent to-gray-900/80"></div>
              <div className="absolute bottom-3 inset-s-3 text-white">
                <p className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                  <ImageIcon size={12} /> {slide.icon_name}
                </p>
                <h3
                  className="font-black text-lg truncate"
                  dir={isArabic ? "rtl" : "ltr"}
                >
                  {isArabic ? slide.title_text_ar : slide.title_text_en}
                </h3>
              </div>
            </div>
            <button
              onClick={() => handleEditClick(slide, "slide")}
              className="w-full py-3 rounded-xl bg-gray-50 text-secondary font-bold text-sm hover:bg-secondary hover:text-white transition-colors border-none cursor-pointer outline-none"
            >
              <PencilSimple size={16} className="inline me-1" /> Configure
            </button>
          </div>
        ))}
      </div>

      <h3 className="text-xl font-black text-secondary mb-5">
        Performance Stats
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = PhosphorIcons[stat.icon_name] || ChartBar;
          return (
            <div
              key={stat.id}
              className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Icon size={24} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h4
                  className="font-black text-xl text-secondary flex items-center gap-1"
                  dir={isArabic ? "rtl" : "ltr"}
                >
                  <span>{stat.stat_value}</span>
                  <span>
                    {isArabic ? stat.stat_suffix_ar : stat.stat_suffix_en}
                  </span>
                </h4>
                <p
                  className="text-xs font-bold text-gray-500 uppercase tracking-widest truncate"
                  dir={isArabic ? "rtl" : "ltr"}
                >
                  {isArabic ? stat.stat_label_ar : stat.stat_label_en}
                </p>
                <button
                  onClick={() => handleEditClick(stat, "stat")}
                  className="mt-2 text-xs font-bold text-primary hover:text-secondary border-none bg-transparent cursor-pointer p-0 flex items-center outline-none"
                >
                  <PencilSimple size={12} className="me-1" /> Edit
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editingItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-fade-in max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 flex justify-between items-center bg-gray-50 border-b border-gray-100 shrink-0">
              <h3 className="text-xl font-black text-secondary capitalize">
                Edit {editType}
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-full hover:bg-gray-100 cursor-pointer outline-none border-none"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-6 flex flex-col gap-5 overflow-y-auto"
            >
              {editType === "slide" ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                        Title (English)
                      </label>
                      <input
                        type="text"
                        required
                        dir="ltr"
                        value={editingItem.title_text_en || ""}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            title_text_en: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-gray-900 uppercase tracking-widest text-end block">
                        Title (Arabic) العنوان
                      </label>
                      <input
                        type="text"
                        required
                        dir="rtl"
                        value={editingItem.title_text_ar || ""}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            title_text_ar: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary font-arabic"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                      Target Link / URL (Optional)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={editingItem.link_url || ""}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          link_url: e.target.value,
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary"
                      placeholder="e.g. /products or https://example.com"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                        Media Source
                      </label>
                      <div className="flex gap-2">
                        <span
                          onClick={() => setUploadMode("link")}
                          className={`text-[10px] font-bold uppercase cursor-pointer ${uploadMode === "link" ? "text-primary" : "text-gray-400"}`}
                        >
                          URL
                        </span>
                        <span
                          onClick={() => setUploadMode("upload")}
                          className={`text-[10px] font-bold uppercase cursor-pointer ${uploadMode === "upload" ? "text-primary" : "text-gray-400"}`}
                        >
                          File
                        </span>
                      </div>
                    </div>
                    {uploadMode === "link" ? (
                      <input
                        type="url"
                        required
                        dir="ltr"
                        value={editingItem.image_path}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            image_path: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-primary"
                      />
                    ) : (
                      <div
                        className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:border-primary"
                        onClick={() => fileInputRef.current.click()}
                      >
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleImageUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <UploadSimple
                          size={24}
                          className="mx-auto mb-1 text-gray-400"
                        />
                        <span className="text-xs font-bold text-gray-500">
                          Click to upload
                        </span>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                      Phosphor Icon Name
                    </label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={editingItem.icon_name}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          icon_name: e.target.value,
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                      Number Value
                    </label>
                    <input
                      type="number"
                      required
                      dir="ltr"
                      value={editingItem.stat_value}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          stat_value: e.target.value,
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                        Label (English)
                      </label>
                      <input
                        type="text"
                        required
                        dir="ltr"
                        value={editingItem.stat_label_en || ""}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            stat_label_en: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-gray-900 uppercase tracking-widest text-end block">
                        Label (Arabic)
                      </label>
                      <input
                        type="text"
                        required
                        dir="rtl"
                        value={editingItem.stat_label_ar || ""}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            stat_label_ar: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary font-arabic"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                        Suffix (English)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingItem.stat_suffix_en || ""}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            stat_suffix_en: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary"
                        placeholder="+, k+"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-gray-900 uppercase tracking-widest text-end block">
                        Suffix (Arabic)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={editingItem.stat_suffix_ar || ""}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            stat_suffix_ar: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary font-arabic"
                        placeholder="+, ألف+"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-black text-gray-900 uppercase tracking-widest">
                      Phosphor Icon Name
                    </label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={editingItem.icon_name}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          icon_name: e.target.value,
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold mt-1 outline-none focus:border-primary"
                    />
                  </div>
                </>
              )}

              <div className="pt-2 shrink-0">
                {saveStatus.error && (
                  <div className="mb-3 bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-bold">
                    {saveStatus.error}
                  </div>
                )}
                {saveStatus.success && (
                  <div className="mb-3 bg-green-50 text-green-600 px-4 py-2 rounded-lg text-xs font-bold">
                    {saveStatus.success}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={saveStatus.loading}
                  className="w-full py-4 rounded-xl font-black text-white bg-primary hover:brightness-110 shadow-primary transition-all border-none cursor-pointer flex items-center justify-center gap-2 outline-none"
                >
                  {saveStatus.loading ? (
                    <CircleNotch size={20} className="animate-spin" />
                  ) : (
                    <>
                      <CheckCircle size={18} weight="fill" /> Save Changes
                    </>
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

export default HeroModule;
