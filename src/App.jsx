import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/sections/Footer";
import Home from "./pages/public/Home";
import CapabilityDetail from "./pages/CapabilityDetail";
import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import ProjectDetail from "./pages/ProjectDetail";
import "./i18n";
import LanguageModal from "./components/LanguageModal";

const LayoutContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans text-text-main">
      <LanguageModal />

      {!isAdminRoute && <Navbar />}

      <main className="grow flex flex-col w-full">
        <Routes>
          <Route path="/" element={<Home />} />
          {/* Detail Route */}
          <Route path="/:type/:slug" element={<CapabilityDetail />} />
          <Route path="/admin" element={<Login />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/project/:slug" element={<ProjectDetail />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <LayoutContent />
    </Router>
  );
}

export default App;
