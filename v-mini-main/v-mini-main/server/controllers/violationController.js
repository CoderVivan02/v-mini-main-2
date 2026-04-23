const fs = require("fs");
const path = require("path");
const Payment = require("../models/Payment");
const Violation = require("../models/Violation");
const asyncHandler = require("../utils/asyncHandler");
const { createValidationError } = require("../middleware/validationMiddleware");
const { buildViolationsCsv } = require("../utils/csvExporter");
const { getFineAmount, normalizeVehicleNumber } = require("../utils/constants");

const deleteLocalAsset = (assetUrl) => {
  if (!assetUrl) {
    return;
  }

  const relativeAssetPath = assetUrl.replace(/^\/+/, "");
  const absoluteAssetPath = path.join(__dirname, "..", relativeAssetPath);

  if (fs.existsSync(absoluteAssetPath)) {
    fs.unlinkSync(absoluteAssetPath);
  }
};

const buildViolationFilters = (query = {}) => {
  const filters = {};
  const { search, status, violationType, startDate, endDate } = query;

  if (search) {
    filters.vehicleNumber = {
      $regex: normalizeVehicleNumber(search),
      $options: "i"
    };
  }

  if (status) {
    filters.status = status;
  }

  if (violationType) {
    filters.violationType = violationType;
  }

  if (startDate || endDate) {
    filters.createdAt = {};

    if (startDate) {
      filters.createdAt.$gte = new Date(startDate);
    }

    if (endDate) {
      const inclusiveEndDate = new Date(endDate);
      inclusiveEndDate.setHours(23, 59, 59, 999);
      filters.createdAt.$lte = inclusiveEndDate;
    }
  }

  return filters;
};

const attachRepeatOffenderFlags = async (violations = []) => {
  if (violations.length === 0) {
    return [];
  }

  const vehicleNumbers = [...new Set(violations.map((violation) => violation.vehicleNumber))];
  const counts = await Violation.aggregate([
    { $match: { vehicleNumber: { $in: vehicleNumbers } } },
    {
      $group: {
        _id: "$vehicleNumber",
        count: { $sum: 1 }
      }
    }
  ]);

  const countMap = counts.reduce((accumulator, item) => {
    accumulator[item._id] = item.count;
    return accumulator;
  }, {});

  return violations.map((violation) => ({
    ...violation,
    violationCount: countMap[violation.vehicleNumber] || 1,
    repeatOffender: (countMap[violation.vehicleNumber] || 0) > 3
  }));
};

const createViolation = asyncHandler(async (req, res) => {
  const { vehicleNumber, ownerName, violationType, location, status, createdAt } = req.body;

  if (!getFineAmount(violationType)) {
    throw createValidationError("Invalid violation type or unable to calculate fine.");
  }

  const violation = await Violation.create({
    vehicleNumber,
    ownerName: (ownerName || "").trim(),
    violationType,
    fineAmount: getFineAmount(violationType),
    location: (location || "").trim(),
    imageUrl: req.file ? `/uploads/${req.file.filename}` : "",
    status: status || "Pending",
    ...(createdAt ? { createdAt: new Date(createdAt) } : {})
  });

  const [enhancedViolation] = await attachRepeatOffenderFlags([violation.toObject()]);

  res.status(201).json({
    success: true,
    message: "Violation added successfully.",
    warning: res.locals.userWarning || null,
    violation: enhancedViolation
  });
});

const getViolations = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.max(parseInt(req.query.limit || "8", 10), 1);
  const skip = (page - 1) * limit;
  const filters = buildViolationFilters(req.query);

  const [violations, total] = await Promise.all([
    Violation.find(filters).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Violation.countDocuments(filters)
  ]);

  const enrichedViolations = await attachRepeatOffenderFlags(violations);

  res.json({
    success: true,
    warning: res.locals.userWarning || null,
    violations: enrichedViolations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    }
  });
});

const getViolationById = asyncHandler(async (req, res) => {
  const violation = await Violation.findById(req.params.id).lean();

  if (!violation) {
    const error = new Error("Violation not found.");
    error.statusCode = 404;
    throw error;
  }

  const payment = await Payment.findOne({ violationId: violation._id }).lean();
  const [enrichedViolation] = await attachRepeatOffenderFlags([violation]);

  res.json({
    success: true,
    warning: res.locals.userWarning || null,
    violation: enrichedViolation,
    payment
  });
});

const updateViolation = asyncHandler(async (req, res) => {
  const violation = await Violation.findById(req.params.id);

  if (!violation) {
    const error = new Error("Violation not found.");
    error.statusCode = 404;
    throw error;
  }

  const { vehicleNumber, ownerName, violationType, location, status } = req.body;

  if (!getFineAmount(violationType)) {
    throw createValidationError("Unable to auto-calculate a fine for the selected violation type.");
  }

  violation.vehicleNumber = vehicleNumber;
  violation.ownerName = ownerName.trim();
  violation.violationType = violationType;
  violation.fineAmount = getFineAmount(violationType);
  violation.location = location.trim();
  violation.status = status || violation.status;

  if (req.file) {
    deleteLocalAsset(violation.imageUrl);
    violation.imageUrl = `/uploads/${req.file.filename}`;
  }

  await violation.save();

  const [enhancedViolation] = await attachRepeatOffenderFlags([violation.toObject()]);

  res.json({
    success: true,
    message: "Violation updated successfully.",
    warning: res.locals.userWarning || null,
    violation: enhancedViolation
  });
});

const deleteViolation = asyncHandler(async (req, res) => {
  const violation = await Violation.findById(req.params.id);

  if (!violation) {
    const error = new Error("Violation not found.");
    error.statusCode = 404;
    throw error;
  }

  deleteLocalAsset(violation.imageUrl);
  await Payment.deleteMany({ violationId: violation._id });
  await violation.deleteOne();

  res.json({
    success: true,
    message: "Violation deleted successfully.",
    warning: res.locals.userWarning || null
  });
});

const exportViolationsCsv = asyncHandler(async (req, res) => {
  const filters = buildViolationFilters(req.query);
  const violations = await Violation.find(filters).sort({ createdAt: -1 }).lean();
  const enrichedViolations = await attachRepeatOffenderFlags(violations);
  const csv = buildViolationsCsv(enrichedViolations);

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=violations-report.csv");
  res.status(200).send(csv);
});

module.exports = {
  createViolation,
  deleteViolation,
  exportViolationsCsv,
  getViolationById,
  getViolations,
  updateViolation
};
