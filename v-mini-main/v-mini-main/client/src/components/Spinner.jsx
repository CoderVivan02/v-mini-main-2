const Spinner = ({ label = "Loading..." }) => (
  <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-500 dark:text-slate-400">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-500" />
    <span>{label}</span>
  </div>
);

export default Spinner;
