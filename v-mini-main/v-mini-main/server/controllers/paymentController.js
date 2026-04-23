const Payment = require("../models/Payment");
const Violation = require("../models/Violation");
const asyncHandler = require("../utils/asyncHandler");
const { generateReceiptPdf } = require("../utils/receiptGenerator");

const createPayment = asyncHandler(async (req, res) => {
  const { violationId, paymentMethod } = req.body;

  const violation = await Violation.findById(violationId);

  if (!violation) {
    const error = new Error("Violation not found for payment.");
    error.statusCode = 404;
    throw error;
  }

  const existingPayment = await Payment.findOne({ violationId });

  if (existingPayment) {
    const error = new Error("This fine has already been paid.");
    error.statusCode = 400;
    throw error;
  }

  const payment = await Payment.create({
    violationId,
    amount: violation.fineAmount,
    paymentMethod
  });

  const receiptUrl = await generateReceiptPdf({ payment, violation });
  payment.receiptUrl = receiptUrl;
  await payment.save();

  violation.status = "Paid";
  await violation.save();

  const populatedPayment = await Payment.findById(payment._id).populate("violationId").lean();

  res.status(201).json({
    success: true,
    message: "Payment recorded successfully.",
    warning: res.locals.userWarning || null,
    payment: populatedPayment,
    receiptUrl
  });
});

const getPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find().populate("violationId").sort({ paymentDate: -1 }).lean();

  res.json({
    success: true,
    warning: res.locals.userWarning || null,
    payments
  });
});

module.exports = { createPayment, getPayments };
