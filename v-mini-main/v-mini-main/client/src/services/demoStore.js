import { fineRules } from "./constants";

const STORAGE_KEYS = {
  payments: "smart-traffic-demo-payments",
  violations: "smart-traffic-demo-violations"
};

const safeParse = (rawValue, fallbackValue) => {
  try {
    return rawValue ? JSON.parse(rawValue) : fallbackValue;
  } catch (error) {
    return fallbackValue;
  }
};

const readCollection = (key) => safeParse(localStorage.getItem(key), []);

const writeCollection = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const createId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const normalizeVehicleNumber = (value = "") => value.toUpperCase().replace(/[\s-]/g, "");

const getFineAmount = (violationType) => fineRules[violationType] || 0;

const createDemoError = (message) => {
  const error = new Error(message);
  error.response = {
    data: {
      message
    }
  };
  return error;
};

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    if (!(file instanceof File) || file.size === 0) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

const buildCountMap = (violations) =>
  violations.reduce((accumulator, violation) => {
    accumulator[violation.vehicleNumber] = (accumulator[violation.vehicleNumber] || 0) + 1;
    return accumulator;
  }, {});

const attachRepeatOffenderFlags = (violations, sourceViolations) => {
  const countMap = buildCountMap(sourceViolations);

  return violations.map((violation) => ({
    ...violation,
    violationCount: countMap[violation.vehicleNumber] || 1,
    repeatOffender: (countMap[violation.vehicleNumber] || 0) > 3
  }));
};

const filterViolations = (violations, params = {}) => {
  const { search, status, violationType, startDate, endDate } = params;

  return violations.filter((violation) => {
    const matchesSearch = search
      ? violation.vehicleNumber.includes(normalizeVehicleNumber(search))
      : true;
    const matchesStatus = status ? violation.status === status : true;
    const matchesType = violationType ? violation.violationType === violationType : true;

    const violationDate = new Date(violation.createdAt);
    const matchesStartDate = startDate ? violationDate >= new Date(startDate) : true;
    const matchesEndDate = endDate
      ? violationDate <= new Date(`${endDate}T23:59:59.999`)
      : true;

    return matchesSearch && matchesStatus && matchesType && matchesStartDate && matchesEndDate;
  });
};

const sortViolations = (violations) =>
  [...violations].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));

const buildReceiptDataUrl = (payment, violation) => {
  const receiptLines = [
    "Smart Traffic Violation Receipt",
    `Receipt ID: ${payment._id}`,
    `Vehicle Number: ${violation.vehicleNumber}`,
    `Owner: ${violation.ownerName}`,
    `Violation: ${violation.violationType}`,
    `Amount Paid: Rs. ${payment.amount}`,
    `Payment Method: ${payment.paymentMethod}`,
    `Payment Date: ${new Date(payment.paymentDate).toLocaleString("en-IN")}`,
    `Location: ${violation.location}`,
    "Status: Paid"
  ];

  return `data:text/plain;charset=utf-8,${encodeURIComponent(receiptLines.join("\n"))}`;
};

const buildViolationsCsv = (violations) => {
  const headers = [
    "Vehicle Number",
    "Owner Name",
    "Violation Type",
    "Fine Amount",
    "Location",
    "Status",
    "Repeat Offender",
    "Created At"
  ];

  const escapeValue = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

  const rows = violations.map((violation) =>
    [
      violation.vehicleNumber,
      violation.ownerName,
      violation.violationType,
      violation.fineAmount,
      violation.location,
      violation.status,
      violation.repeatOffender ? "Yes" : "No",
      violation.createdAt
    ]
      .map(escapeValue)
      .join(",")
  );

  return [headers.map(escapeValue).join(","), ...rows].join("\n");
};

const readViolations = () => readCollection(STORAGE_KEYS.violations);

const writeViolations = (violations) => {
  writeCollection(STORAGE_KEYS.violations, violations);
};

const readPayments = () => readCollection(STORAGE_KEYS.payments);

const writePayments = (payments) => {
  writeCollection(STORAGE_KEYS.payments, payments);
};

const getImageUrlFromPayload = async (payload, existingImageUrl = "") => {
  const image = payload instanceof FormData ? payload.get("image") : payload?.image;

  if (image instanceof File && image.size > 0) {
    return fileToDataUrl(image);
  }

  return existingImageUrl;
};

const getFieldValue = (payload, fieldName, fallbackValue = "") => {
  if (payload instanceof FormData) {
    return String(payload.get(fieldName) || fallbackValue).trim();
  }

  return String(payload?.[fieldName] || fallbackValue).trim();
};

export const fetchViolationsFallback = async (params = {}) => {
  const page = Math.max(parseInt(params.page || "1", 10), 1);
  const limit = Math.max(parseInt(params.limit || "8", 10), 1);
  const allViolations = sortViolations(readViolations());
  const filteredViolations = filterViolations(allViolations, params);
  const enrichedViolations = attachRepeatOffenderFlags(filteredViolations, allViolations);
  const startIndex = (page - 1) * limit;
  const paginatedViolations = enrichedViolations.slice(startIndex, startIndex + limit);

  return {
    success: true,
    warning: "Using local demo storage because the API is unavailable.",
    violations: paginatedViolations,
    pagination: {
      page,
      limit,
      total: enrichedViolations.length,
      totalPages: Math.max(Math.ceil(enrichedViolations.length / limit), 1)
    }
  };
};

export const createViolationFallback = async (payload) => {
  const vehicleNumber = normalizeVehicleNumber(getFieldValue(payload, "vehicleNumber"));
  const ownerName = getFieldValue(payload, "ownerName");
  const violationType = getFieldValue(payload, "violationType");
  const location = getFieldValue(payload, "location");
  const status = getFieldValue(payload, "status", "Pending") || "Pending";
  const createdAt = getFieldValue(payload, "createdAt") || new Date().toISOString();

  if (!vehicleNumber || !ownerName || !violationType || !location) {
    throw createDemoError("Missing required violation fields.");
  }

  const imageUrl = await getImageUrlFromPayload(payload);
  const violations = readViolations();

  const violation = {
    _id: createId("violation"),
    vehicleNumber,
    ownerName,
    violationType,
    fineAmount: getFineAmount(violationType),
    location,
    imageUrl,
    status,
    createdAt: new Date(createdAt).toISOString(),
    updatedAt: new Date().toISOString()
  };

  const nextViolations = [violation, ...violations];
  writeViolations(nextViolations);

  const [enhancedViolation] = attachRepeatOffenderFlags([violation], nextViolations);

  return {
    success: true,
    message: "Violation saved in local demo mode.",
    warning: "Server unavailable, so the violation was saved locally in the browser.",
    violation: enhancedViolation
  };
};

export const updateViolationFallback = async (violationId, payload) => {
  const violations = readViolations();
  const violationIndex = violations.findIndex((violation) => violation._id === violationId);

  if (violationIndex === -1) {
    throw createDemoError("Violation not found.");
  }

  const existingViolation = violations[violationIndex];
  const updatedViolation = {
    ...existingViolation,
    vehicleNumber: normalizeVehicleNumber(
      getFieldValue(payload, "vehicleNumber", existingViolation.vehicleNumber)
    ),
    ownerName: getFieldValue(payload, "ownerName", existingViolation.ownerName),
    violationType: getFieldValue(payload, "violationType", existingViolation.violationType),
    location: getFieldValue(payload, "location", existingViolation.location),
    status: getFieldValue(payload, "status", existingViolation.status) || existingViolation.status,
    createdAt:
      getFieldValue(payload, "createdAt", existingViolation.createdAt) || existingViolation.createdAt,
    updatedAt: new Date().toISOString()
  };

  updatedViolation.fineAmount = getFineAmount(updatedViolation.violationType);
  updatedViolation.imageUrl = await getImageUrlFromPayload(payload, existingViolation.imageUrl);

  const nextViolations = [...violations];
  nextViolations[violationIndex] = updatedViolation;
  writeViolations(nextViolations);

  const [enhancedViolation] = attachRepeatOffenderFlags([updatedViolation], nextViolations);

  return {
    success: true,
    message: "Violation updated in local demo mode.",
    warning: "Server unavailable, so the changes were stored locally in the browser.",
    violation: enhancedViolation
  };
};

export const deleteViolationFallback = async (violationId) => {
  const violations = readViolations();
  const existingViolation = violations.find((violation) => violation._id === violationId);

  if (!existingViolation) {
    throw createDemoError("Violation not found.");
  }

  writeViolations(violations.filter((violation) => violation._id !== violationId));
  writePayments(readPayments().filter((payment) => payment.violationId !== violationId));

  return {
    success: true,
    message: "Violation deleted from local demo mode."
  };
};

export const createPaymentFallback = async ({ violationId, paymentMethod }) => {
  const violations = readViolations();
  const violationIndex = violations.findIndex((violation) => violation._id === violationId);

  if (violationIndex === -1) {
    throw createDemoError("Violation not found for payment.");
  }

  const payments = readPayments();
  const existingPayment = payments.find((payment) => payment.violationId === violationId);

  if (existingPayment) {
    throw createDemoError("This fine has already been paid.");
  }

  const violation = violations[violationIndex];
  const payment = {
    _id: createId("payment"),
    violationId,
    amount: violation.fineAmount,
    paymentMethod,
    paymentDate: new Date().toISOString()
  };

  payment.receiptUrl = buildReceiptDataUrl(payment, violation);

  const nextPayments = [payment, ...payments];
  const nextViolations = [...violations];
  nextViolations[violationIndex] = {
    ...violation,
    status: "Paid",
    updatedAt: new Date().toISOString()
  };

  writePayments(nextPayments);
  writeViolations(nextViolations);

  return {
    success: true,
    message: "Payment saved in local demo mode.",
    warning: "Server unavailable, so the payment was stored locally in the browser.",
    payment: {
      ...payment,
      violationId: nextViolations[violationIndex]
    },
    receiptUrl: payment.receiptUrl
  };
};

export const fetchPaymentsFallback = async () => {
  const violations = readViolations();
  const violationMap = violations.reduce((accumulator, violation) => {
    accumulator[violation._id] = violation;
    return accumulator;
  }, {});

  return {
    success: true,
    warning: "Using local demo storage because the API is unavailable.",
    payments: readPayments()
      .map((payment) => ({
        ...payment,
        violationId: violationMap[payment.violationId] || null
      }))
      .sort((left, right) => new Date(right.paymentDate) - new Date(left.paymentDate))
  };
};

export const fetchAnalyticsFallback = async () => {
  const violations = sortViolations(readViolations());
  const payments = readPayments();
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
  const countMap = buildCountMap(violations);
  const repeatOffendersCount = Object.values(countMap).filter((count) => count > 3).length;

  const violationTypeCounts = violations.reduce((accumulator, violation) => {
    accumulator[violation.violationType] = (accumulator[violation.violationType] || 0) + 1;
    return accumulator;
  }, {});

  const mostCommonViolation =
    Object.entries(violationTypeCounts).sort((left, right) => right[1] - left[1])[0]?.[0] ||
    "No data";

  const dailyTrends = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      label: date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      count: 0,
      collected: 0
    };
  });

  const dailyMap = dailyTrends.reduce((accumulator, item) => {
    accumulator[item.key] = item;
    return accumulator;
  }, {});

  violations.forEach((violation) => {
    const key = violation.createdAt.slice(0, 10);
    if (dailyMap[key]) {
      dailyMap[key].count += 1;
    }
  });

  payments.forEach((payment) => {
    const key = payment.paymentDate.slice(0, 10);
    if (dailyMap[key]) {
      dailyMap[key].collected += payment.amount;
    }
  });

  const monthlyTrends = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      label: date.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
      count: 0,
      collected: 0
    };
  });

  const monthlyMap = monthlyTrends.reduce((accumulator, item) => {
    accumulator[item.key] = item;
    return accumulator;
  }, {});

  violations.forEach((violation) => {
    const date = new Date(violation.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (monthlyMap[key]) {
      monthlyMap[key].count += 1;
    }
  });

  payments.forEach((payment) => {
    const date = new Date(payment.paymentDate);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (monthlyMap[key]) {
      monthlyMap[key].collected += payment.amount;
    }
  });

  return {
    success: true,
    warning: "Using local demo storage because the API is unavailable.",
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
      dailyTrends,
      monthlyTrends,
      commonViolations: Object.entries(violationTypeCounts).map(([name, value]) => ({
        name,
        value
      }))
    },
    recentViolations: attachRepeatOffenderFlags(violations.slice(0, 5), violations)
  };
};

export const exportViolationsCsvFallback = async (params = {}) => {
  const filteredViolations = attachRepeatOffenderFlags(
    filterViolations(sortViolations(readViolations()), params),
    readViolations()
  );
  const csv = buildViolationsCsv(filteredViolations);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "violations-report.csv");
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
