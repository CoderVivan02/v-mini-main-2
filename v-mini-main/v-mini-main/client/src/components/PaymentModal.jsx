import { useEffect, useState } from "react";
import { ReceiptText, X } from "lucide-react";
import { formatCurrency, paymentMethods } from "../services/constants";

const PaymentModal = ({ open, violation, onClose, onSubmit, submitting }) => {
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0]);

  useEffect(() => {
    if (open) {
      setPaymentMethod(paymentMethods[0]);
    }
  }, [open]);

  if (!open || !violation) {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit({
      violationId: violation._id,
      paymentMethod
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-xl rounded-[32px] p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-sm uppercase tracking-[0.35em] text-emerald-600 dark:text-emerald-300">
              Mock Payment
            </p>
            <h3 className="section-title mt-3 text-2xl font-semibold text-slate-900 dark:text-white">
              Complete fine payment
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This is a demo payment experience. Once submitted, the violation status becomes Paid
              and a PDF receipt is generated.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-300/70 p-2 text-slate-600 transition hover:bg-white dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-6 grid gap-4 rounded-3xl border border-white/30 bg-white/40 p-5 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">Vehicle Number</span>
            <span className="font-display font-semibold text-slate-900 dark:text-white">
              {violation.vehicleNumber}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">Violation</span>
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {violation.violationType}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">Amount Due</span>
            <span className="font-display text-2xl font-semibold text-emerald-600 dark:text-emerald-300">
              {formatCurrency(violation.fineAmount)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-3">
            {paymentMethods.map((method) => (
              <label
                key={method}
                className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 transition ${
                  paymentMethod === method
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-white/30 bg-white/40 dark:border-slate-800 dark:bg-slate-950/40"
                }`}
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{method}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Demo payment path for dashboard showcase.
                  </p>
                </div>
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  className="h-4 w-4 accent-emerald-500"
                />
              </label>
            ))}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-slate-300/70 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <ReceiptText size={16} />
              {submitting ? "Processing..." : "Pay and Generate Receipt"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
