import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  CircleNotch,
  Plus,
  Trash,
  PencilSimple,
  X,
  Image as ImageIcon,
  UploadSimple,
} from "@phosphor-icons/react";
import api from "../../config/api";

const AboutModule = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [data, setData] = useState({ core: null, features: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("core");
  const [uploadMode, setUploadMode] = useState("link");

  const [modal, setModal] = useState({
    isOpen: false,
    type: "",
    action: "",
    item: null,
  });
  const [status, setStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });

  const coreInputRef = useRef(null);

  const fetchData = (signal) => {
    fetch(api.url("/alsalam/api/about/get.php"), { signal })
      .then((res) => res.json())
      .then((d) => {
        if (!d.error) {
          setData({
            core: d.core || null,
            features: Array.isArray(d.features) ? d.features : [],
          });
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

  const handleAction = async (payload) => {
    setStatus({ loading: true, error: "", success: "" });
    try {
      const res = await fetch(api.url("/alsalam/api/about/crud.php"), {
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
      } else {
        setStatus({ loading: false, error: result.error, success: "" });
      }
    } catch {
      setStatus({ loading: false, error: "Network Error", success: "" });
    }
  };

  // Image Upload Handler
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
      const upData = await res.json();

      if (upData.status === "success") {
        setModal((prev) => ({
          ...prev,
          item: { ...prev.item, image_path: upData.url },
        }));
        setStatus({
          loading: false,
          error: "",
          success: "Image Uploaded Successfully!",
        });
      } else {
        setStatus({ loading: false, error: upData.error, success: "" });
      }
    } catch {
      setStatus({
        loading: false,
        error: "Upload Failed. Ensure backend is running.",
        success: "",
      });
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[16rem]">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto animate-fade-in font-sans">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight mb-2">
          {t("admin.about.title", "About & Trust")}
        </h2>
        <p className="text-gray-500 font-medium text-sm">
          {t("admin.about.desc", "Manage core overview and key features.")}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-6">
        {["core", "features"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-bold text-sm uppercase tracking-widest transition-colors cursor-pointer border-none outline-none ${
              activeTab === tab
                ? "border-b-2 border-primary text-secondary"
                : "text-gray-400 hover:text-primary bg-transparent"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "core" && data.core && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-8 items-center">
          <div className="w-full sm:w-1/3 aspect-video bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shrink-0">
            <img
              src={data.core.image_path}
              className="w-full h-full object-cover"
              alt="Core"
            />
          </div>
          <div className="flex-1 w-full" dir={isArabic ? "rtl" : "ltr"}>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">
              Experience
            </h3>
            <p className="text-4xl font-black text-secondary mb-6">
              {isArabic
                ? data.core.experience_years_ar
                : data.core.experience_years_en}{" "}
              Years
            </p>
            <button
              onClick={() => {
                setUploadMode("link"); // Reset to link mode initially
                setModal({
                  isOpen: true,
                  type: "core",
                  action: "edit",
                  item: data.core,
                });
              }}
              className="px-6 py-3 bg-secondary text-white rounded-xl font-bold text-sm hover:bg-primary transition-colors cursor-pointer border-none outline-none flex items-center gap-2"
            >
              <PencilSimple size={18} /> Edit Core Details
            </button>
          </div>
        </div>
      )}

      {activeTab === "features" && (
        <>
          <div className="flex justify-end mb-4">
            <button
              onClick={() =>
                setModal({
                  isOpen: true,
                  type: "feature",
                  action: "add",
                  item: {
                    title_en: "",
                    title_ar: "",
                    description_en: "",
                    description_ar: "",
                    icon_name: "",
                  },
                })
              }
              className="px-5 py-2.5 bg-secondary text-white rounded-xl font-bold text-xs hover:bg-primary transition-colors flex items-center gap-2 cursor-pointer border-none outline-none"
            >
              <Plus size={16} weight="bold" /> Add Feature
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.features?.map((f) => (
              <div
                key={f.id}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                    <ImageIcon size={20} />
                  </div>
                  <h4
                    className="font-black text-secondary text-lg"
                    dir={isArabic ? "rtl" : "ltr"}
                  >
                    {isArabic ? f.title_ar : f.title_en}
                  </h4>
                </div>
                <p
                  className="text-gray-500 font-medium text-sm flex-1 mb-6"
                  dir={isArabic ? "rtl" : "ltr"}
                >
                  {isArabic ? f.description_ar : f.description_en}
                </p>
                <div className="flex gap-2 w-full mt-auto">
                  <button
                    onClick={() =>
                      setModal({
                        isOpen: true,
                        type: "feature",
                        action: "edit",
                        item: f,
                      })
                    }
                    className="flex-1 py-2 bg-gray-50 rounded-lg text-gray-600 font-bold text-xs hover:bg-secondary hover:text-white transition-colors cursor-pointer border-none outline-none flex items-center justify-center gap-1"
                  >
                    <PencilSimple size={14} /> Edit
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm("Delete?"))
                        handleAction({ action: "delete_feature", id: f.id });
                    }}
                    className="py-2 px-3 bg-red-50 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-colors cursor-pointer border-none outline-none"
                  >
                    <Trash size={14} weight="bold" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {modal.isOpen && (
        <div className="fixed inset-0 bg-secondary/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl animate-fade-in shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 bg-gray-50 border-b border-gray-100 shrink-0">
              <h3 className="text-xl font-black capitalize text-secondary">
                {modal.action.replace("_", " ")} {modal.type}
              </h3>
              <button
                onClick={() => setModal({ isOpen: false })}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-400 hover:text-primary transition-colors cursor-pointer border-none outline-none"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                let actionName = "";
                if (modal.type === "core") actionName = "edit_core";
                else if (modal.type === "feature")
                  actionName = `${modal.action}_feature`;
                handleAction({ action: actionName, ...modal.item });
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

              {modal.type === "core" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                        Years Exp (EN)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        required
                        value={modal.item.experience_years_en || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            item: {
                              ...modal.item,
                              experience_years_en: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 text-start">
                        Years Exp (AR)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        required
                        value={modal.item.experience_years_ar || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            item: {
                              ...modal.item,
                              experience_years_ar: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all font-arabic"
                      />
                    </div>
                  </div>

                  {/* UPLOAD TOGGLE SECTION */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">
                        Core Image *
                      </label>
                      <div className="flex bg-gray-100 rounded-md p-1">
                        <button
                          type="button"
                          onClick={() => setUploadMode("link")}
                          className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded cursor-pointer border-none outline-none ${
                            uploadMode === "link"
                              ? "bg-white shadow-sm text-secondary"
                              : "bg-transparent text-gray-400"
                          }`}
                        >
                          URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setUploadMode("upload")}
                          className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded cursor-pointer border-none outline-none ${
                            uploadMode === "upload"
                              ? "bg-white shadow-sm text-secondary"
                              : "bg-transparent text-gray-400"
                          }`}
                        >
                          File
                        </button>
                      </div>
                    </div>

                    {uploadMode === "link" ? (
                      <input
                        type="url"
                        dir="ltr"
                        required
                        value={modal.item.image_path || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            item: { ...modal.item, image_path: e.target.value },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none transition-all"
                      />
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="file"
                          ref={coreInputRef}
                          onChange={handleUpload}
                          className="hidden"
                          accept="image/*"
                        />
                        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs font-medium text-gray-500 truncate overflow-hidden flex items-center">
                          {modal.item.image_path
                            ? "Image Uploaded / Selected"
                            : "No file chosen"}
                        </div>
                        <button
                          type="button"
                          onClick={() => coreInputRef.current.click()}
                          className="bg-secondary text-white px-5 rounded-xl font-bold hover:bg-primary hover:text-secondary transition-colors cursor-pointer border-none outline-none shrink-0 flex items-center justify-center"
                        >
                          <UploadSimple size={20} />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}

              {modal.type === "feature" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                        Title (EN)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        required
                        value={modal.item.title_en || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            item: { ...modal.item, title_en: e.target.value },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 text-start">
                        Title (AR)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        required
                        value={modal.item.title_ar || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            item: { ...modal.item, title_ar: e.target.value },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all font-arabic"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                        Description (EN)
                      </label>
                      <textarea
                        required
                        rows="3"
                        dir="ltr"
                        value={modal.item.description_en || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            item: {
                              ...modal.item,
                              description_en: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none resize-none transition-all"
                      ></textarea>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 text-start">
                        Description (AR)
                      </label>
                      <textarea
                        required
                        rows="3"
                        dir="rtl"
                        value={modal.item.description_ar || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            item: {
                              ...modal.item,
                              description_ar: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none resize-none transition-all font-arabic"
                      ></textarea>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                      Icon Name (Phosphor)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      required
                      value={modal.item.icon_name || ""}
                      onChange={(e) =>
                        setModal({
                          ...modal,
                          item: { ...modal.item, icon_name: e.target.value },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary outline-none transition-all"
                    />
                  </div>
                </>
              )}

              <div className="pt-4 shrink-0 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full py-4 mt-2 bg-secondary hover:bg-primary rounded-xl font-black text-sm uppercase tracking-widest text-white hover:text-secondary transition-colors flex items-center justify-center gap-2 cursor-pointer border-none outline-none"
                >
                  {status.loading ? (
                    <CircleNotch className="animate-spin" size={18} />
                  ) : (
                    "Confirm Save"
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

export default AboutModule;
