import { AlertTriangle, MapPin } from "lucide-react";
import { formatCurrency, formatDateTime } from "../services/constants";

const RecentViolations = ({ violations = [] }) => (
  <div className="glass-panel rounded-3xl p-5 animate-rise">
    <div className="mb-5">
      <h3 className="section-title text-lg font-semibold text-slate-900 dark:text-white">
        Recent Violations
      </h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Latest enforcement activity across the system.
      </p>
    </div>

    <div className="space-y-3">
      {violations.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300/70 px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No recent violations available yet.
        </p>
      ) : (
        violations.map((violation) => (
          <div
            key={violation._id}
            className="rounded-2xl border border-white/30 bg-white/40 p-4 dark:border-slate-800 dark:bg-slate-950/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display font-semibold text-slate-900 dark:text-white">
                  {violation.vehicleNumber}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {violation.ownerName}
                </p>
              </div>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  violation.repeatOffender
                    ? "border border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                    : "border border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300"
                }`}
              >
                {violation.repeatOffender ? "Repeat Offender" : violation.status}
              </span>
            </div>

            <div className="mt-4 grid gap-2 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <AlertTriangle size={15} className="text-orange-500" />
                <span>{violation.violationType}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={15} className="text-cyan-500" />
                <span>{violation.location}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatCurrency(violation.fineAmount)}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {formatDateTime(violation.createdAt)}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);

export default RecentViolations;
