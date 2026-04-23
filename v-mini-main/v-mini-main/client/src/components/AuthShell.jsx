import { ShieldCheck, Siren, TrafficCone } from "lucide-react";
import { Link } from "react-router-dom";
import useDarkMode from "../hooks/useDarkMode";
import ThemeToggle from "./ThemeToggle";

const sideCards = [
  {
    icon: TrafficCone,
    title: "Violation Intelligence",
    description: "Track vehicle incidents, automate fine mapping, and surface repeat offenders instantly."
  },
  {
    icon: ShieldCheck,
    title: "Middleware Ready",
    description: "Custom logging, validation, pseudo user checks, and centralized error handling."
  },
  {
    icon: Siren,
    title: "Analytics First",
    description: "Daily trends, collection health, payment activity, and hotspot-friendly dashboard views."
  }
];

const AuthShell = ({ eyebrow, title, subtitle, alternateLabel, alternateTo, children }) => {
  const { theme, toggleTheme } = useDarkMode();

  return (
    <div className="mesh-bg relative min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      <div className="traffic-orb left-[-120px] top-12 h-72 w-72 bg-cyan-400/30" />
      <div className="traffic-orb right-[-90px] top-1/3 h-64 w-64 bg-orange-400/30" />
      <div className="traffic-orb bottom-[-80px] left-1/4 h-52 w-52 bg-emerald-400/25" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-center gap-8 lg:flex-row lg:items-stretch">
        <section className="flex flex-1 animate-rise flex-col justify-between rounded-[32px] border border-white/30 bg-slate-950 px-6 py-8 text-slate-100 shadow-glow sm:px-8 lg:px-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-sm uppercase tracking-[0.35em] text-cyan-300">
                Smart Traffic
              </p>
              <h1 className="section-title mt-4 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">
                Real-time violation workflows for modern traffic enforcement teams.
              </h1>
            </div>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>

          <div className="mt-10 grid gap-4">
            {sideCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur animate-rise"
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  <div className="mb-3 inline-flex rounded-2xl bg-cyan-400/15 p-3 text-cyan-300">
                    <Icon size={22} />
                  </div>
                  <h2 className="font-display text-lg font-semibold">{card.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{card.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="glass-panel animate-rise rounded-[32px] px-6 py-8 sm:px-8 lg:w-[540px] lg:px-10">
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-sm uppercase tracking-[0.35em] text-cyan-600 dark:text-cyan-300">
                {eyebrow}
              </p>
              <h2 className="section-title mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
                {title}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                {subtitle}
              </p>
            </div>
          </div>

          {children}

          <p className="mt-8 text-center text-sm text-slate-600 dark:text-slate-300">
            {alternateLabel}{" "}
            <Link
              to={alternateTo}
              className="font-semibold text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-300 dark:hover:text-cyan-200"
            >
              Switch here
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default AuthShell;
