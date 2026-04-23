const escapeCsvValue = (value) => {
  const normalized = value === null || value === undefined ? "" : String(value);
  return `"${normalized.replace(/"/g, '""')}"`;
};

const buildViolationsCsv = (violations = []) => {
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
      .map(escapeCsvValue)
      .join(",")
  );

  return [headers.map(escapeCsvValue).join(","), ...rows].join("\n");
};

module.exports = { buildViolationsCsv };
