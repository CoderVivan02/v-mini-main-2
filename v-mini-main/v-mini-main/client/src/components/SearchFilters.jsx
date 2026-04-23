import { Filter, RotateCcw, Search } from "lucide-react";
import { violationStatuses, violationTypes } from "../services/constants";

const SearchFilters = ({ filters, onChange, onClear, onExport }) => (
  <div className="glass-panel rounded-3xl p-5">
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="section-title text-lg font-semibold text-slate-900 dark:text-white">
          Search and Filters
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Narrow the table by vehicle number, status, type, or date range.
        </p>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
        >
          <Filter size={16} />
          Export CSV
        </button>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300/70 bg-white/50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
    </div>

    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      <label className="relative">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
          Search
        </span>
        <Search className="pointer-events-none absolute left-4 top-[42px] text-slate-400" size={18} />
        <input
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
          placeholder="KA01AB1234"
          className="w-full rounded-2xl border border-white/40 bg-white/60 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
        />
      </label>

      <label>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
          Status
        </span>
        <select
          value={filters.status}
          onChange={(event) => onChange("status", event.target.value)}
          className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
        >
          <option value="">All Statuses</option>
          {violationStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
          Violation Type
        </span>
        <select
          value={filters.violationType}
          onChange={(event) => onChange("violationType", event.target.value)}
          className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
        >
          <option value="">All Types</option>
          {violationTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
          Start Date
        </span>
        <input
          type="date"
          value={filters.startDate}
          onChange={(event) => onChange("startDate", event.target.value)}
          className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
        />
      </label>

      <label>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
          End Date
        </span>
        <input
          type="date"
          value={filters.endDate}
          onChange={(event) => onChange("endDate", event.target.value)}
          className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
        />
      </label>
    </div>
  </div>
);

export default SearchFilters;
