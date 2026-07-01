import { useEffect, useState } from "react";
import {
  CircleNotch,
  Plus,
  Trash,
  PencilSimple,
  X,
  FacebookLogo,
  InstagramLogo,
  TwitterLogo,
  LinkedinLogo,
  YoutubeLogo,
  TiktokLogo,
  Link as LinkIcon,
} from "@phosphor-icons/react";
import api from "../../config/api";

const platformIcons = {
  Facebook: <FacebookLogo size={24} weight="fill" className="text-blue-600" />,
  Instagram: (
    <InstagramLogo size={24} weight="fill" className="text-pink-600" />
  ),
  Twitter: <TwitterLogo size={24} weight="fill" className="text-sky-500" />,
  LinkedIn: <LinkedinLogo size={24} weight="fill" className="text-blue-700" />,
  Youtube: <YoutubeLogo size={24} weight="fill" className="text-red-600" />,
  Tiktok: <TiktokLogo size={24} weight="fill" className="text-gray-900" />, // Added TikTok
};

const FooterModule = () => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ isOpen: false, action: "", item: null });
  const [status, setStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });

  const fetchData = () => {
    fetch(api.url("/alsalam/api/footer/get.php"))
      .then((res) => res.json())
      .then((d) => {
        if (d.social_links) setLinks(d.social_links);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => fetchData(), []);

  const handleAction = async (payload) => {
    setStatus({ loading: true, error: "", success: "" });
    try {
      const res = await fetch(api.url("/alsalam/api/footer/crud.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "success") {
        setStatus({ loading: false, error: "", success: "Link saved!" });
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
      <div className="flex justify-center items-center h-64">
        <CircleNotch size={32} className="animate-spin text-primary" />
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn font-sans">
      <div className="flex justify-between items-center mb-8 border-b border-gray-200 pb-6">
        <div>
          <h2 className="text-3xl font-black text-secondary tracking-tight mb-2">
            Social Links
          </h2>
          <p className="text-gray-500 font-medium text-sm">
            Manage dynamic social media icons for the footer.
          </p>
        </div>
        <button
          onClick={() =>
            setModal({
              isOpen: true,
              action: "add",
              item: { platform: "Facebook", url: "" },
            })
          }
          className="px-6 py-3 rounded-xl bg-secondary text-white text-sm font-bold flex items-center gap-2 hover:bg-primary transition-colors cursor-pointer border-none"
        >
          <Plus size={18} weight="bold" /> Add Link
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {links.map((link) => (
          <div
            key={link.id}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                {platformIcons[link.platform] || (
                  <LinkIcon size={24} className="text-gray-400" />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="font-black text-secondary text-base">
                  {link.platform}
                </h4>
                <p className="text-xs text-gray-500 font-medium truncate w-48">
                  {link.url}
                </p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() =>
                  setModal({ isOpen: true, action: "edit", item: link })
                }
                className="p-2 bg-gray-50 rounded-lg text-gray-600 hover:text-primary transition-colors cursor-pointer border-none"
              >
                <PencilSimple size={16} weight="bold" />
              </button>
              <button
                onClick={() => {
                  if (window.confirm("Delete this link?"))
                    handleAction({ action: "delete", id: link.id });
                }}
                className="p-2 bg-red-50 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-colors cursor-pointer border-none"
              >
                <Trash size={16} weight="bold" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal.isOpen && (
        <div className="fixed inset-0 bg-secondary/60 backdrop-blur-sm z-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md animate-fade-in shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-6 bg-gray-50 border-b border-gray-100">
              <h3 className="text-xl font-black capitalize text-secondary">
                {modal.action} Social Link
              </h3>
              <button
                onClick={() => setModal({ isOpen: false })}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-400 hover:text-primary transition-colors cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAction({ action: modal.action, ...modal.item });
              }}
              className="p-6 space-y-5"
            >
              {status.error && (
                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-xs font-bold">
                  {status.error}
                </div>
              )}
              {status.success && (
                <div className="bg-green-50 text-green-600 px-4 py-3 rounded-xl text-xs font-bold">
                  {status.success}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                  Platform
                </label>
                <select
                  required
                  value={modal.item.platform}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      item: { ...modal.item, platform: e.target.value },
                    })
                  }
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary focus:bg-white outline-none transition-all cursor-pointer"
                >
                  <option value="Facebook">Facebook</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Twitter">Twitter (X)</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Youtube">Youtube</option>
                  <option value="Tiktok">TikTok</option> {/* Added TikTok */}
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                  Target URL *
                </label>
                <input
                  type="url"
                  required
                  value={modal.item.url}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      item: { ...modal.item, url: e.target.value },
                    })
                  }
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-primary focus:bg-white outline-none transition-all"
                  placeholder="https://..."
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full py-4 bg-secondary hover:bg-primary rounded-xl font-black text-sm uppercase tracking-widest text-white transition-colors flex items-center justify-center gap-2 cursor-pointer border-none outline-none"
                >
                  {status.loading ? (
                    <CircleNotch className="animate-spin" size={18} />
                  ) : (
                    "Save Link"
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

export default FooterModule;
