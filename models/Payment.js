const mongoose = require("mongoose");
const { PAYMENT_METHODS } = require("../utils/constants");

const paymentSchema = new mongoose.Schema(
  {
    violationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Violation",
      required: true,
      unique: true
    },
    amount: {
      type: Number,
      required: true
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: PAYMENT_METHODS
    },
    paymentDate: {
      type: Date,
      default: Date.now
    },
    receiptUrl: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Payment", paymentSchema);
