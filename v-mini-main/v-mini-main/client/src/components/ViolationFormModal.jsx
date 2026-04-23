import { useEffect, useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { fineRules, formatCurrency, toDateTimeLocalValue, violationStatuses, violationTypes } from "../services/constants";

const createInitialState = (violation) => ({
  vehicleNumber: violation?.vehicleNumber || "",
  ownerName: violation?.ownerName || "",
  violationType: violation?.violationType || violationTypes[0],
  location: violation?.location || "",
  status: violation?.status || "Pending",
  createdAt: toDateTimeLocalValue(violation?.createdAt),
  image: null
});

const ViolationFormModal = ({ open, onClose, onSubmit, initialData, submitting }) => {
  const [formValues, setFormValues] = useState(createInitialState(initialData));

  useEffect(() => {
    if (open) {
      setFormValues(createInitialState(initialData));
    }
  }, [initialData, open]);

  if (!open) {
    return null;
  }

  const fineAmount = fineRules[formValues.violationType] || 0;

  const handleChange = (field, value) => {
    setFormValues((currentValues) => ({
      ...currentValues,
      [field]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = new FormData();
    payload.append("vehicleNumber", formValues.vehicleNumber);
    payload.append("ownerName", formValues.ownerName);
    payload.append("violationType", formValues.violationType);
    payload.append("location", formValues.location);
    payload.append("status", formValues.status);
    payload.append("createdAt", formValues.createdAt);

    if (formValues.image) {
      payload.append("image", formValues.image);
    }

    await onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-2xl rounded-[32px] p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-sm uppercase tracking-[0.35em] text-cyan-600 dark:text-cyan-300">
              {initialData ? "Update Case" : "New Case"}
            </p>
            <h3 className="section-title mt-3 text-2xl font-semibold text-slate-900 dark:text-white">
              {initialData ? "Edit violation details" : "Add a new traffic violation"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-300/70 p-2 text-slate-600 transition hover:bg-white dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="md:col-span-1">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Vehicle Number
            </span>
            <input
              required
              value={formValues.vehicleNumber}
              onChange={(event) => handleChange("vehicleNumber", event.target.value.toUpperCase())}
              placeholder="KA01AB1234"
              className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            />
          </label>

          <label className="md:col-span-1">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Owner Name
            </span>
            <input
              required
              value={formValues.ownerName}
              onChange={(event) => handleChange("ownerName", event.target.value)}
              placeholder="Enter owner name"
              className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Violation Type
            </span>
            <select
              value={formValues.violationType}
              onChange={(event) => handleChange("violationType", event.target.value)}
              className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            >
              {violationTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Fine Amount
            </span>
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              Auto-calculated: {formatCurrency(fineAmount)}
            </div>
          </label>

          <label>
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Location
            </span>
            <input
              required
              value={formValues.location}
              onChange={(event) => handleChange("location", event.target.value)}
              placeholder="Jayanagar 4th Block"
              className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Status
            </span>
            <select
              value={formValues.status}
              onChange={(event) => handleChange("status", event.target.value)}
              className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            >
              {violationStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-1">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Date and Time
            </span>
            <input
              type="datetime-local"
              value={formValues.createdAt}
              onChange={(event) => handleChange("createdAt", event.target.value)}
              className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            />
          </label>

          <div className="md:col-span-1">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Image Proof
            </span>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-cyan-400/40 bg-cyan-400/5 px-4 py-3 text-sm text-slate-600 transition hover:bg-cyan-400/10 dark:text-slate-300">
              <UploadCloud size={18} className="text-cyan-500" />
              <span>{formValues.image ? formValues.image.name : "Upload proof image"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => handleChange("image", event.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="md:col-span-2 flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-slate-300/70 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              {submitting ? "Saving..." : initialData ? "Update Violation" : "Create Violation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ViolationFormModal;
