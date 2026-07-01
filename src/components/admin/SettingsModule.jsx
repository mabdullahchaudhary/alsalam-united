import { useState, useEffect } from "react";
import {
  LockKey,
  Envelope,
  ShieldCheck,
  FloppyDisk,
  CircleNotch,
  Eye,
  EyeSlash,
} from "@phosphor-icons/react";
import api from "../../config/api";

const API_URL = api.url("/alsalam/api/auth/credentials.php");

const SettingsModule = () => {
  const [formData, setFormData] = useState({
    new_email: "",
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [status, setStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Fetch current email on load
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        if (data.email) {
          setFormData((prev) => ({ ...prev, new_email: data.email }));
        }
      })
      .catch((err) => console.error("Failed to fetch admin email", err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: "", success: "" });

    if (
      formData.new_password &&
      formData.new_password !== formData.confirm_password
    ) {
      setStatus({
        loading: false,
        error: "New passwords do not match!",
        success: "",
      });
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.status === "success") {
        setStatus({ loading: false, error: "", success: data.message });
        setFormData({
          ...formData,
          current_password: "",
          new_password: "",
          confirm_password: "",
        });

        // Hide success message after 3 seconds automatically
        setTimeout(() => {
          setStatus((prev) => ({ ...prev, success: "" }));
        }, 3000);
      } else {
        setStatus({
          loading: false,
          error: data.error || "Update failed. Check credentials.",
          success: "",
        });
      }
    } catch (err) {
      setStatus({
        loading: false,
        error: "Network error. Make sure XAMPP backend is running.",
        success: "",
      });
    }
  };

  return (
    <div className="animate-fade-in max-w-3xl">
      <div className="mb-8">
        <h2 className="text-gray-500 font-bold text-sm uppercase tracking-widest mb-1">
          System Settings
        </h2>
        <p className="text-sm text-gray-500">
          Update your administrator access credentials securely.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-gray-50 bg-gray-50/50 flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center text-primary">
            <ShieldCheck size={24} weight="duotone" />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900">Access Control</h3>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
              Superadmin Security
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-6">
          {status.success && (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl text-sm font-bold border border-green-200">
              {status.success}
            </div>
          )}
          {status.error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold border border-red-200">
              {status.error}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                Admin Email Address *
              </label>
              <div className="relative">
                <Envelope
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  name="new_email"
                  required
                  value={formData.new_email}
                  onChange={handleChange}
                  placeholder="Enter admin email"
                  className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-3.5 text-gray-900 font-medium focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="md:col-span-2 pt-4 border-t border-gray-100">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                Current Password *{" "}
                <span className="text-[10px] text-red-400 ml-2">
                  (Required to save changes)
                </span>
              </label>
              <div className="relative">
                <LockKey
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  name="current_password"
                  required
                  value={formData.current_password}
                  onChange={handleChange}
                  placeholder="Verify your current password"
                  className="w-full border border-gray-200 rounded-xl pl-11 pr-12 py-3.5 text-gray-900 font-medium focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-900 transition-colors cursor-pointer bg-transparent border-none"
                >
                  {showCurrentPassword ? (
                    <EyeSlash size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                New Password{" "}
                <span className="text-[10px] text-gray-400 ml-1">
                  (Optional)
                </span>
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  name="new_password"
                  value={formData.new_password}
                  onChange={handleChange}
                  placeholder="Leave blank to keep same"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3.5 pr-12 text-gray-900 font-medium focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-900 transition-colors cursor-pointer bg-transparent border-none"
                >
                  {showNewPassword ? <EyeSlash size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  placeholder="Re-type new password"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3.5 pr-12 text-gray-900 font-medium focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-900 transition-colors cursor-pointer bg-transparent border-none"
                >
                  {showConfirmPassword ? (
                    <EyeSlash size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-gray-50 flex justify-end">
            <button
              type="submit"
              disabled={status.loading}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-gray-900 bg-primary hover:shadow-[0_5px_15px_rgba(251,191,36,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer border-none"
            >
              {status.loading ? (
                <CircleNotch size={20} className="animate-spin" />
              ) : (
                <>
                  <FloppyDisk size={20} weight="bold" /> Update Credentials
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModule;
