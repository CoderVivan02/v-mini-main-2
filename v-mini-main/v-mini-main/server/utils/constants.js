const FINE_RULES = {
  "No Helmet": 500,
  "Signal Jump": 1000,
  Overspeed: 1500,
  Parking: 700
};

const VIOLATION_TYPES = Object.keys(FINE_RULES);
const VIOLATION_STATUSES = ["Pending", "Paid"];
const PAYMENT_METHODS = ["UPI", "Credit/Debit Card", "Net Banking", "Cash"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VEHICLE_NUMBER_REGEX = /^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}$/i;

const normalizeVehicleNumber = (value = "") =>
  value.toUpperCase().replace(/[\s-]/g, "");

const isValidVehicleNumber = (value = "") =>
  VEHICLE_NUMBER_REGEX.test(normalizeVehicleNumber(value));

const isValidEmail = (value = "") => EMAIL_REGEX.test(value.trim());

const getFineAmount = (violationType) => FINE_RULES[violationType] || 0;

module.exports = {
  EMAIL_REGEX,
  FINE_RULES,
  PAYMENT_METHODS,
  VEHICLE_NUMBER_REGEX,
  VIOLATION_STATUSES,
  VIOLATION_TYPES,
  getFineAmount,
  isValidEmail,
  isValidVehicleNumber,
  normalizeVehicleNumber
};
