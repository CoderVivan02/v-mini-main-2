const {
  PAYMENT_METHODS,
  VIOLATION_STATUSES,
  VIOLATION_TYPES,
  isValidEmail,
  isValidVehicleNumber,
  normalizeVehicleNumber
} = require("../utils/constants");

const createValidationError = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const validateRequiredFields = (fields) => (req, res, next) => {
  const missingFields = fields.filter((field) => !String(req.body?.[field] || "").trim());

  if (missingFields.length > 0) {
    return next(createValidationError(`Missing required fields: ${missingFields.join(", ")}`));
  }

  next();
};

const validateEmailField = (field = "email") => (req, res, next) => {
  const email = req.body?.[field];

  if (email && !isValidEmail(email)) {
    return next(createValidationError("Please provide a valid email address."));
  }

  next();
};

const validateVehicleField = (field = "vehicleNumber") => (req, res, next) => {
  const vehicleNumber = req.body?.[field];

  if (vehicleNumber && !isValidVehicleNumber(vehicleNumber)) {
    return next(
      createValidationError(
        "Vehicle number format is invalid. Use an Indian registration format such as KA01AB1234."
      )
    );
  }

  if (vehicleNumber) {
    req.body[field] = normalizeVehicleNumber(vehicleNumber);
  }

  next();
};

const validateViolationType = (field = "violationType") => (req, res, next) => {
  const violationType = req.body?.[field];

  if (violationType && !VIOLATION_TYPES.includes(violationType)) {
    return next(createValidationError("Violation type is not supported."));
  }

  next();
};

const validateStatus = (field = "status") => (req, res, next) => {
  const status = req.body?.[field];

  if (status && !VIOLATION_STATUSES.includes(status)) {
    return next(createValidationError("Status must be either Pending or Paid."));
  }

  next();
};

const validatePaymentMethod = (field = "paymentMethod") => (req, res, next) => {
  const paymentMethod = req.body?.[field];

  if (paymentMethod && !PAYMENT_METHODS.includes(paymentMethod)) {
    return next(createValidationError("Payment method is not supported."));
  }

  next();
};

module.exports = {
  createValidationError,
  validateEmailField,
  validatePaymentMethod,
  validateRequiredFields,
  validateStatus,
  validateVehicleField,
  validateViolationType
};
