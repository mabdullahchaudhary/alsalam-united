const API_ENV = import.meta.env.MODE || "development";

const API_BASE_URLS = {
  development: "http://localhost",
  production: "https://alsalamunited.com",
};

const ENDPOINTS = {
  authLogout: "/auth/logout",
  clientInquiries: "/client-inquiries",
  projects: "/projects",
  capabilities: "/capabilities",
  testimonials: "/testimonials",
  settings: "/settings",
  insights: "/insights",
  overview: "/overview",
  showcase: "/showcase",
  aboutCrud: "/alsalam/api/about/crud.php",
  capabilitiesGetAll: "/alsalam/api/capabilities/get_all.php",
  capabilitiesCrud: "/alsalam/api/capabilities/crud.php",
  capabilitiesSingle: "/alsalam/api/capabilities/get_single.php",
  contactDeleteMessage: "/alsalam/api/contact/delete_message.php",
  contactUpdateStatus: "/alsalam/api/contact/update_status.php",
  contactGetMessages: "/alsalam/api/contact/get_messages.php",
  heroGet: "/alsalam/api/hero/get.php",
  heroUpdate: "/alsalam/api/hero/update.php",
  insightsCrud: "/alsalam/api/insights/crud.php",
  projectsCrud: "/alsalam/api/projects/crud.php",
  showcaseCrud: "/alsalam/api/showcase/crud.php",
  testimonialsGet: "/alsalam/api/testimonials/get.php",
  testimonialsUpdate: "/alsalam/api/testimonials/update.php",
  dashboardCounts: "/alsalam/api/dashboard/get_counts.php",
  authLogin: "/alsalam/api/auth/login.php",
  authUpdateCredentials: "/alsalam/api/auth/update_credentials.php",
  upload: "/alsalam/api/upload.php",
};

const getBaseUrl = () => API_BASE_URLS[API_ENV] || API_BASE_URLS.development;

const api = {
  baseUrl: getBaseUrl(),
  endpoints: ENDPOINTS,
  url: (endpoint) => {
    let finalUrl = `${getBaseUrl()}${endpoint}`;

    if (typeof window !== "undefined") {
      const storedLang = localStorage.getItem("i18nextLng") || "en";
      const currentLang = storedLang.startsWith("ar") ? "ar" : "en";
      finalUrl += finalUrl.includes("?")
        ? `&lang=${currentLang}`
        : `?lang=${currentLang}`;
    }

    return finalUrl;
  },
};

export default api;
