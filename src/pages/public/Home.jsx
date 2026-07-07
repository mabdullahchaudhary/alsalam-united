import AboutTrust from "../../components/sections/AboutTrust";
import Capabilities from "../../components/sections/Capabilities";
import Hero from "../../components/sections/Hero";
import WorkProcess from "../../components/sections/WorkProcess";
import Testimonials from "../../components/sections/Testimonials";
import ContactSection from "../../components/sections/ContactSection";

import FaqSection from "../../components/sections/FaqSection";
import FloatingContact from "../../components/sections/FloatingContact";

const Home = () => {
  return (
    <div className="flex flex-col w-full min-h-screen bg-white">
      <FloatingContact />
      <Hero />
      <AboutTrust />
      <Capabilities />

      <WorkProcess />

      <Testimonials />
      <ContactSection />
      <FaqSection />
    </div>
  );
};

export default Home;
