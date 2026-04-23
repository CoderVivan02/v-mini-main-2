import { MoonStar, SunMedium } from "lucide-react";

const ThemeToggle = ({ theme, onToggle, className = "" }) => (
  <button
    type="button"
    onClick={onToggle}
    className={`inline-flex items-center gap-2 rounded-full border border-slate-300/70 bg-white/60 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-cyan-300/50 hover:bg-white dark:border-white/20 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/15 ${className}`}
  >
    {theme === "dark" ? <SunMedium size={16} /> : <MoonStar size={16} />}
    <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
  </button>
);

export default ThemeToggle;
