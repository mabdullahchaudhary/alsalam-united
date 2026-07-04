import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Lightbulb,
  PencilLine,
  Truck,
  CheckSquare,
  Crosshair,
} from "@phosphor-icons/react";

const WorkProcess = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [globalTime, setGlobalTime] = useState(0);

  const durationPerStep = 5000;

  useEffect(() => {
    let startTimestamp = null;
    let animationFrame;

    const animate = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      let elapsed = timestamp - startTimestamp;

      if (elapsed >= durationPerStep * 4) {
        startTimestamp = timestamp;
        elapsed = 0;
      }

      setGlobalTime(elapsed);
      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  const activeStepIndex = Math.floor(globalTime / durationPerStep);
  const currentStepProgress =
    ((globalTime % durationPerStep) / durationPerStep) * 100;

  const translatedSteps =
    t("work_process.steps", { returnObjects: true }) || [];

  const steps = [
    {
      id: "01",
      title: translatedSteps[0]?.title || "Consultation",
      desc:
        translatedSteps[0]?.desc ||
        "Understanding project scope, structural requirements, and nationwide logistics optimization.",
      Icon: Lightbulb,
    },
    {
      id: "02",
      title: translatedSteps[1]?.title || "Plan",
      desc:
        translatedSteps[1]?.desc ||
        "Precision architectural modeling and wholesale material specification planning.",
      Icon: PencilLine,
    },
    {
      id: "03",
      title: translatedSteps[2]?.title || "Execution",
      desc:
        translatedSteps[2]?.desc ||
        "Wholesale material dispatch followed by rapid on-site structural assembly.",
      Icon: Truck,
    },
    {
      id: "04",
      title: translatedSteps[3]?.title || "Handover",
      desc:
        translatedSteps[3]?.desc ||
        "Rigorous safety inspection, compliance check, and final project handover.",
      Icon: CheckSquare,
    },
  ];

  // Fix: Radius reduced slightly so the stroke doesn't clip on the edges
  const circleRadius = 36;
  const circleCircumference = 2 * Math.PI * circleRadius;

  return (
    <section className="relative w-full py-20 lg:py-32 bg-[#FAFAFA] overflow-hidden font-sans">
      <div className="max-w-[85rem] mx-auto px-5 lg:px-8 relative z-10">
        <div className="flex flex-col items-center text-center mb-16 lg:mb-24">
          <div className="flex items-center gap-2.5 bg-white border border-black/5 shadow-sm px-4 py-2 rounded-full mb-6">
            <Crosshair
              size={16}
              weight="duotone"
              className="text-primary animate-pulse"
            />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.15em] text-secondary">
              {t("work_process.subtitle", "Operational Workflow")}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-secondary tracking-tight leading-[1.1] mb-5 max-w-3xl">
            {t("work_process.title", "How We Execute")}
          </h2>
          <p className="text-sm sm:text-base text-secondary/60 font-medium leading-relaxed max-w-2xl mx-auto">
            {t(
              "work_process.desc",
              "Watch our operational workflow in action. We transform plans into massive structural realities with absolute precision.",
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 lg:gap-0 relative">
          {steps.map((step, idx) => {
            const isActive = idx === activeStepIndex;
            const isCompleted = idx < activeStepIndex;
            const isLast = idx === steps.length - 1;

            let progress = 0;
            if (isActive) progress = currentStepProgress;
            if (isCompleted) progress = 100;

            const dashOffset =
              circleCircumference - (circleCircumference * progress) / 100;

            return (
              <div
                key={step.id}
                className="relative flex flex-col items-center lg:items-start group"
                dir={isArabic ? "rtl" : "ltr"}
              >
                {!isLast && (
                  <div className="hidden lg:block absolute top-10 ltr:left-[50%] rtl:right-[50%] w-full h-[3px] bg-black/5 rounded-full z-0">
                    <div
                      className={`absolute top-0 ltr:left-0 rtl:right-0 h-full bg-primary rounded-full transition-all ease-linear ${isActive ? "duration-75" : "duration-500"}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                <div className="relative z-10 w-full flex flex-col items-center">
                  <div className="relative w-20 h-20 flex items-center justify-center mb-6 bg-[#FAFAFA] rounded-full">
                    {/* Background Ring - Added viewBox */}
                    <svg
                      viewBox="0 0 80 80"
                      className="absolute inset-0 w-full h-full transform -rotate-90"
                    >
                      <circle
                        cx="40"
                        cy="40"
                        r={circleRadius}
                        className="text-black/5 stroke-current"
                        strokeWidth="4"
                        fill="none"
                      />
                    </svg>

                    {/* Animated Primary Ring - Added viewBox */}
                    <svg
                      viewBox="0 0 80 80"
                      className={`absolute inset-0 w-full h-full transform -rotate-90 ${isArabic ? "scale-x-[-1]" : ""}`}
                    >
                      <circle
                        cx="40"
                        cy="40"
                        r={circleRadius}
                        className={`text-primary stroke-current ${isActive ? "transition-none" : "transition-all duration-500"}`}
                        strokeWidth="4"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={circleCircumference}
                        strokeDashoffset={isCompleted ? 0 : dashOffset}
                      />
                    </svg>

                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center shadow-md transition-all duration-500 z-10 ${
                        isActive
                          ? "bg-primary text-white scale-110 shadow-primary/30"
                          : isCompleted
                            ? "bg-primary/10 text-primary"
                            : "bg-white text-secondary/30"
                      }`}
                    >
                      <step.Icon
                        size={24}
                        weight={isActive || isCompleted ? "fill" : "duotone"}
                      />
                    </div>
                  </div>

                  <div
                    className={`w-full max-w-[280px] lg:max-w-[90%] bg-white rounded-3xl p-6 lg:p-7 text-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] border ${
                      isActive
                        ? "shadow-[0_20px_40px_-15px_rgba(21,145,163,0.2)] border-primary/30 -translate-y-2 scale-[1.02]"
                        : isCompleted
                          ? "shadow-sm border-black/5 opacity-100"
                          : "shadow-sm border-black/5 opacity-50"
                    }`}
                  >
                    <div
                      className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-[9px] font-bold tracking-[0.2em] uppercase mb-4 transition-colors duration-500 ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-gray-50 text-secondary/40"
                      }`}
                    >
                      {t("work_process.step", "STEP")} {step.id}
                    </div>

                    <h3
                      className={`text-lg lg:text-xl font-bold mb-3 transition-colors duration-500 ${
                        isActive ? "text-secondary" : "text-secondary/70"
                      }`}
                    >
                      {step.title}
                    </h3>

                    <p
                      className={`text-[13px] font-medium leading-relaxed transition-colors duration-500 ${
                        isActive ? "text-secondary/70" : "text-secondary/50"
                      }`}
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WorkProcess;
