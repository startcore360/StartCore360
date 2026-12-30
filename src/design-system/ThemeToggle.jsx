import { useState } from "react";
import { Moon, Sun } from "lucide-react";

/* The starting theme is set by the script in index.html, before first paint */
const ThemeToggle = () => {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Storage can be blocked; the choice then lasts for this visit only
    }
    setDark(next);
  };

  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="flex shrink-0 items-center justify-center w-11 h-11 rounded-full border border-slate-200 text-slate-900 cursor-pointer hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-yellow-400"
    >
      <Icon className="w-5 h-5" aria-hidden="true" />
    </button>
  );
};

export default ThemeToggle;
