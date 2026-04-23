const cors = require("cors");
const express = require("express");
const path = require("path");
const authRoutes = require("./routes/authRoutes");
const violationRoutes = require("./routes/violationRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const loggerMiddleware = require("./middleware/loggerMiddleware");
const pseudoUserCheckMiddleware = require("./middleware/pseudoUserCheckMiddleware");
const { errorHandler, notFoundMiddleware } = require("./middleware/errorMiddleware");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(loggerMiddleware);
app.use(pseudoUserCheckMiddleware);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/receipts", express.static(path.join(__dirname, "receipts")));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Smart Traffic Violation Management System API is running."
  });
});

app.use("/api", authRoutes);
app.use("/api", violationRoutes);
app.use("/api", paymentRoutes);
app.use("/api", analyticsRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

module.exports = app;
