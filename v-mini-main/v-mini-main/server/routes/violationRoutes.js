const express = require("express");
const multer = require("multer");
const path = require("path");
const {
  createViolation,
  deleteViolation,
  exportViolationsCsv,
  getViolationById,
  getViolations,
  updateViolation
} = require("../controllers/violationController");
const {
  validateRequiredFields,
  validateStatus,
  validateVehicleField,
  validateViolationType
} = require("../middleware/validationMiddleware");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({ storage });

router.get("/violations/export/csv", exportViolationsCsv);
router.get("/violations", getViolations);
router.get("/violations/:id", getViolationById);
router.post(
  "/violations",
  upload.single("image"),
  validateRequiredFields(["vehicleNumber", "ownerName", "violationType", "location"]),
  validateVehicleField("vehicleNumber"),
  validateViolationType("violationType"),
  validateStatus("status"),
  createViolation
);
router.put(
  "/violations/:id",
  upload.single("image"),
  validateRequiredFields(["vehicleNumber", "ownerName", "violationType", "location"]),
  validateVehicleField("vehicleNumber"),
  validateViolationType("violationType"),
  validateStatus("status"),
  updateViolation
);
router.delete("/violations/:id", deleteViolation);

module.exports = router;
