const mongoose = require("mongoose");
const {
  VIOLATION_STATUSES,
  VIOLATION_TYPES,
  normalizeVehicleNumber
} = require("../utils/constants");

const violationSchema = new mongoose.Schema(
  {
    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    ownerName: {
      type: String,
      required: true,
      trim: true
    },
    violationType: {
      type: String,
      required: true,
      enum: VIOLATION_TYPES
    },
    fineAmount: {
      type: Number,
      required: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    imageUrl: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: VIOLATION_STATUSES,
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

violationSchema.pre("save", function normalizeVehicle(next) {
  this.vehicleNumber = normalizeVehicleNumber(this.vehicleNumber);
  next();
});

module.exports = mongoose.model("Violation", violationSchema);
