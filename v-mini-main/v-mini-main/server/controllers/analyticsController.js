const Payment = require("../models/Payment");
const Violation = require("../models/Violation");
const asyncHandler = require("../utils/asyncHandler");

const createDateKey = (value) => {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getLastNDays = (days) => {
  const results = [];
  const today = new Date();

  for (let index = days - 1; index >= 0; index -= 1) {
    const bucketDate = new Date(today);
    bucketDate.setDate(today.getDate() - index);
    results.push(bucketDate);
  }

  return results;
};

const getLastNMonths = (months) => {
  const results = [];
  const today = new Date();

  for (let index = months - 1; index >= 0; index -= 1) {
    const bucketDate = new Date(today.getFullYear(), today.getMonth() - index, 1);
    results.push(bucketDate);
  }

  return results;
};

const getAnalytics = asyncHandler(async (req, res) => {
  const [violations, payments] = await Promise.all([
    Violation.find().sort({ createdAt: -1 }).lean(),
    Payment.find().lean()
  ]);

  const totalViolations = violations.length;
  const totalFineAmount = violations.reduce((sum, violation) => sum + violation.fineAmount, 0);
  const totalFinesCollected = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const pendingViolations = violations.filter((violation) => violation.status === "Pending");
  const paidViolations = violations.filter((violation) => violation.status === "Paid");
  const pendingFineAmount = pendingViolations.reduce(
    (sum, violation) => sum + violation.fineAmount,
    0
  );
  const paidFineAmount = paidViolations.reduce((sum, violation) => sum + violation.fineAmount, 0);

  const vehicleCountMap = violations.reduce((accumulator, violation) => {
    accumulator[violation.vehicleNumber] = (accumulator[violation.vehicleNumber] || 0) + 1;
    return accumulator;
  }, {});

  const repeatOffendersCount = Object.values(vehicleCountMap).filter((count) => count > 3).length;

  const violationTypeCounts = violations.reduce((accumulator, violation) => {
    accumulator[violation.violationType] = (accumulator[violation.violationType] || 0) + 1;
    return accumulator;
  }, {});

  const mostCommonViolation =
    Object.entries(violationTypeCounts).sort((left, right) => right[1] - left[1])[0]?.[0] ||
    "No data";

  const dailyBuckets = getLastNDays(7).map((date) => ({
    key: createDateKey(date),
    label: date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
    count: 0,
    collected: 0
  }));

  const dailyMap = dailyBuckets.reduce((accumulator, bucket) => {
    accumulator[bucket.key] = bucket;
    return accumulator;
  }, {});

  violations.forEach((violation) => {
    const key = createDateKey(violation.createdAt);
    if (dailyMap[key]) {
      dailyMap[key].count += 1;
    }
  });

  payments.forEach((payment) => {
    const key = createDateKey(payment.paymentDate);
    if (dailyMap[key]) {
      dailyMap[key].collected += payment.amount;
    }
  });

  const monthlyBuckets = getLastNMonths(6).map((date) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      label: date.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
      count: 0,
      collected: 0
    };
  });

  const monthlyMap = monthlyBuckets.reduce((accumulator, bucket) => {
    accumulator[bucket.key] = bucket;
    return accumulator;
  }, {});

  violations.forEach((violation) => {
    const violationDate = new Date(violation.createdAt);
    const key = `${violationDate.getFullYear()}-${String(violationDate.getMonth() + 1).padStart(2, "0")}`;
    if (monthlyMap[key]) {
      monthlyMap[key].count += 1;
    }
  });

  payments.forEach((payment) => {
    const paymentDate = new Date(payment.paymentDate);
    const key = `${paymentDate.getFullYear()}-${String(paymentDate.getMonth() + 1).padStart(2, "0")}`;
    if (monthlyMap[key]) {
      monthlyMap[key].collected += payment.amount;
    }
  });

  const commonViolations = Object.entries(violationTypeCounts).map(([name, value]) => ({
    name,
    value
  }));

  const recentViolations = violations.slice(0, 5).map((violation) => ({
    ...violation,
    repeatOffender: (vehicleCountMap[violation.vehicleNumber] || 0) > 3,
    violationCount: vehicleCountMap[violation.vehicleNumber] || 1
  }));

  res.json({
    success: true,
    warning: res.locals.userWarning || null,
    summary: {
      totalViolations,
      totalFineAmount,
      totalFinesCollected,
      pendingFineAmount,
      paidFineAmount,
      pendingViolations: pendingViolations.length,
      paidViolations: paidViolations.length,
      repeatOffendersCount,
      mostCommonViolation
    },
    charts: {
      dailyTrends: dailyBuckets,
      monthlyTrends: monthlyBuckets,
      commonViolations
    },
    recentViolations
  });
});

module.exports = { getAnalytics };
