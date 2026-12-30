import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useReducedMotion,
  animate,
} from "framer-motion";
import logo from "../assets/Logo/logo.webp";
import ThemeToggle from "./ThemeToggle";

/* A real button, so it works with a keyboard and screen readers */
/*
  The highlight is one shared pill per menu (`group`): when the active item
  changes it glides across to the new one, stretching a little as it moves
*/
const HIGHLIGHT_SPRING = { type: "spring", stiffness: 380, damping: 32, mass: 0.8 };

const NavItem = React.memo(({ label, active, onClick, group }) => (
  <motion.li whileHover={{ y: -1 }} className="relative">
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "location" : undefined}
      className={`relative z-10 w-full cursor-pointer whitespace-nowrap min-h-[44px] px-3 py-3 rounded-full text-sm font-medium transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-yellow-400 ${
        active ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
      }`}
    >
      {label}
    </button>
    {active && (
      <motion.span
        aria-hidden="true"
        layoutId={`nav-highlight-${group}`}
        transition={HIGHLIGHT_SPRING}
        className="absolute inset-x-0 inset-y-1.5 rounded-full bg-yellow-400/30 ring-1 ring-yellow-500/25"
      />
    )}
  </motion.li>
));

/*
  How far through the page the visitor is, drawn along the nav's border.
  It starts at the top centre and runs down both sides at once. The line
  behind the moving ends fades away, so the top clears as you go down and
  only a glowing trail follows each end to the bottom. Scrolling back up
  plays the same thing in reverse.
*/
const RADIUS = 15;
const INSET = 1;

/*
  The fading trail: each half is drawn as several faint copies of the
  stretch just behind the moving end, each copy a little longer. Near the
  end they all overlap into a solid line; further back fewer of them reach,
  so the line fades out, and past the longest one there is nothing.
*/
const TRAIL_LAYERS = [1, 2, 3, 4, 5, 6, 7, 8];
const TRAIL_LENGTH = 0.5; // share of each half the trail covers

const RingLayer = ({ d, progress, layer }) => {
  const reach = (TRAIL_LENGTH * layer) / TRAIL_LAYERS.length;
  const pathOffset = useTransform(progress, (v) => Math.max(0, v - reach));
  const pathLength = useTransform(progress, (v) => v - Math.max(0, v - reach));
  return (
    <motion.path
      d={d}
      style={{ pathLength, pathOffset }}
      fill="none"
      className="nav-trail"
      strokeOpacity="0.08"
      strokeWidth="1"
      strokeLinecap="butt"
    />
  );
};

const ScrollRing = ({ progress }) => {
  const svgRef = useRef(null);
  const [size, setSize] = useState(null);
  // Fades in as scrolling begins
  const reveal = useTransform(progress, [0, 0.03], [0, 1]);

  // Only there while the visitor scrolls: it fades in with the first
  // movement and drifts out a moment after they stop, like a scrollbar
  // With reduced motion it simply stays shown, with no fading in and out
  const reduceMotion = useReducedMotion();
  const activity = useMotionValue(reduceMotion ? 1 : 0);
  // True while the welcome lap plays; the scroll trail waits for it, so a
  // refresh that lands part way down the page still shows a clean lap
  const introRunning = useRef(!reduceMotion);
  useEffect(() => {
    if (reduceMotion) {
      activity.set(1);
      return undefined;
    }
    let idle;
    let shown = false;
    const onScroll = () => {
      if (introRunning.current) return;
      if (!shown) {
        shown = true;
        animate(activity, 1, { duration: 0.35, ease: "easeOut" });
      }
      clearTimeout(idle);
      idle = setTimeout(() => {
        shown = false;
        animate(activity, 0, { duration: 0.9, ease: "easeInOut" });
      }, 900);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
    };
  }, [activity, reduceMotion]);

  const opacity = useTransform([reveal, activity], ([a, b]) => a * b);

  // Welcome lap: when the site opens, the trail runs once round the nav,
  // top to bottom, then fades away. Skipped with reduced motion.
  const introProgress = useMotionValue(0);
  // Its fade follows the lap itself: in at the start, out as it closes
  const introOpacity = useTransform(introProgress, [0, 0.06, 0.8, 1], [0, 1, 1, 0]);
  const introPlayed = useRef(false);
  // Only "has a size yet", so later resizes never interrupt the lap
  const measured = size !== null;
  useEffect(() => {
    if (!measured || introPlayed.current || reduceMotion) return;
    introPlayed.current = true;
    const ease = [0.65, 0, 0.35, 1];
    const runs = [
      animate(introProgress, 1, {
        delay: 0.5,
        duration: 2.2,
        ease,
        onComplete: () => (introRunning.current = false),
      }),
    ];
    return () => {
      // Interrupted before it finished: reset, so it can play again cleanly
      runs.forEach((run) => run.stop());
      if (introProgress.get() < 1) {
        introPlayed.current = false;
        introProgress.set(0);
      }
    };
  }, [measured, reduceMotion, introProgress]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  // One half of the border, from the top centre round to the bottom centre
  const half = (side) => {
    if (!size) return "";
    const { w, h } = size;
    const r = Math.min(RADIUS, (h - INSET * 2) / 2);
    const mid = w / 2;
    const top = INSET;
    const bottom = h - INSET;
    const edge = side === "right" ? w - INSET : INSET;
    const dir = side === "right" ? 1 : -1;
    const sweep = side === "right" ? 1 : 0;
    return [
      `M ${mid} ${top}`,
      `H ${edge - dir * r}`,
      `A ${r} ${r} 0 0 ${sweep} ${edge} ${top + r}`,
      `V ${bottom - r}`,
      `A ${r} ${r} 0 0 ${sweep} ${edge - dir * r} ${bottom}`,
      `H ${mid}`,
    ].join(" ");
  };

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)] overflow-visible"
    >
      {size && (
        <motion.g style={{ opacity }}>
          {["left", "right"].map((side) =>
            TRAIL_LAYERS.map((layer) => (
              <RingLayer
                key={`${side}-${layer}`}
                d={half(side)}
                progress={progress}
                layer={layer}
              />
            ))
          )}
        </motion.g>
      )}
      {size && !reduceMotion && (
        <motion.g style={{ opacity: introOpacity }}>
          {["left", "right"].map((side) =>
            TRAIL_LAYERS.map((layer) => (
              <RingLayer
                key={`intro-${side}-${layer}`}
                d={half(side)}
                progress={introProgress}
                layer={layer}
              />
            ))
          )}
        </motion.g>
      )}
    </svg>
  );
};

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef(null);

  const { scrollYProgress } = useScroll();
  // A soft spring, so the trail glides and catches up gently after a fast
  // scroll. With reduced motion it follows the scroll directly instead.
  const reduceMotion = useReducedMotion();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.6,
    restDelta: 0.0005,
  });
  const progress = reduceMotion ? scrollYProgress : smoothProgress;

  const navItems = useMemo(
    () => [
      { label: "Home", path: "home" },
      { label: "What we do", path: "how-it-works" },
      { label: "Who It's For", path: "who-its-for" },
      { label: "Services", path: "services" },
      { label: "Contact us", path: "contact" },
    ],
    []
  );

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      const currentY = window.scrollY;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(currentY > 10);

          ticking = false;
        });

        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false);
      if (e.key === "Tab" && menuRef.current) {
        const focusables = menuRef.current.querySelectorAll(
          'a,button'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    menuRef.current?.querySelector("button")?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  const onNavClick = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const yOffset = -10;
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;

    window.scrollTo({
      top: y,
      behavior: "smooth",
    });
  }, []);

  const [activeId, setActiveId] = useState("home");

  // After a click, hold the highlight on the chosen item while the page
  // scrolls there, so it glides straight across instead of stepping
  // through every section in between
  const clickLock = useRef(null);
  const selectItem = useCallback(
    (path) => {
      setActiveId(path);
      clearTimeout(clickLock.current);
      clickLock.current = setTimeout(() => (clickLock.current = null), 1000);
      scrollToSection(path);
      setIsMenuOpen(false);
    },
    [scrollToSection]
  );

  // The active item is the last section whose top has passed under the header
  useEffect(() => {
    const update = () => {
      if (clickLock.current) {
        // Keep the lock while the smooth scroll is still moving
        clearTimeout(clickLock.current);
        clickLock.current = setTimeout(() => (clickLock.current = null), 150);
        return;
      }
      let current = navItems[0].path;
      for (const { path } of navItems) {
        const section = document.getElementById(path);
        if (section && section.getBoundingClientRect().top <= 160) {
          current = path;
        }
      }
      setActiveId(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [navItems]);

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed top-0 left-0 z-50 w-full"
    >
      <div className="mx-auto mt-4 sm:mt-6 max-w-7xl px-2">
        <nav
          aria-label="Primary"
          className={`
            relative flex items-center justify-between
            rounded-2xl
            backdrop-blur-md
            border
            px-3 py-2.5 md:px-6 md:py-3
            transition-all duration-300
            ${
              isScrolled
                ? "bg-white/95 border-slate-200 shadow-lg"
                : "bg-white/80 border-slate-200/70 shadow-sm"
            }
          `}
        >
          <ScrollRing progress={progress} />
          <motion.a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 cursor-pointer rounded-full focus-visible:ring-4 focus-visible:ring-yellow-400"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <img
              src={logo}
              alt=""
              width="40"
              height="40"
              loading="eager"
              decoding="async"
              className="h-10 w-10 rounded-full bg-[#fff] select-none"
            />

            <p className="whitespace-nowrap text-sm md:text-base font-semibold text-slate-900">
              Start Core 360
            </p>
          </motion.a>

          <ul className="hidden lg:flex items-center gap-4 xl:gap-6">
            {navItems.map((item) => (
              <NavItem
                key={item.path}
                label={item.label}
                active={activeId === item.path}
                group="desktop"
                onClick={() => selectItem(item.path)}
              />
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => scrollToSection("contact")}
              className="
                hidden sm:block whitespace-nowrap
                group relative overflow-hidden 
                rounded-full bg-[#ffd94f] hover:bg-[#f7c92b]
                px-5 py-2.5 min-h-[44px] 
                text-sm font-semibold text-[#111110]
                shadow-premium-lg
                transition-all duration-300
                glow-button
              "
            >
              <span className="relative z-10">Get Started</span>
            </motion.button>

            <button
              className="lg:hidden flex flex-col gap-[3px] p-3 min-h-[44px]"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              <motion.span
                animate={{
                  rotate: isMenuOpen ? 45 : 0,
                  y: isMenuOpen ? 5 : 0,
                }}
                className="h-[2px] w-5 bg-slate-900 rounded-full"
              />
              <motion.span
                animate={{ opacity: isMenuOpen ? 0 : 1 }}
                className="h-[2px] w-5 bg-slate-900 rounded-full"
              />
              <motion.span
                animate={{
                  rotate: isMenuOpen ? -45 : 0,
                  y: isMenuOpen ? -5 : 0,
                }}
                className="h-[2px] w-5 bg-slate-900 rounded-full"
              />
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="
                lg:hidden
                fixed left-1/2 top-[88px]
                w-[92%]
                -translate-x-1/2
                rounded-2xl
                bg-white/95
                backdrop-blur-xl
                border border-slate-200/60
                shadow-premium-2xl
              "
            >
              <ul className="flex flex-col divide-y divide-slate-100">
                {navItems.map((item) => (
                  <NavItem
                    key={item.path}
                    label={item.label}
                    active={activeId === item.path}
                    group="mobile"
                    onClick={() => selectItem(item.path)}
                  />
                ))}
              </ul>

              <div className="px-6 py-4">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    scrollToSection("contact");
                    onNavClick();
                  }}
                  className="
                    w-full min-h-[44px] 
                    rounded-full 
                    bg-[#ffd94f]
                    text-sm font-semibold text-[#111110]
                    shadow-premium-lg
                    glow-button
                  "
                >
                  Get Started
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Navbar;
