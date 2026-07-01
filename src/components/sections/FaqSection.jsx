import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { CaretDown, ChatCircleDots } from "@phosphor-icons/react";

const defaultFaqs = [
  {
    question: "What are the core capabilities of Alsalam United?",
    answer:
      "We specialize in Heavy Fleet Logistics, Wholesale Materials Supply (including Sandwich Panels and Cement Boards), and comprehensive Engineering & Building Construction.",
  },
  {
    question: "Do you handle nationwide dispatch operations in Kuwait?",
    answer:
      "Yes, our extensive fleet unit and on-site transit infrastructure support large-scale nationwide delivery and dispatch operations across Kuwait, ensuring timely arrival materials.",
  },
  {
    question: "Are your wholesale materials compliant with industry standards?",
    answer:
      "Absolutely. All our structural materials adhere to compliance protocols and ISO standards to guarantee maximum integrity for your projects.",
  },
  {
    question: "How can I request a technical plan or bulk material estimate?",
    answer:
      "You can submit your project details through our Commercial Desk via the Contact form. Our engineering team evaluates the scope and typically responds within 24 hours with a tailored commercial estimate.",
  },
];

const FaqSection = () => {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  const translatedFaqs = t("faq.items", { returnObjects: true });
  const faqs = Array.isArray(translatedFaqs) ? translatedFaqs : defaultFaqs;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);

    const failsafe = setTimeout(() => setIsVisible(true), 1500);
    return () => {
      observer.disconnect();
      clearTimeout(failsafe);
    };
  }, []);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      ref={sectionRef}
      className="w-full bg-accent py-16 lg:py-24 font-sans overflow-hidden border-t border-text-main/10 min-h-[50vh]"
    >
      <div className="max-w-[85rem] mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          {/* Left Side: Context */}
          <div
            className={`lg:col-span-4 flex flex-col justify-start transition-all duration-1000 ease-out ${isVisible ? "translate-x-0 opacity-100" : "ltr:-translate-x-8 rtl:translate-x-8 opacity-0"}`}
          >
            <div className="inline-flex items-center gap-2 bg-accent border border-text-main/10 shadow-sm px-4 py-1.5 rounded-full mb-6 self-start">
              <ChatCircleDots
                size={14}
                weight="fill"
                className="text-primary"
              />
              <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                {t("faq.subtitle", "Knowledge Base")}
              </span>
            </div>

            <h2 className="text-secondary mb-6">
              {t("faq.title1", "Frequently Asked")}{" "}
              <br className="hidden lg:block" />
              <span className="text-primary">
                {t("faq.title2", "Questions.")}
              </span>
            </h2>

            <p className="text-text-main/75 font-medium">
              {t(
                "faq.desc",
                "Clear, concise answers to common queries regarding our engineering, logistics, and wholesale operations.",
              )}
            </p>
          </div>

          {/* Right Side: Accordion */}
          <div
            className={`lg:col-span-8 transition-all duration-1000 delay-300 ease-out ${isVisible ? "translate-x-0 opacity-100" : "ltr:translate-x-8 rtl:-translate-x-8 opacity-0"}`}
          >
            <div className="flex flex-col gap-4">
              {faqs.map((faq, index) => {
                const isOpen = openIndex === index;
                return (
                  <div
                    key={index}
                    className={`bg-accent border rounded-2xl overflow-hidden transition-all duration-300 ${isOpen ? "border-primary shadow-[0_8px_30px_rgb(0,0,0,0.04)]" : "border-text-main/10 hover:border-text-main/20"}`}
                  >
                    <button
                      onClick={() => toggleFaq(index)}
                      className="w-full px-6 py-6 flex items-center justify-between gap-4 text-start cursor-pointer outline-none border-none bg-transparent group"
                    >
                      <h3
                        className={`font-bold transition-colors duration-300 m-0 ${isOpen ? "text-primary" : "text-secondary group-hover:text-primary"}`}
                      >
                        {faq.question}
                      </h3>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${isOpen ? "bg-primary text-accent" : "bg-secondary/5 text-text-main/70 group-hover:bg-primary/10 group-hover:text-primary"}`}
                      >
                        <CaretDown
                          size={16}
                          weight="bold"
                          className={`transform transition-transform duration-500 ${isOpen ? "rotate-180" : "rotate-0"}`}
                        />
                      </div>
                    </button>
                    <div
                      className={`grid transition-all duration-500 ease-[cubic-bezier(0.85,0,0.15,1)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-text-main/75 font-medium px-6 pb-6 m-0 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
