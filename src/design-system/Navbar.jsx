import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { motion, AnimatePresence, useScroll } from "framer-motion";
import logo from "../assets/Logo/logo.webp";
import ThemeToggle from "./ThemeToggle";

/* A real button, so it works with a keyboard and screen readers */
const NavItem = React.memo(({ label, active, onClick }) => (
  <motion.li whileHover={{ y: -1 }} className="relative">
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "location" : undefined}
      className={`w-full cursor-pointer whitespace-nowrap min-h-[44px] px-3 py-3 rounded-full text-sm font-medium transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-yellow-400 ${
        active ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
      }`}
    >
      {label}
    </button>
    <motion.span
      aria-hidden="true"
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-x-0 inset-y-1.5 -z-10 rounded-full bg-yellow-400/30"
    />
  </motion.li>
));

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef(null);

  const { scrollYProgress } = useScroll();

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

  // The active item is the last section whose top has passed under the header
  useEffect(() => {
    const update = () => {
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
      {/* How far through the page the visitor is */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="absolute top-0 inset-x-0 h-1 origin-left bg-yellow-500"
      />
      <div className="mx-auto mt-4 sm:mt-6 max-w-7xl px-2">
        <nav
          aria-label="Primary"
          className={`
            flex items-center justify-between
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
                onClick={() => {
                  setActiveId(item.path);
                  scrollToSection(item.path);
                  onNavClick();
                }}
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
                    onClick={() => {
                      setActiveId(item.path);
                      scrollToSection(item.path);
                      onNavClick();
                    }}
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
