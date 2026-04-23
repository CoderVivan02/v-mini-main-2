import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldAlert,
  X
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import useDarkMode from "../hooks/useDarkMode";
import { clearStoredUser, getStoredUser } from "../services/session";
import ThemeToggle from "../components/ThemeToggle";

const navigation = [
  { label: "Overview", href: "#overview", icon: LayoutDashboard },
  { label: "Analytics", href: "#analytics", icon: BarChart3 },
  { label: "Violations", href: "#violations", icon: ShieldAlert },
  { label: "Payments", href: "#payments", icon: CreditCard }
];

const SidebarContent = ({ onNavigate }) => {
  const user = getStoredUser();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useDarkMode();

  const handleLogout = () => {
    clearStoredUser();
    toast.success("Logged out successfully.");
    navigate("/login");
  };

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-8 rounded-[28px] bg-slate-950 p-5 text-slate-100 shadow-glow">
          <p className="font-display text-xs uppercase tracking-[0.35em] text-cyan-300">
            Smart Traffic
          </p>
          <h1 className="section-title mt-4 text-2xl font-semibold">
            Violation Control Center
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Monitor cases, collect fines, export reports, and track repeat offenders.
          </p>
        </div>

        <div className="rounded-[28px] border border-white/30 bg-white/40 p-5 dark:border-slate-800 dark:bg-slate-950/40">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
            Signed in as
          </p>
          <p className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
            {user?.name || "Demo User"}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
        </div>

        <nav className="mt-8 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.label}
                href={item.href}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white/60 dark:text-slate-200 dark:hover:bg-slate-900/60"
              >
                <span className="rounded-xl bg-cyan-500/10 p-2 text-cyan-600 dark:text-cyan-300">
                  <Icon size={16} />
                </span>
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3">
        <ThemeToggle theme={theme} onToggle={toggleTheme} className="w-full justify-center" />
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
};

const AppLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1600px] gap-6">
        <aside className="glass-panel hidden h-[calc(100vh-2rem)] w-[300px] rounded-[32px] p-5 lg:block lg:sticky lg:top-4">
          <SidebarContent />
        </aside>

        <div className="flex-1">
          <div className="glass-panel mb-4 flex items-center justify-between rounded-[28px] px-4 py-3 lg:hidden">
            <div>
              <p className="font-display text-xs uppercase tracking-[0.35em] text-cyan-600 dark:text-cyan-300">
                Smart Traffic
              </p>
              <h2 className="section-title mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                Control Center
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-2xl border border-slate-300/70 p-2 text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              <Menu size={20} />
            </button>
          </div>

          <main>{children}</main>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 p-4 backdrop-blur-sm lg:hidden">
          <div className="glass-panel ml-auto h-full w-full max-w-sm rounded-[32px] p-5">
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl border border-slate-300/70 p-2 text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
