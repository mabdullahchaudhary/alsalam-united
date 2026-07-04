import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LockKey,
  Envelope,
  ShieldCheck,
  Spinner,
  Eye,
  EyeSlash,
  ArrowRight,
} from "@phosphor-icons/react";
import api from "../../config/api";

const Login = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [email, setEmail] = useState("admin@alsalamunited.com");
  const [password, setPassword] = useState("123456");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(api.url(api.endpoints.authLogin), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.status === "success") {
        localStorage.setItem("adminToken", data.token);
        navigate("/admin/dashboard");
      } else {
        setError(
          data.error ||
            t(
              "admin.login.auth_failed",
              "Authentication failed. Invalid credentials.",
            ),
        );
      }
    } catch (err) {
      setError(
        t(
          "admin.login.network_error",
          "Network error. Make sure backend is running.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans bg-secondary relative overflow-hidden selection:bg-primary selection:text-secondary">
      {/* --- Premium Background Elements --- */}
      {/* Subtle Dot Pattern */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.2) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      ></div>
      {/* Primary Color Glow Orbs */}
      <div className="absolute top-[-10%] start-[-10%] w-[50vw] max-w-2xl aspect-square bg-primary/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] end-[-10%] w-[50vw] max-w-2xl aspect-square bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* --- Centered Floating Card --- */}
      <div className="w-full max-w-md bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl relative z-10 flex flex-col border border-white/20 animate-fade-in overflow-hidden">
        {/* Card Header */}
        <div className="bg-gray-50 px-8 pt-10 pb-8 flex flex-col items-center border-b border-gray-100 shrink-0">
          <div className="w-16 h-16 bg-white border border-gray-100 rounded-2xl flex items-center justify-center shadow-sm mb-6">
            <ShieldCheck size={32} weight="fill" className="text-primary" />
          </div>
          <h1
            className="text-2xl sm:text-3xl font-black text-secondary tracking-tight mb-2 text-center"
            dir={isArabic ? "rtl" : "ltr"}
          >
            {t("admin.login.system_access", "System Access")}
          </h1>
          <p
            className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center"
            dir={isArabic ? "rtl" : "ltr"}
          >
            {t("admin.login.authorized_only", "Authorized personnel only")}
          </p>
        </div>

        {/* Form Section */}
        <div className="p-8 sm:p-10 flex-1">
          <form
            onSubmit={handleLogin}
            className="flex flex-col gap-6"
            dir={isArabic ? "rtl" : "ltr"}
          >
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold px-4 py-3 rounded-xl text-center flex items-center justify-center gap-2">
                <ShieldCheck size={16} weight="bold" /> {error}
              </div>
            )}

            {/* Email Input */}
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ms-1 text-start">
                {t("admin.login.admin_email", "Admin Email")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-4 flex items-center pointer-events-none">
                  <Envelope size={20} className="text-gray-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-gray-50 border border-gray-200 text-secondary rounded-xl ps-12 pe-4 py-4 text-sm font-bold focus:outline-none focus:border-primary focus:bg-white transition-all shadow-sm"
                  placeholder="admin@alsalamunited.com"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="mb-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ms-1 text-start">
                {t("admin.login.password", "Password")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-4 flex items-center pointer-events-none">
                  <LockKey size={20} className="text-gray-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-gray-50 border border-gray-200 text-secondary rounded-xl ps-12 pe-12 py-4 text-sm font-bold focus:outline-none focus:border-primary focus:bg-white transition-all tracking-widest shadow-sm"
                  placeholder="••••••••"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 end-0 pe-4 flex items-center text-gray-400 hover:text-primary transition-colors cursor-pointer bg-transparent border-none outline-none"
                >
                  {showPassword ? <EyeSlash size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-secondary font-black text-sm uppercase tracking-widest py-4 rounded-xl hover:brightness-110 shadow-[0_4px_14px_rgba(251,191,36,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer border-none outline-none disabled:opacity-70 disabled:cursor-not-allowed group mt-2"
            >
              {loading ? (
                <Spinner size={20} className="animate-spin" />
              ) : (
                <>
                  {t("admin.login.authenticate", "Authenticate")}
                  <ArrowRight
                    size={18}
                    weight="bold"
                    className={`transition-transform ${isArabic ? "group-hover:-translate-x-1 rotate-180" : "group-hover:translate-x-1"}`}
                  />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
