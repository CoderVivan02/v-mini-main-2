const express = require("express");
const { createPayment, getPayments } = require("../controllers/paymentController");
const {
  validatePaymentMethod,
  validateRequiredFields
} = require("../middleware/validationMiddleware");

const router = express.Router();

router.post(
  "/payments",
  validateRequiredFields(["violationId", "paymentMethod"]),
  validatePaymentMethod("paymentMethod"),
  createPayment
);
router.get("/payments", getPayments);

module.exports = router;
