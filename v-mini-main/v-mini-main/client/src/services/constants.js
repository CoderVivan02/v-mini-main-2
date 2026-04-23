export const fineRules = {
  "No Helmet": 500,
  "Signal Jump": 1000,
  Overspeed: 1500,
  Parking: 700
};

export const violationTypes = Object.keys(fineRules);
export const violationStatuses = ["Pending", "Paid"];
export const paymentMethods = ["UPI", "Credit/Debit Card", "Net Banking", "Cash"];

export const formatCurrency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);

export const formatDateTime = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));

export const toDateTimeLocalValue = (value) => {
  if (!value) {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  }

  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};
