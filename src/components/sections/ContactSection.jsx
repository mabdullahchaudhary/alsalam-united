import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  PaperPlaneRight,
  MapPin,
  PhoneCall,
  EnvelopeSimple,
  Headset,
  CircleNotch,
  ShieldCheck,
} from "@phosphor-icons/react";
import api from "../../config/api";

const API_URL = api.url("/alsalam/api/contact/submit.php");

const ContactSection = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  const [formData, setFormData] = useState({
    fullName: "",
    company: "",
    email: "",
    phone: "",
    inquiryType: "",
    message: "",
  });

  const [status, setStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 },
    );
    if (ref.current) observer.observe(ref.current);

    const failsafe = setTimeout(() => setIsVisible(true), 1500);
    return () => {
      observer.disconnect();
      clearTimeout(failsafe);
    };
  }, []);

  const methodsContent = t("contact.methods", { returnObjects: true }) || [];
  const icons = [MapPin, PhoneCall, EnvelopeSimple];

  const contactMethods = Array.isArray(methodsContent)
    ? methodsContent.slice(0, 3).map((method, idx) => ({
        ...method,
        Icon: icons[idx] || MapPin,
      }))
    : [];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: "", success: "" });

    const payload = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      subject: `[${formData.inquiryType}] Inquiry from ${formData.company || "Individual"}`,
      message: formData.message,
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && data.status === "success") {
        setStatus({
          loading: false,
          error: "",
          success: t("contact.form.success", data.message),
        });
        setFormData({
          fullName: "",
          company: "",
          email: "",
          phone: "",
          inquiryType: "",
          message: "",
        });
      } else {
        setStatus({
          loading: false,
          error: data.error || t("contact.form.error", "Submission failed."),
          success: "",
        });
      }
    } catch (err) {
      setStatus({
        loading: false,
        error: "Network error. Make sure backend is running.",
        success: "",
        errorDetails: err.message,
      });
    }
  };

  return (
    <section
      id="contact"
      className="relative w-full py-16 lg:py-24 bg-accent font-sans selection:bg-primary selection:text-accent overflow-hidden scroll-mt-20 border-t border-text-main/10 min-h-[70vh]"
      ref={ref}
    >
      <div className="max-w-[85rem] mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          {/* Left Side: Context & Map */}
          <div
            className={`lg:col-span-5 flex flex-col justify-start transition-all duration-1000 ease-out ${isVisible ? "translate-x-0 opacity-100" : "ltr:-translate-x-8 rtl:translate-x-8 opacity-0"}`}
          >
            <div className="inline-flex items-center gap-2 bg-accent border border-text-main/10 px-4 py-1.5 rounded-full mb-6 self-start">
              <Headset size={14} weight="fill" className="text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                {t("contact.subtitle", "Connect With Experts")}
              </span>
            </div>

            <h2 className="text-secondary mb-8">
              {t("contact.title1", "Let's Discuss Your Next")}{" "}
              <span className="text-primary">
                {t("contact.title2", "Massive Project.")}
              </span>
            </h2>

            <div className="flex flex-col gap-6 mb-10">
              {contactMethods.map((method, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center shrink-0 border border-text-main/10">
                    <method.Icon
                      size={20}
                      weight="duotone"
                      className="text-primary"
                    />
                  </div>
                  <div className="flex flex-col">
                    <h3 className="text-secondary mb-1">{method.title}</h3>
                    <p
                      className="text-text-main/75 font-medium"
                      dir={idx === 1 ? "ltr" : isArabic ? "rtl" : "ltr"}
                    >
                      {method.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Premium Map Container */}
            <div className="w-full h-48 sm:h-64 rounded-3xl overflow-hidden border border-text-main/10 shadow-sm relative group">
              <iframe
                src="https://maps.google.com/maps?q=Al%20Dabbous%20Street,%20Fahaheel,%20Kuwait&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="absolute inset-0 w-full h-full grayscale-[50%] contrast-100 group-hover:grayscale-0 transition-all duration-700 border-0"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Alsalam United Location"
              ></iframe>
              <div className="absolute top-4 start-4 bg-accent/95 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg border border-text-main/10 pointer-events-none flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <MapPin size={16} weight="fill" className="text-primary" />
                </div>
                <div className="text-start">
                  <p className="text-[9px] font-black text-secondary uppercase tracking-widest mb-0.5">
                    {t("contact.map.hq", "Global HQ")}
                  </p>
                  <p className="text-xs font-bold text-text-main/70">
                    {t("contact.map.country", "Kuwait")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Form */}
          <div
            className={`lg:col-span-7 transition-all duration-1000 delay-300 ease-out ${isVisible ? "translate-x-0 opacity-100" : "ltr:translate-x-8 rtl:-translate-x-8 opacity-0"}`}
          >
            <form
              onSubmit={handleSubmit}
              className="bg-accent/60 rounded-[2rem] p-8 sm:p-12 border border-text-main/10 shadow-sm h-full flex flex-col justify-start text-start"
            >
              <div className="mb-8">
                <h3 className="text-secondary mb-2">
                  {t("contact.form.title", "Submit an Inquiry")}
                </h3>
                <p className="text-text-main/75 font-medium">
                  {t(
                    "contact.form.desc",
                    "Fill out the form below. Our commercial team will respond within 24 hours.",
                  )}
                </p>
              </div>

              {status.success && (
                <div className="bg-primary/10 border border-primary/20 text-secondary px-5 py-4 rounded-xl mb-8 font-bold text-sm flex items-center gap-3">
                  <ShieldCheck
                    size={20}
                    weight="fill"
                    className="text-primary shrink-0"
                  />
                  {status.success}
                </div>
              )}
              {status.error && (
                <div className="bg-secondary/5 border border-text-main/10 text-secondary px-5 py-4 rounded-xl mb-8 font-bold text-sm">
                  {status.error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-text-main/70 uppercase tracking-widest">
                    {t("contact.form.fullName", "Full Name *")}
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder={t("contact.form.fullName", "Full Name *")}
                    className="w-full bg-accent border border-text-main/10 rounded-xl px-5 py-3.5 text-secondary font-bold text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-start"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-text-main/70 uppercase tracking-widest">
                    {t("contact.form.company", "Company Name")}
                  </label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder={t("contact.form.company", "Company Name")}
                    className="w-full bg-accent border border-text-main/10 rounded-xl px-5 py-3.5 text-secondary font-bold text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-start"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-text-main/70 uppercase tracking-widest">
                    {t("contact.form.email", "Email Address *")}
                  </label>
                  <input
                    type="email"
                    name="email"
                    dir="ltr"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t("contact.form.email", "Email Address *")}
                    className="w-full bg-accent border border-text-main/10 rounded-xl px-5 py-3.5 text-secondary font-bold text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-start"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-text-main/70 uppercase tracking-widest">
                    {t("contact.form.phone", "Phone Number")}
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    dir="ltr"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={t("contact.form.phone", "Phone Number")}
                    className="w-full bg-accent border border-text-main/10 rounded-xl px-5 py-3.5 text-secondary font-bold text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-start"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-[10px] font-bold text-text-main/70 uppercase tracking-widest">
                  {t("contact.form.inquiry_type", "Nature of Inquiry *")}
                </label>
                <div className="relative">
                  <select
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleChange}
                    className="w-full bg-accent border border-text-main/10 rounded-xl px-5 py-3.5 text-secondary font-bold text-sm appearance-none focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer text-start"
                    required
                  >
                    <option value="" disabled>
                      {t(
                        "contact.form.inquiry_default",
                        "Select requirement...",
                      )}
                    </option>
                    <option value="logistics">
                      {t(
                        "contact.form.inquiry_opt1",
                        "Heavy Fleet & Logistics",
                      )}
                    </option>
                    <option value="wholesale">
                      {t("contact.form.inquiry_opt2", "Wholesale Materials")}
                    </option>
                    <option value="construction">
                      {t(
                        "contact.form.inquiry_opt3",
                        "Engineering Construction",
                      )}
                    </option>
                    <option value="other">
                      {t("contact.form.inquiry_opt4", "Other Business Inquiry")}
                    </option>
                  </select>
                  <div className="absolute end-5 top-1/2 -translate-y-1/2 pointer-events-none text-text-main/45 text-sm">
                    ▼
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 mb-8">
                <label className="text-[10px] font-bold text-text-main/70 uppercase tracking-widest">
                  {t("contact.form.details", "Project Details *")}
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="3"
                  placeholder={t("contact.form.details", "Project Details *")}
                  className="w-full bg-accent border border-text-main/10 rounded-xl px-5 py-3.5 text-secondary font-bold text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none text-start"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={status.loading}
                className="w-full mt-auto flex items-center justify-center gap-3 bg-secondary text-accent px-8 py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-primary hover:shadow-lg transition-colors duration-300 cursor-pointer border-none"
              >
                {status.loading ? (
                  <CircleNotch size={20} className="animate-spin" />
                ) : (
                  <>
                    <span>
                      {t("contact.form.submit", "Submit Your Request")}
                    </span>
                    <PaperPlaneRight
                      size={18}
                      weight="bold"
                      className={`${isArabic ? "rotate-180" : ""}`}
                    />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
