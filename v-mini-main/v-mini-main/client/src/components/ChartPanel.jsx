const ChartPanel = ({ title, subtitle, children }) => (
  <div className="glass-panel rounded-3xl p-5 animate-rise">
    <div className="mb-5">
      <h3 className="section-title text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
    <div className="h-[280px]">{children}</div>
  </div>
);

export default ChartPanel;
