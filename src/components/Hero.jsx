import React, { useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import Shapes from "../design-system/Shapes";

const words = ["Build", "Design", "Launch", "Scale", "Grow"];

function Hero() {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % words.length);
    }, 3550);

    return () => clearInterval(interval);
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const yOffset = -120;
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;

    window.scrollTo({
      top: y,
      behavior: "smooth",
    });
  };

  // Layers move at different speeds as the page scrolls away from the hero
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  // The same soft spring as the other parallax, so the drift glides
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 110,
    damping: 28,
    mass: 0.4,
    restDelta: 0.5,
  });
  const layer = (shift) => [0, reduceMotion ? 0 : shift];
  const contentY = useTransform(smoothScrollY, [0, 900], layer(90));

  // -0.5 to 0.5 across the screen, eased so the movement feels weighted
  const pointerX = useSpring(useMotionValue(0), { stiffness: 80, damping: 20 });
  const pointerY = useSpring(useMotionValue(0), { stiffness: 80, damping: 20 });
  const headX = useTransform(pointerX, (v) => v * 28);
  const headY = useTransform(pointerY, (v) => v * 18);
  const textX = useTransform(pointerX, (v) => v * 14);
  const textY = useTransform(pointerY, (v) => v * 9);
  const actionX = useTransform(pointerX, (v) => v * -12);
  const actionY = useTransform(pointerY, (v) => v * -8);

  const followPointer = (event) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    pointerX.set(event.clientX / window.innerWidth - 0.5);
    pointerY.set(event.clientY / window.innerHeight - 0.5);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.4, 0, 0.2, 1],
      },
    },
  };

  const badgeVariants = {
    hidden: { opacity: 0, scale: 0.8, y: -20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.34, 1.56, 0.64, 1],
      },
    },
  };

  const featureVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.8 + i * 0.1,
        duration: 0.5,
        ease: [0.4, 0, 0.2, 1],
      },
    }),
  };

  const features = [
    {
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      ),
      title: "End-to-End Execution",
      color: "#eab308",
      subtitle: "From idea to launch",
    },
    {
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      ),
      title: "Fast Delivery",
      color: "#eab308",
      subtitle: "Rapid launch",
    },
    {
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      ),
      title: "Long-Term Partner",
      color: "#eab308",
      subtitle: "We grow with you",
    },
  ];

  return (
    <section
      id="home"
      onPointerMove={followPointer}
      className="
        relative
        min-h-[100svh]
        pt-24 sm:pt-28
        pb-24 sm:pb-28
        flex
        items-center
        justify-center
        px-4
        overflow-hidden
      "
    >
      {/* Premium Ambient Glow Effects */}
      <Shapes />

      <motion.div
        style={{ y: contentY }}
        className="relative z-10 max-w-5xl mx-auto text-center"
        variants={containerVariants}
        initial={false}
        animate="visible"
      >
        <motion.div variants={badgeVariants} className="mb-8"></motion.div>
        {/* Main Heading with Enhanced Word Animation */}
        <motion.div style={{ x: headX, y: headY }}>
        <motion.h1
          variants={itemVariants}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-slate-900 leading-[1.1] mb-8 heading-display"
        >
          <span className="inline-flex items-baseline gap-3">
            <span>We</span>
            {/* Read out in place of the rotating word */}
            <span className="sr-only">build</span>
            <span
              className="relative inline-flex items-baseline"
              aria-hidden="true"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentWordIndex}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                  className="
                    
                    inline-block min-w-[120px] sm:min-w-[255px]
                  "
                >
                  <span className="accent-word">
                    {words[currentWordIndex]
                      .split("")
                      .map((letter, i) => (
                        <span
                          key={i}
                          className="hero-letter"
                          style={{ animationDelay: `${i * 45}ms` }}
                        >
                          {letter}
                        </span>
                      ))}
                  </span>
                </motion.span>
              </AnimatePresence>
            </span>
          </span>

          <span className="block mt-3">
            Startups with{" "}
            <span className="relative inline-block">
              <span className="hero-flow">360° Support</span>
            </span>
          </span>
        </motion.h1>
        </motion.div>
        {/* Subtitle with refined typography */}
        <motion.div style={{ x: textX, y: textY }}>
        <motion.p
          variants={itemVariants}
          className="text-base sm:text-lg md:text-xl text-slate-600 leading-relaxed mb-14 max-w-3xl mx-auto text-body"
        >
          From brand identity to website development and launch, we help
          founders turn ideas into complete, professional, and scalable
          startups.
        </motion.p>
        </motion.div>
        {/* Enhanced CTA Buttons */}
        <motion.div style={{ x: actionX, y: actionY }}>
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => scrollToSection("contact")}
            className="
              group relative overflow-hidden 
              rounded-full bg-[#ffd94f] hover:bg-[#f7c92b] 
              px-8 py-4 text-lg font-semibold text-[#111110] 
              shadow-premium-xl
              transition-all duration-300
              glow-button hero-shine
            "
          >
            <span className="relative z-10 flex items-center gap-2">
              Start Your Startup
            </span>
            <span className="absolute inset-0 bg-yellow-400/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => scrollToSection("how-it-works")}
            className="
              rounded-full 
              border-2 border-slate-200 
              bg-white/80 backdrop-blur-sm
              px-8 py-4 text-lg font-semibold text-slate-700 
              transition-all duration-300
              hover:border-slate-300 hover:bg-white/50
              hover:shadow-premium-lg
            "
          >
            View Our Process
          </motion.button>
        </motion.div>
        </motion.div>
        {/* Enhanced Feature Pills */}
        <div className="mt-12 sm:mt-20">
          <div className="grid grid-cols-3 sm:flex sm:flex-row items-start justify-center gap-4 sm:gap-12 text-slate-600">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={featureVariants}
                initial="hidden"
                animate="visible"
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className="
                  flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1.5 sm:gap-3 
                  cursor-default
                  pt-3 sm:min-w-[180px]
                  transition-all duration-300
                  
                "
              >
                <div
                  style={{ animationDelay: `${i * 0.4}s` }}
                  className="
                  hero-float
                  w-10 h-10 sm:w-12 sm:h-12 
                  rounded-full bg-[#ffd94f]
                  flex items-center justify-center 
                  shadow-sm
                  transition-transform duration-300
                  group-hover:scale-110
                "
                >
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6"
                    style={{ color: "#111110" }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {feature.icon}
                  </svg>
                </div>

                <div>
                  <p className="text-[11px] sm:text-sm font-semibold text-slate-900 leading-tight">
                    {feature.title}
                  </p>
                  <p className="text-[9px] sm:text-xs text-slate-500">
                    {feature.subtitle}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default Hero;
