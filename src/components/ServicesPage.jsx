import React from "react";
import { motion } from "framer-motion";
import Shapes from "../design-system/Shapes";
import { Watermark, Rise, Drift } from "../design-system/Parallax";
import { Lightbulb, Store, Rocket } from "lucide-react";
import ServiceCards from "./ServiceCards";

/* =========================================
   MAIN PAGE COMPONENT
   ========================================= */
const ServicesPage = () => {
  return (
    <div
      id="services"
      className="min-h-screen font-sans selection:bg-yellow-200"
    >
      <PageHero />

      <ServiceCards />

      <CombinedServicesSummary />
    </div>
  );
};

/* =========================================
   HERO SECTION
   ========================================= */
const PageHero = () => {
  return (
    <section
      className="pt-20 pb-10 px-6 sm:px-8 relative overflow-hidden"
    >
      {/* Floating shapes on two depths behind the heading */}
      <Shapes />

      {/* The heading scrolls a little slower than the page, so it sits deeper */}
      <Drift distance={-40} reserve={false} className="relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        className="max-w-5xl mx-auto text-center relative z-10"
      >
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="inline-block mb-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-yellow-600"
        >
          End-to-end execution
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 mb-8 leading-tight heading-display"
        >
          Services Designed to <br className="hidden md:block" />
          <span className="text-slate-900">Build and Launch Properly</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-4 leading-relaxed text-body"
        >
          We don't sell disconnected tasks. We combine these services based on
          your stage to ensure your startup looks professional and trustworthy
          from day one.
        </motion.p>
      </motion.div>
      </Drift>
    </section>
  );
};

/* =========================================
   SUMMARY / COMBINATION SECTION
   ========================================= */
const CombinedServicesSummary = () => {
  const scenarios = [
    {
      title: "Idea Stage",
      icon: Lightbulb,
      tone: "bg-[#ffd94f] text-[#111110]",
      desc: "Branding → Website → Launch",
      detail:
        "We take your raw idea and transform it into a credible, launch-ready startup foundation.",
    },
    {
      title: "Going Online",
      icon: Store,
      tone: "bg-[#ffd94f] text-[#111110]",
      desc: "Refresh → Website → Setup",
      detail:
        "We modernize your business identity and bring it online with professional clarity.",
    },
    {
      title: "Scale Up",
      icon: Rocket,
      tone: "bg-[#ffd94f] text-[#111110]",
      desc: "UI/UX → Content → Growth",
      detail:
        "We refine your product presence and prepare your brand for serious growth.",
    },
  ];

  return (
    <section className="relative overflow-hidden pt-20 pb-4 px-6 bg-slate-50/70 border-y border-slate-100">
      <div className="relative z-10 max-w-6xl mx-auto text-center">
        <Shapes />

        {/* Header */}
        <h2
          className="text-3xl sm:text-4xl font-black text-slate-900 mb-6 heading-section"
        >
          Combined for{" "}
          <span className="accent-word">
            Real Impact
          </span>
        </h2>

        <p
          className="text-slate-600 mb-6 max-w-2xl mx-auto text-body leading-relaxed"
        >
          Our services are not sold separately. They are combined strategically
          based on your stage to produce real business outcomes — not just good
          looking deliverables.
        </p>

        {/* Cards */}
        <Watermark text="Impact" />

        <div className="relative z-10 grid sm:grid-cols-3 gap-8">
          {scenarios.map((s, i) => {
            const Icon = s.icon;
            return (
              <Rise key={i} index={i}>
              <motion.div
                whileHover={{ y: -6, scale: 1.02 }}
                className={`
                  relative
                  p-10 rounded-3xl 
                  glass-card
                  border border-slate-200
                  shadow-premium-md
                  hover:shadow-premium-xl
                  transition-shadow duration-300
                  text-left
                  overflow-hidden
                  h-full
                `}
              >

                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${s.tone}`}>
                  <Icon className="w-6 h-6" />
                </div>

                {/* Title */}
                <h3 className="font-bold text-slate-900 mb-2 text-lg">
                  {s.title}
                </h3>

                {/* Flow */}
                <p className="text-sm font-semibold text-slate-700 mb-3">
                  {s.desc}
                </p>

                {/* Detail */}
                <p className="text-sm text-slate-600 leading-relaxed">
                  {s.detail}
                </p>

                {/* Bottom accent */}
              </motion.div>
              </Rise>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesPage;
