const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const ensureDirectory = (targetPath) => {
  if (!fs.existsSync(targetPath)) {
    fs.mkdirSync(targetPath, { recursive: true });
  }
};

const generateReceiptPdf = ({ payment, violation }) =>
  new Promise((resolve, reject) => {
    const receiptsDir = path.join(__dirname, "..", "receipts");
    ensureDirectory(receiptsDir);

    const receiptFileName = `receipt-${payment._id}.pdf`;
    const receiptPath = path.join(receiptsDir, receiptFileName);

    const doc = new PDFDocument({ margin: 48 });
    const stream = fs.createWriteStream(receiptPath);

    doc.pipe(stream);

    doc
      .fontSize(24)
      .fillColor("#0f172a")
      .text("Smart Traffic Violation Receipt", { align: "center" });

    doc.moveDown(1.5);
    doc.fontSize(12).fillColor("#334155");

    const details = [
      ["Receipt ID", String(payment._id)],
      ["Vehicle Number", violation.vehicleNumber],
      ["Owner", violation.ownerName],
      ["Violation", violation.violationType],
      ["Amount Paid", `Rs. ${payment.amount}`],
      ["Payment Method", payment.paymentMethod],
      ["Payment Date", new Date(payment.paymentDate).toLocaleString("en-IN")],
      ["Location", violation.location]
    ];

    details.forEach(([label, value]) => {
      doc.font("Helvetica-Bold").text(`${label}: `, { continued: true });
      doc.font("Helvetica").text(value);
      doc.moveDown(0.35);
    });

    doc.moveDown();
    doc
      .font("Helvetica-Bold")
      .fillColor("#0f766e")
      .text("Payment status: Paid");

    doc.moveDown();
    doc
      .font("Helvetica")
      .fillColor("#475569")
      .text(
        "This receipt is system-generated for the Smart Traffic Violation Management System demo application."
      );

    doc.end();

    stream.on("finish", () => resolve(`/receipts/${receiptFileName}`));
    stream.on("error", reject);
  });

module.exports = { generateReceiptPdf };
