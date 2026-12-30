import { useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

const REVEAL_MS = 650;

/*
  The starting theme is set by the script in index.html, before first paint.

  Switching themes reveals the new one in a circle that grows out from the
  button until it covers the screen. Browsers without view transitions, and
  visitors who ask for reduced motion, get an instant switch instead.
*/
const ThemeToggle = () => {
  const reduceMotion = useReducedMotion();
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const apply = (next) => {
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Storage can be blocked; the choice then lasts for this visit only
    }
    setDark(next);
  };

  const toggle = (event) => {
    const next = !dark;

    if (!document.startViewTransition || reduceMotion) {
      apply(next);
      return;
    }

    // The circle starts at the centre of the button
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => apply(next));
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: REVEAL_MS,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    });
  };

  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="relative flex shrink-0 items-center justify-center w-11 h-11 overflow-hidden rounded-full border border-slate-200 text-slate-900 cursor-pointer transition-colors duration-300 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-yellow-400"
    >
      {/* The icon turns and swaps: the old one rolls away as the new one rises */}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={dark ? "sun" : "moon"}
          initial={reduceMotion ? false : { y: 18, rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ y: 0, rotate: 0, opacity: 1, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { y: -18, rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
          className="flex"
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
    </button>
  );
};

export default ThemeToggle;
