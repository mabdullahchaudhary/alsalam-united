import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  PencilSimple,
  X,
  CircleNotch,
  Plus,
  Trash,
  UploadSimple,
  Image as ImageIcon,
} from "@phosphor-icons/react";
import api from "../../config/api";

const CapabilitiesModule = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [data, setData] = useState({ products: [], services: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("products");
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: "add",
    type: "products",
    item: null,
  });
  const [saveStatus, setSaveStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });
  const [uploadMode, setUploadMode] = useState("link");
  const fileInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const fetchData = () => {
    fetch(api.url(api.endpoints.capabilitiesGetAll))
      .then((res) => res.json())
      .then((d) => {
        setData({
          products: Array.isArray(d.products) ? d.products : [],
          services: Array.isArray(d.services) ? d.services : [],
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => fetchData(), []);

  const openModal = (mode, type, item = null) => {
    setUploadMode("link");
    setSaveStatus({ loading: false, error: "", success: "" });
    if (mode === "add") {
      setModalState({
        isOpen: true,
        mode,
        type,
        item: {
          title_en: "",
          title_ar: "",
          description_en: "",
          description_ar: "",
          long_description_en: "",
          long_description_ar: "",
          image_path: "",
          icon_name: "",
          listString_en: "",
          listString_ar: "",
          gallery_images: [],
        },
      });
    } else {
      setModalState({
        isOpen: true,
        mode,
        type,
        item: {
          ...item,
          listString_en: Array.isArray(item.list_en)
            ? item.list_en.join(", ")
            : "",
          listString_ar: Array.isArray(item.list_ar)
            ? item.list_ar.join(", ")
            : "",
          gallery_images: item.gallery_images || [],
        },
      });
    }
  };

  const handleUpload = async (e, uploadType) => {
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
      const upData = await res.json();
      if (upData.status === "success") {
        if (uploadType === "cover") {
          setModalState((prev) => ({
            ...prev,
            item: { ...prev.item, image_path: upData.url },
          }));
        } else if (uploadType === "gallery") {
          if (modalState.item.gallery_images.length >= 7) {
            alert("Maximum 7 images allowed in gallery!");
          } else {
            setModalState((prev) => ({
              ...prev,
              item: {
                ...prev.item,
                gallery_images: [...prev.item.gallery_images, upData.url],
              },
            }));
          }
        }
        setSaveStatus({
          loading: false,
          error: "",
          success: "File attached successfully.",
        });
      } else {
        setSaveStatus({ loading: false, error: upData.error, success: "" });
      }
    } catch {
      setSaveStatus({ loading: false, error: "Upload failed", success: "" });
    }
  };

  const removeGalleryImage = (index) => {
    const newGallery = modalState.item.gallery_images.filter(
      (_, i) => i !== index,
    );
    setModalState((prev) => ({
      ...prev,
      item: { ...prev.item, gallery_images: newGallery },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveStatus({ loading: true, error: "", success: "" });

    const listArrayEn =
      modalState.item.listString_en
        ?.split(",")
        .map((i) => i.trim())
        .filter((i) => i) || [];
    const listArrayAr =
      modalState.item.listString_ar
        ?.split(",")
        .map((i) => i.trim())
        .filter((i) => i) || [];

    const payload = {
      ...modalState.item,
      type: modalState.type,
      action: modalState.mode,
      list_en: listArrayEn,
      list_ar: listArrayAr,
      gallery_images: modalState.item.gallery_images || [],
    };

    try {
      const res = await fetch(api.url(api.endpoints.capabilitiesCrud), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "success") {
        setSaveStatus({
          loading: false,
          error: "",
          success: "Database updated.",
        });
        fetchData();
        setTimeout(() => setModalState({ isOpen: false }), 800);
      } else {
        setSaveStatus({ loading: false, error: result.error, success: "" });
      }
    } catch {
      setSaveStatus({ loading: false, error: "Network error", success: "" });
    }
  };

  const handleDelete = async (id, type) => {
    if (
      !window.confirm(
        t(
          "admin.capabilities.confirm_delete",
          "Permanently delete this record?",
        ),
      )
    )
      return;
    await fetch(api.url(api.endpoints.capabilitiesCrud), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id, type }),
    });
    fetchData();
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-64">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </div>
    );

  const currentList = data[activeTab] || [];

  return (
    <div className="max-w-7xl mx-auto font-sans animate-fade-in text-start">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-gray-200 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-secondary mb-1">
            {t("admin.capabilities.title", "Capabilities DB")}
          </h2>
          <p className="text-sm text-gray-500 font-medium">
            {t(
              "admin.capabilities.desc",
              "Manage wholesale inventory and engineering services.",
            )}
          </p>
        </div>
        <button
          onClick={() => openModal("add", activeTab)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-secondary text-white px-5 py-3 rounded-xl text-sm font-bold hover:bg-primary transition-colors border-none outline-none cursor-pointer"
        >
          <Plus size={16} weight="bold" /> {t("admin.capabilities.new", "New")}{" "}
          {activeTab === "products"
            ? t("admin.capabilities.product", "Wholesale Item")
            : t("admin.capabilities.service", "Service")}
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden mb-10">
        <div className="flex border-b border-gray-200 bg-gray-50 flex-wrap">
          {["products", "services"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 min-w-[140px] py-4 text-xs font-bold uppercase tracking-widest transition-colors border-none outline-none cursor-pointer ${activeTab === tab ? "text-primary border-b-4 border-primary bg-white" : "text-gray-500 hover:text-secondary bg-transparent"}`}
            >
              {tab === "products"
                ? t("admin.capabilities.tab_products", "Wholesale Data")
                : t("admin.capabilities.tab_services", "Service Directory")}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-gray-100 bg-white">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-start">
                  Media
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-start">
                  Specifications
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {currentList.length === 0 ? (
                <tr>
                  <td
                    colSpan="3"
                    className="p-8 text-center text-gray-400 font-medium"
                  >
                    {t("admin.capabilities.no_records", "No records found.")}
                  </td>
                </tr>
              ) : (
                currentList.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4 w-32">
                      <div className="w-24 h-16 rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                        <img
                          src={item.image_path}
                          className="w-full h-full object-cover"
                          alt="Thumb"
                        />
                      </div>
                    </td>
                    <td
                      className="px-6 py-4 text-start"
                      dir={isArabic ? "rtl" : "ltr"}
                    >
                      <p className="font-bold text-secondary text-base">
                        {isArabic ? item.title_ar : item.title_en}
                      </p>
                      <p className="text-sm font-medium text-gray-500 line-clamp-1 max-w-md mt-1">
                        {isArabic ? item.description_ar : item.description_en}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openModal("update", activeTab, item)}
                          className="w-10 h-10 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-primary hover:text-white flex items-center justify-center transition-colors shadow-sm outline-none cursor-pointer"
                        >
                          <PencilSimple size={16} weight="bold" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, activeTab)}
                          className="w-10 h-10 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors shadow-sm border-none outline-none cursor-pointer"
                        >
                          <Trash size={16} weight="bold" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalState.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-secondary/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] animate-fade-in overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-gray-100 flex justify-between items-center shrink-0 bg-gray-50">
              <h3 className="text-xl font-bold text-secondary capitalize">
                {modalState.mode}{" "}
                {modalState.type === "products" ? "Wholesale" : "Service"}
              </h3>
              <button
                onClick={() => setModalState({ isOpen: false })}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-400 hover:text-primary transition-colors outline-none cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <form
              id="crudForm"
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto bg-white flex flex-col"
            >
              <div className="p-5 sm:p-8 space-y-6 sm:space-y-8 flex-1">
                {saveStatus.success && (
                  <div className="bg-green-50 text-green-700 px-4 py-3 rounded-xl text-sm font-bold border border-green-100">
                    {saveStatus.success}
                  </div>
                )}
                {saveStatus.error && (
                  <div className="bg-red-50 text-primary px-4 py-3 rounded-xl text-sm font-bold border border-red-100">
                    {saveStatus.error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start">
                      Title (EN) *
                    </label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={modalState.item.title_en || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            title_en: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start sm:text-end">
                      Title (AR) *
                    </label>
                    <input
                      type="text"
                      required
                      dir="rtl"
                      value={modalState.item.title_ar || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            title_ar: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all font-arabic"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start">
                      Short Description (EN) *
                    </label>
                    <textarea
                      rows="2"
                      required
                      dir="ltr"
                      value={modalState.item.description_en || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            description_en: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all resize-none"
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start sm:text-end">
                      Short Description (AR) *
                    </label>
                    <textarea
                      rows="2"
                      required
                      dir="rtl"
                      value={modalState.item.description_ar || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            description_ar: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all resize-none font-arabic"
                    ></textarea>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                        Cover Image *
                      </label>
                      <div className="flex bg-gray-100 rounded-md p-1">
                        <button
                          type="button"
                          onClick={() => setUploadMode("link")}
                          className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded cursor-pointer border-none outline-none ${uploadMode === "link" ? "bg-white shadow-sm text-secondary" : "bg-transparent text-gray-400"}`}
                        >
                          URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setUploadMode("upload")}
                          className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded cursor-pointer border-none outline-none ${uploadMode === "upload" ? "bg-white shadow-sm text-secondary" : "bg-transparent text-gray-400"}`}
                        >
                          File
                        </button>
                      </div>
                    </div>
                    {uploadMode === "link" ? (
                      <input
                        type="url"
                        required
                        dir="ltr"
                        value={modalState.item.image_path || ""}
                        onChange={(e) =>
                          setModalState({
                            ...modalState,
                            item: {
                              ...modalState.item,
                              image_path: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all"
                      />
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={(e) => handleUpload(e, "cover")}
                          className="hidden"
                          accept="image/*"
                        />
                        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-xs font-medium text-gray-500 truncate overflow-hidden flex items-center">
                          {modalState.item.image_path
                            ? "Image Selected"
                            : "No file"}
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current.click()}
                          className="bg-secondary text-white px-5 rounded-xl font-bold hover:bg-primary transition-colors cursor-pointer border-none outline-none shrink-0 flex items-center justify-center"
                        >
                          <UploadSimple size={20} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start">
                      Phosphor Icon Name *
                    </label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={modalState.item.icon_name || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            icon_name: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all"
                      placeholder="e.g. Package"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start">
                      Specs / Features (EN) - Comma Separated
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={modalState.item.listString_en || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            listString_en: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all"
                      placeholder="Size A, ISO Certified, Durable"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start sm:text-end">
                      Specs / Features (AR) - Comma Separated
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={modalState.item.listString_ar || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            listString_ar: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:border-primary outline-none transition-all font-arabic"
                      placeholder="حجم أ, معتمد من الأيزو, متين"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start">
                      Long Detail HTML (EN) - Optional
                    </label>
                    <textarea
                      rows="4"
                      dir="ltr"
                      value={modalState.item.long_description_en || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            long_description_en: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-xs font-mono font-medium focus:border-primary outline-none transition-all resize-y"
                      placeholder="<p>Details here...</p>"
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 sm:mb-2 text-start sm:text-end">
                      Long Detail HTML (AR) - Optional
                    </label>
                    <textarea
                      rows="4"
                      dir="ltr"
                      value={modalState.item.long_description_ar || ""}
                      onChange={(e) =>
                        setModalState({
                          ...modalState,
                          item: {
                            ...modalState.item,
                            long_description_ar: e.target.value,
                          },
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-xs font-mono font-medium focus:border-primary outline-none transition-all resize-y"
                      placeholder="<p>تفاصيل هنا...</p>"
                    ></textarea>
                  </div>
                </div>

                <div className="p-5 sm:p-6 border border-gray-200 rounded-2xl bg-gray-50">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-5 sm:mb-6">
                    <label className="text-sm sm:text-base font-bold text-secondary flex items-center gap-2">
                      <ImageIcon className="text-primary" size={20} />
                      Gallery ({modalState.item.gallery_images?.length || 0}/7)
                    </label>
                    {modalState.item.gallery_images?.length < 7 && (
                      <div>
                        <input
                          type="file"
                          ref={galleryInputRef}
                          onChange={(e) => handleUpload(e, "gallery")}
                          className="hidden"
                          accept="image/*"
                        />
                        <button
                          type="button"
                          onClick={() => galleryInputRef.current.click()}
                          className="bg-white border border-gray-200 text-secondary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer hover:border-primary transition-all shadow-sm w-full sm:w-auto outline-none"
                        >
                          + Add Image
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    {modalState.item.gallery_images?.map((img, i) => (
                      <div
                        key={i}
                        className="relative aspect-video rounded-xl overflow-hidden shadow-sm border border-gray-200 group bg-gray-100"
                      >
                        <img
                          src={img}
                          className="w-full h-full object-cover"
                          alt={`Gallery ${i}`}
                        />
                        <div className="absolute inset-0 bg-secondary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(i)}
                            className="bg-red-500 text-white p-2 rounded-lg hover:scale-110 transition-transform cursor-pointer border-none outline-none"
                          >
                            <Trash size={16} weight="bold" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {(!modalState.item.gallery_images ||
                      modalState.item.gallery_images.length === 0) && (
                      <div className="col-span-2 sm:col-span-4 text-center py-6 text-gray-400 text-xs font-bold border-2 border-dashed border-gray-300 rounded-xl bg-white">
                        No extra images added.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6 border-t border-gray-100 shrink-0 bg-gray-50 rounded-b-3xl">
                <button
                  form="crudForm"
                  type="submit"
                  disabled={saveStatus.loading}
                  className="w-full bg-secondary hover:bg-primary text-white hover:text-secondary py-4 rounded-xl font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer border-none outline-none"
                >
                  {saveStatus.loading ? (
                    <CircleNotch size={24} className="animate-spin" />
                  ) : (
                    "Confirm Save & Upload"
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

export default CapabilitiesModule;
