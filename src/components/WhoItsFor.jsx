import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Shapes from "../design-system/Shapes";
import { Drift, Watermark, Rise } from "../design-system/Parallax";
import { Lightbulb, Store, Rocket, User } from "lucide-react";

const PROFILES = [
  {
    tag: "Idea Stage",
    title: "First-Time Founders",
    desc: "You have an idea and need a trusted execution partner.",
    points: [
      "Brand foundation",
      "Website & presence",
      "Launch planning",
      "Ongoing support",
    ],
    icon: Lightbulb,
    tone: "bg-[#ffd94f] text-[#111110]",
  },
  {
    tag: "Business Growth",
    title: "Growing Businesses",
    desc: "Your business needs a stronger digital identity.",
    points: [
      "Brand refresh",
      "Modern website",
      "Content strategy",
      "Social setup",
    ],
    icon: Store,
    tone: "bg-[#ffd94f] text-[#111110]",
  },
  {
    tag: "Product Stage",
    title: "Early-Stage Startups",
    desc: "Your product exists but needs positioning.",
    points: [
      "Brand positioning",
      "Website polish",
      "Investor-ready look",
      "Growth base",
    ],
    icon: Rocket,
    tone: "bg-[#ffd94f] text-[#111110]",
  },
  {
    tag: "Solo Journey",
    title: "Solo Founders",
    desc: "You want one reliable execution partner.",
    points: [
      "Full execution",
      "Single accountability",
      "Design & dev",
      "Long-term support",
    ],
    icon: User,
    tone: "bg-[#ffd94f] text-[#111110]",
  },
];

const WhoItsFor = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <section
      id="who-its-for"
      className="relative pt-20 sm:pt-24 pb-16 px-4 overflow-hidden"
    >

      <Shapes />


      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <Drift distance={16} reserve={false} className="mb-6">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block mb-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-yellow-600">
            Who it's for
          </span>

          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-6">
            Who Start Core 360{" "}
            <span className="accent-word">
              Is Built For
            </span>
          </h2>

          <p className="text-slate-600 text-lg">
            Start Core 360 partners with founders and businesses who want real
            execution, not just services.
          </p>

          <div className="mt-6 flex justify-center">
          </div>
        </div>
        </Drift>

        <Watermark text="Founders" />

        {/* Cards */}
        <div
          className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          {PROFILES.map((p, i) => {
            const Icon = p.icon;
            return (
              <Rise key={i} index={i}>
              <motion.div
                whileHover={
                  !isMobile
                    ? {
                        y: -8,
                        boxShadow: "0 20px 40px -12px rgba(0, 0, 0, 0.08)",
                        transition: { duration: 0.3, ease: "easeOut" },
                      }
                    : {}
                }
                whileTap={isMobile ? { scale: 0.98 } : {}}
                className="
                  group
                  rounded-2xl
                  border border-slate-200
                  glass-card
                  p-6 sm:p-7
                  shadow-sm
                  hover:shadow-xl
                  transition-shadow duration-300
                  relative
                  overflow-hidden
                  h-full
                "
              >
                {/* Card hover effect background */}
                <div className="absolute inset-0 bg-yellow-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${p.tone}`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  <p className="text-sm font-medium text-yellow-600 mb-1">
                    {p.tag}
                  </p>

                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {p.title}
                  </h3>

                  <p className="text-slate-600 text-sm mb-5 leading-relaxed">
                    {p.desc}
                  </p>

                  <ul className="space-y-2 text-sm text-slate-700">
                    {p.points.map((pt, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
              </Rise>
            );
          })}
        </div>

        {/* Mobile hint */}
      </div>
    </section>
  );
};

export default WhoItsFor;
