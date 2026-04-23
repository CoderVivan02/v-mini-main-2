const StatCard = ({ icon: Icon, label, value, helper, accent = "cyan" }) => {
  const accentMap = {
    cyan: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300",
    emerald: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    amber: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
    rose: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    indigo: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"
  };

  return (
    <div className="glass-panel rounded-3xl p-5 animate-rise">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="section-title mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        <div className={`rounded-2xl p-3 ${accentMap[accent] || accentMap.cyan}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{helper}</p>
    </div>
  );
};

export default StatCard;
