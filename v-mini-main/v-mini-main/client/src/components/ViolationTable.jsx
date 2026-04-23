import { CreditCard, Eye, Pencil, Trash2 } from "lucide-react";
import { formatCurrency, formatDateTime } from "../services/constants";
import Spinner from "./Spinner";

const statusStyles = {
  Pending:
    "border border-amber-400/20 bg-amber-400/10 text-amber-700 dark:text-amber-300",
  Paid: "border border-emerald-400/20 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300"
};

const ViolationTable = ({
  violations,
  loading,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
  onPay
}) => {
  if (loading) {
    return (
      <div className="glass-panel rounded-3xl">
        <Spinner label="Loading violations..." />
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200/70 text-left dark:divide-slate-800">
          <thead className="bg-slate-900/5 dark:bg-slate-900/40">
            <tr className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              <th className="px-5 py-4">Vehicle</th>
              <th className="px-5 py-4">Owner</th>
              <th className="px-5 py-4">Violation</th>
              <th className="px-5 py-4">Fine</th>
              <th className="px-5 py-4">Location</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Issued</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {violations.length === 0 ? (
              <tr>
                <td
                  colSpan="8"
                  className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  No violations match the current filters.
                </td>
              </tr>
            ) : (
              violations.map((violation) => (
                <tr
                  key={violation._id}
                  className={`transition hover:bg-slate-900/5 dark:hover:bg-slate-900/20 ${
                    violation.repeatOffender
                      ? "bg-rose-500/5 dark:bg-rose-500/10"
                      : "bg-transparent"
                  }`}
                >
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-2">
                      <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {violation.vehicleNumber}
                      </span>
                      {violation.repeatOffender && (
                        <span className="inline-flex w-fit rounded-full border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                          Repeat Offender ({violation.violationCount})
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {violation.ownerName}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {violation.violationType}
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(violation.fineAmount)}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {violation.location}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[violation.status]
                      }`}
                    >
                      {violation.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {formatDateTime(violation.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      {violation.imageUrl && (
                        <button
                          type="button"
                          onClick={() => window.open(violation.imageUrl, "_blank", "noopener,noreferrer")}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-300/70 bg-white/60 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200"
                        >
                          <Eye size={14} />
                          Proof
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEdit(violation)}
                        className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-400/20 dark:text-cyan-300"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      {violation.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => onPay(violation)}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-400/20 dark:text-emerald-300"
                        >
                          <CreditCard size={14} />
                          Pay Fine
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDelete(violation)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-400/20 dark:text-rose-300"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-4 border-t border-slate-200/70 px-5 py-4 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Showing page {pagination.page || 1} of {pagination.totalPages || 1} ({pagination.total || 0}{" "}
          records)
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={(pagination.page || 1) <= 1}
            onClick={() => onPageChange((pagination.page || 1) - 1)}
            className="rounded-xl border border-slate-300/70 px-4 py-2 font-semibold text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={(pagination.page || 1) >= (pagination.totalPages || 1)}
            onClick={() => onPageChange((pagination.page || 1) + 1)}
            className="rounded-xl border border-slate-300/70 px-4 py-2 font-semibold text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViolationTable;
