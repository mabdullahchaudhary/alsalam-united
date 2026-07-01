import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  SquaresFour,
  Image,
  ShieldCheck,
  Package,
  GearSix,
  SignOut,
  List,
  Bell,
  UserCircle,
  EnvelopeOpen,
  Buildings,
  ChatCircleText,
  LinkBreak,
} from "@phosphor-icons/react";

import ProjectsModule from "../../components/admin/ProjectsModule";
import Overview from "../../components/admin/Overview";
import ClientInquiries from "../../components/admin/ClientInquiries";
import HeroModule from "../../components/admin/HeroModule";
import AboutModule from "../../components/admin/AboutModule";
import CapabilitiesModule from "../../components/admin/CapabilitiesModule";
import SettingsModule from "../../components/admin/SettingsModule";
import TestimonialsModule from "../../components/admin/TestimonialsModule";
import FooterModule from "../../components/admin/FooterModule";

const sectionMeta = {
  overview: {
    eyebrow: "Command Center",
    description: "Track system health, updates, and high-level performance.",
  },
  "client-inquiries": {
    eyebrow: "Inbox",
    description: "Review incoming messages and follow up on leads.",
  },
  "hero-section": {
    eyebrow: "Homepage Hero",
    description: "Refine the primary landing area for sharper messaging.",
  },
  "about-trust": {
    eyebrow: "Brand Story",
    description: "Keep the about and trust sections aligned with positioning.",
  },
  capabilities: {
    eyebrow: "Capabilities",
    description: "Manage the service catalog and present capabilities.",
  },
  testimonials: {
    eyebrow: "Social Proof",
    description: "Curate testimonials to keep the page credible and current.",
  },
  projects: {
    eyebrow: "Project Timeline",
    description:
      "Showcase completed work with a clean, enterprise presentation.",
  },
  "social-links": {
    eyebrow: "Footer Links",
    description: "Update external links and brand touchpoints.",
  },
  settings: {
    eyebrow: "Platform Settings",
    description: "Adjust account preferences, access, and configuration.",
  },
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) navigate("/admin");
  }, [navigate]);

  const menuItems = [
    {
      id: "overview",
      name: t("admin.dashboard.overview", "Overview"),
      icon: SquaresFour,
    },
    {
      id: "client-inquiries",
      name: t("admin.dashboard.inquiries", "Client Inquiries"),
      icon: EnvelopeOpen,
    },
    {
      id: "hero-section",
      name: t("admin.dashboard.hero", "Hero Section"),
      icon: Image,
    },
    {
      id: "about-trust",
      name: t("admin.dashboard.about", "About & Trust"),
      icon: ShieldCheck,
    },
    {
      id: "capabilities",
      name: t("admin.dashboard.capabilities", "Capabilities"),
      icon: Package,
    },
    {
      id: "testimonials",
      name: t("admin.dashboard.testimonials", "Testimonials"),
      icon: ChatCircleText,
    },
    {
      id: "projects",
      name: t("admin.dashboard.projects", "Project History"),
      icon: Buildings,
    },
    {
      id: "social-links",
      name: t("admin.dashboard.social", "Social Links"),
      icon: LinkBreak,
    },
    {
      id: "settings",
      name: t("admin.dashboard.settings", "Settings"),
      icon: GearSix,
    },
  ];

  const activeItem =
    menuItems.find((item) => item.id === activeTab) ?? menuItems[0];
  const activeMeta = sectionMeta[activeTab] ?? sectionMeta.overview;
  const isAuthenticated = Boolean(localStorage.getItem("adminToken"));

  const statusCards = [
    {
      label: "Live sections",
      value: menuItems.length,
      icon: SquaresFour,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Access state",
      value: isAuthenticated ? "Secure" : "Locked",
      icon: ShieldCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Interface",
      value: "Responsive",
      icon: List,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-gray-800 flex relative selection:bg-primary selection:text-white">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm md:hidden w-full h-full border-none cursor-pointer outline-none"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Logo Area */}
        <div className="flex h-16 shrink-0 items-center gap-3 px-6 border-b border-gray-100 bg-white">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
            <ShieldCheck size={18} weight="fill" />
          </div>
          <div>
            <div className="text-xs font-black tracking-widest text-gray-900 uppercase">
              Alsalam
            </div>
            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
              Admin Portal
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1 scrollbar-hide bg-white">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`group flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-[13px] font-bold border-none outline-none cursor-pointer transition-colors ${
                activeTab === item.id
                  ? "bg-gray-900 text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon
                size={18}
                weight={activeTab === item.id ? "fill" : "duotone"}
                className={
                  activeTab === item.id
                    ? "text-white"
                    : "text-gray-400 group-hover:text-gray-600 transition-colors"
                }
              />
              {item.name}
            </button>
          ))}
        </nav>

        {/* Logout Section */}
        <div className="border-t border-gray-100 p-4 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("adminToken");
              navigate("/admin");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50/50 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-500 hover:text-white border border-transparent transition-colors cursor-pointer outline-none"
          >
            <SignOut size={16} weight="bold" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 md:ml-64 transition-all duration-300">
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white/90 px-6 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-gray-700 border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors outline-none"
            >
              <List size={18} weight="bold" />
            </button>

            {/* Desktop Breadcrumb */}
            <div className="hidden sm:flex items-center gap-2 text-[13px] font-bold">
              <span className="text-gray-400 uppercase tracking-widest text-[10px]">
                {activeMeta.eyebrow}
              </span>
              <span className="text-gray-300">/</span>
              <span className="text-gray-800">{activeItem.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <button className="relative flex items-center justify-center text-gray-400 hover:text-primary transition border-none bg-transparent cursor-pointer outline-none">
              <Bell size={20} weight="bold" />
              <span className="absolute right-0.5 top-0 h-2 w-2 rounded-full bg-primary border border-white"></span>
            </button>
            <div className="h-6 w-[1px] bg-gray-200 hidden sm:block"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-gray-800">
                  Admin User
                </div>
                <div className="text-[9px] font-bold text-primary uppercase tracking-widest mt-0.5">
                  Superadmin
                </div>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-gray-400 border border-gray-200">
                <UserCircle size={22} weight="fill" />
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content Rendering */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-8">
          <div className="mx-auto max-w-[75rem] space-y-6">
            {/* Bento Grid Header */}
            <div className="grid gap-4 lg:grid-cols-3">
              {/* Primary Header Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gray-900 p-6 sm:p-8 text-white shadow-md lg:col-span-2 flex flex-col justify-center">
                <div className="relative z-10">
                  <span className="inline-flex rounded-md bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-300 mb-3 border border-white/5">
                    {activeMeta.eyebrow}
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
                    {activeItem.name}
                  </div>
                  <p className="max-w-xl text-gray-400 font-medium text-xs sm:text-sm leading-relaxed">
                    {activeMeta.description}
                  </p>
                </div>
              </div>

              {/* Status Mini Cards */}
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {statusCards.map((card) => (
                  <div
                    key={card.label}
                    className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.bg} ${card.color}`}
                    >
                      <card.icon size={20} weight="duotone" />
                    </div>
                    <div>
                      <div className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">
                        {card.label}
                      </div>
                      <div className="text-sm font-black text-gray-800">
                        {card.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Content Module Area */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-8 shadow-sm relative overflow-hidden">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5">
                <div>
                  <div className="text-lg font-black text-gray-900 tracking-tight">
                    Manage Workspace
                  </div>
                  <div className="text-xs font-medium text-gray-500 mt-1">
                    Database controls for {activeItem.name}.
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-700 uppercase tracking-widest">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  Live Sync
                </div>
              </div>

              {/* Functional Modules Rendering */}
              <div className="min-h-[400px]">
                {activeTab === "overview" && <Overview />}
                {activeTab === "client-inquiries" && <ClientInquiries />}
                {activeTab === "hero-section" && <HeroModule />}
                {activeTab === "about-trust" && <AboutModule />}
                {activeTab === "capabilities" && <CapabilitiesModule />}
                {activeTab === "testimonials" && <TestimonialsModule />}
                {activeTab === "projects" && <ProjectsModule />}
                {activeTab === "social-links" && <FooterModule />}
                {activeTab === "settings" && <SettingsModule />}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};
export default Dashboard;
