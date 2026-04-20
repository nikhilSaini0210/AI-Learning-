import config from "../config/index.js";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

const generateInvoicePDF = async ({
  invoiceNumber,
  userName,
  userEmail,
  userMobile,
  userAddress,
  planType,
  amount,
  paidAt,
  paymentMethod,
  transactionId,
  companyDetails = {
    name: config.email.senderName,
    address: "Your Company Address",
    city: "City, State - PIN",
    email: config.email.senderEmail,
    phone: "+91 XXXXXXXXXX",
    gst: "GST Number (if applicable)",
  },
}) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });

      const invoiceDir = path.join(process.cwd(), "invoices");
      if (!fs.existsSync(invoiceDir)) {
        fs.mkdirSync(invoiceDir, { recursive: true });
      }

      const fileName = `invoice_${invoiceNumber}.pdf`;
      const filePath = path.join(invoiceDir, fileName);
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      doc.registerFont(
        "Regular",
        path.join(process.cwd(), "src/assets/fonts/NotoSans-Regular.ttf"),
      );

      doc.registerFont(
        "Bold",
        path.join(process.cwd(), "src/assets/fonts/NotoSans-Bold.ttf"),
      );

      doc.font("Regular");

      const formatINR = (value) =>
        new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(value);

      doc.rect(0, 0, 612, 110).fill("#0f172a");

      const logoPath = path.join(
        process.cwd(),
        "src/assets/images/scoreboat.png",
      );
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 50, 30, { width: 40 });
      }

      doc
        .fillColor("#ffffff")
        .font("Bold")
        .fontSize(20)
        .text(companyDetails.name, 100, 40);

      doc
        .font("Regular")
        .fontSize(10)
        .fillColor("#e5e7eb")
        .text(companyDetails.email, 100, 65)
        .text(companyDetails.phone, 100, 80);

      doc
        .font("Bold")
        .fontSize(26)
        .text("INVOICE", 400, 45, { align: "right" });

      doc.save();
      doc.rotate(-35, { origin: [300, 400] });
      doc
        .font("Bold")
        .fontSize(90)
        .fillColor("#20bd59")
        .opacity(0.2)
        .text("PAID", 120, 350);
      doc.restore();
      doc.opacity(1);

      const formattedDate = new Date(paidAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      doc
        .fillColor("#111827")
        .font("Regular")
        .fontSize(10)
        .text(`Invoice #: ${invoiceNumber}`, 50, 130)
        .text(`Date: ${formattedDate}`, 50, 145)
        .text(`Status: PAID`, 50, 160);

      doc.roundedRect(50, 190, 512, 80, 6).fillAndStroke("#f9fafb", "#e5e7eb");

      doc
        .font("Bold")
        .fontSize(12)
        .fillColor("#111827")
        .text("BILL TO", 65, 205);

      doc
        .font("Regular")
        .fontSize(10)
        .fillColor("#374151")
        .text(userName, 65, 225);

      if (userEmail) doc.text(userEmail, 65, 255);
      if (userMobile) doc.text(userMobile, 65, 270);
      if (userAddress) doc.text(userAddress, 65, 285);

      const tableTop = 300;

      doc.roundedRect(50, tableTop, 512, 28, 4).fill("#2563eb");

      doc
        .font("Bold")
        .fontSize(11)
        .fillColor("#ffffff")
        .text("Description", 65, tableTop + 9)
        .text("Qty", 380, tableTop + 9, { width: 50, align: "center" })
        .text("Amount", 430, tableTop + 9, {
          width: 120,
          align: "right",
        });

      const rowTop = tableTop + 30;

      doc
        .font("Regular")
        .fillColor("#111827")
        .text(`${planType} Subscription Plan`, 65, rowTop)
        .text("1", 380, rowTop, { width: 50, align: "center" })
        .text(formatINR(amount), 430, rowTop, {
          width: 120,
          align: "right",
        });

      doc
        .moveTo(50, rowTop + 25)
        .lineTo(562, rowTop + 25)
        .stroke("#e5e7eb");

      const taxRate = 0.18;
      const baseAmount = amount / (1 + taxRate);
      const taxAmount = amount - baseAmount;

      let totalsY = rowTop + 45;

      const labelX = 360;
      const valueX = 430;
      const valueWidth = 120;

      doc
        .font("Regular")
        .fontSize(10)
        .fillColor("#374151")
        .text("Subtotal", labelX, totalsY);

      doc.text(formatINR(baseAmount), valueX, totalsY, {
        width: valueWidth,
        align: "right",
      });

      totalsY += 18;

      doc.text("GST (18%)", labelX, totalsY);

      doc.text(formatINR(taxAmount), valueX, totalsY, {
        width: valueWidth,
        align: "right",
      });

      totalsY += 30;

      doc.roundedRect(50, totalsY, 512, 42, 6).fill("#16a34a");

      doc
        .font("Bold")
        .fontSize(14)
        .fillColor("#ffffff")
        .text("TOTAL PAID", 65, totalsY + 14);

      doc.text(formatINR(amount), valueX, totalsY + 14, {
        width: valueWidth,
        align: "right",
      });

      doc.y = totalsY + 70;

      doc.moveDown();

      doc
        .font("Bold")
        .fontSize(12)
        .fillColor("#111827")
        .text("Payment Details");

      doc.moveDown(0.5);

      doc
        .font("Regular")
        .fontSize(10)
        .fillColor("#374151")
        .text(`Method: ${paymentMethod || "Online"}`)
        .text(`Transaction ID: ${transactionId}`)
        .text(`Payment Date: ${formattedDate}`);

      const footerY = doc.page.height - 70;

      doc
        .moveTo(50, footerY - 10)
        .lineTo(562, footerY - 10)
        .stroke("#e5e7eb");

      doc
        .fontSize(9)
        .fillColor("#6b7280")
        .text("Thank you for choosing ScoreBoat!", 50, footerY, {
          align: "center",
          width: 512,
        })
        .text(
          "This is a computer-generated invoice and does not require a signature.",
          50,
          footerY + 15,
          { align: "center", width: 512 },
        );

      doc.end();

      stream.on("finish", () => {
        resolve({
          fileName,
          filePath,
          success: true,
        });
      });

      stream.on("error", (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

const generateInvoiceNumber = (paymentId, date) => {
  const year = new Date(date).getFullYear();
  const month = String(new Date(date).getMonth() + 1).padStart(2, "0");
  const shortId = paymentId.toString().slice(-6).toUpperCase();
  return `INV-${year}${month}-${shortId}`;
};

export default {
  generateInvoicePDF,
  generateInvoiceNumber,
};
