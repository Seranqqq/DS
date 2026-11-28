import { Invoice } from "./types";

const getJsPDF = async () => {
  const { jsPDF } = await import("jspdf");
  await import("jspdf-autotable");
  return jsPDF;
};

export const generateInvoicePDF = async (invoice: Invoice): Promise<any> => {
  const jsPDF = await getJsPDF();
  const doc: any = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const primaryColor = [2, 111, 199]; // Brand Blue #026fc7
  const darkColor = [15, 23, 42]; // Slate-900
  const grayColor = [100, 116, 139]; // Slate-500
  const lightBg = [240, 247, 255]; // Brand-50

  // Header Banner
  doc.setFillColor(...lightBg);
  doc.rect(0, 0, 210, 42, "F");

  // Accent Line
  doc.setFillColor(...primaryColor);
  doc.rect(0, 41, 210, 1.5, "F");

  // Company Name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...primaryColor);
  doc.text("SAWWOOD TRADING", 14, 18);

  // Invoice subtitle and editable business contact placeholders
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...grayColor);
  doc.text("Casuarina Timber & Wooden Logs Management", 14, 25);
  doc.text("Business address: ______________________________", 14, 30);
  doc.text("Contact: _______________________________________", 14, 35);

  // Invoice Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(...darkColor);
  doc.text("INVOICE", 196, 20, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.text(invoice.invoiceNumber || "INV-000", 196, 28, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...grayColor);
  doc.text(`Date: ${invoice.invoiceDate || new Date().toISOString().split("T")[0]}`, 196, 34, { align: "right" });

  // Status Badge
  const status = (invoice.paymentStatus || "Paid").toUpperCase();
  let statusBg = [34, 197, 94]; // Green for paid
  if (status === "UNPAID") statusBg = [239, 68, 68];
  if (status === "PARTIAL") statusBg = [234, 179, 8];

  doc.setFillColor(...statusBg);
  doc.roundedRect(165, 36, 31, 5, 1, 1, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`STATUS: ${status}`, 180.5, 39.5, { align: "center" });

  // Bill To / Customer Information Box
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(14, 48, 88, 36, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...primaryColor);
  doc.text("BILL TO (CUSTOMER):", 18, 54);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...darkColor);
  doc.text(invoice.customerName || "Valued Customer", 18, 60);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...grayColor);
  doc.text(`Mobile: ${invoice.customerMobile || "-"}`, 18, 66);
  const splitAddress = doc.splitTextToSize(invoice.customerAddress || "Address not specified", 80);
  doc.text(splitAddress, 18, 71);

  // Transaction Meta Box
  doc.roundedRect(108, 48, 88, 36, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...primaryColor);
  doc.text("TRANSACTION DETAILS:", 112, 54);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...darkColor);
  doc.text(`Related Sales ID:`, 112, 61);
  doc.setFont("helvetica", "bold");
  doc.text(invoice.relatedSaleId || "Direct", 152, 61);

  doc.setFont("helvetica", "normal");
  doc.text(`Commodity:`, 112, 67);
  doc.setFont("helvetica", "bold");
  doc.text("Sawwood Wooden Logs", 152, 67);

  doc.setFont("helvetica", "normal");
  doc.text("Invoice summary", 112, 73);
  doc.text("Linked to recorded sale", 152, 73);

  // Items Table
  const tableRows = [
    [
      "1",
      invoice.productDescription || "Sawwood Wooden Logs",
      `${Number(invoice.quantity || 0).toLocaleString()} Logs`,
      `Rs. ${Number(invoice.pricePerLog || 0).toFixed(2)}`,
      `Rs. ${Number(invoice.subtotal || 0).toLocaleString()}`,
    ]
  ];

  doc.autoTable({
    startY: 90,
    head: [["S.NO", "DESCRIPTION OF GOODS", "QUANTITY", "RATE / LOG", "AMOUNT"]],
    body: tableRows,
    theme: "grid",
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
      halign: "left",
    },
    columnStyles: {
      0: { cellWidth: 16, halign: "center" },
      1: { cellWidth: 90 },
      2: { cellWidth: 28, halign: "right" },
      3: { cellWidth: 26, halign: "right" },
      4: { cellWidth: 36, halign: "right" },
    },
    styles: {
      font: "helvetica",
      fontSize: 9,
      textColor: darkColor,
      cellPadding: 4,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Calculation Summary
  const finalY = doc.lastAutoTable.finalY + 8;
  const rightMargin = 196;
  const labelX = 135;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...darkColor);

  doc.text("Subtotal:", labelX, finalY);
  doc.text(`Rs. ${Number(invoice.subtotal || 0).toLocaleString()}`, rightMargin, finalY, { align: "right" });

  let curY = finalY;

  if (Number(invoice.additionalCharges || 0) > 0) {
    curY += 6;
    doc.text("Additional Charges (Transport/Cutting):", labelX, curY);
    doc.text(`+ Rs. ${Number(invoice.additionalCharges).toLocaleString()}`, rightMargin, curY, { align: "right" });
  }

  if (Number(invoice.discount || 0) > 0) {
    curY += 6;
    doc.text("Discount:", labelX, curY);
    doc.text(`- Rs. ${Number(invoice.discount).toLocaleString()}`, rightMargin, curY, { align: "right" });
  }

  // Grand Total Box
  curY += 8;
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...primaryColor);
  doc.roundedRect(125, curY - 5, 71, 12, 1, 1, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.text("GRAND TOTAL:", 128, curY + 2);
  doc.setFontSize(13);
  doc.setTextColor(...darkColor);
  doc.text(`Rs. ${Number(invoice.grandTotal || 0).toLocaleString()}`, rightMargin - 2, curY + 2, { align: "right" });

  // Terms and Conditions
  const termsY = finalY + 2;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...darkColor);
  doc.text("Terms & Business Conditions:", 14, termsY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...grayColor);
  doc.text("1. All wooden logs delivered are inspected and accepted at loading site.", 14, termsY + 5);
  doc.text("2. Payment is due as per agreed purchase terms.", 14, termsY + 9);
  doc.text("3. This is a computer generated document issued for Sawwood Trading.", 14, termsY + 13);

  // Signatures
  const sigY = 245;
  doc.setDrawColor(203, 213, 225);
  doc.line(14, sigY, 70, sigY);
  doc.line(140, sigY, 196, sigY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...grayColor);
  doc.text("Customer's Acceptance Signature", 14, sigY + 5);
  doc.text("For SAWWOOD TRADING", 140, sigY + 5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...darkColor);
  doc.text("Authorized Signatory", 140, sigY + 9);

  // Footer bar
  doc.setFillColor(...lightBg);
  doc.rect(0, 285, 210, 12, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...grayColor);
  doc.text("Sawwood Trading - Quality Casuarina & Timber Management System", 105, 292, { align: "center" });

  return doc;
};

export const downloadInvoicePDF = async (invoice: Invoice): Promise<void> => {
  const doc = await generateInvoicePDF(invoice);
  doc.save(`${invoice.invoiceNumber || "Invoice"}.pdf`);
};

export const printInvoicePDF = async (invoice: Invoice): Promise<void> => {
  const previewWindow = window.open("about:blank", "_blank");
  const doc = await generateInvoicePDF(invoice);
  doc.autoPrint();
  const blobUrl = doc.output("bloburl");
  if (previewWindow) previewWindow.location.href = blobUrl;
  else window.location.href = blobUrl;
};

export const getInvoicePDFBlob = async (invoice: Invoice): Promise<Blob> => {
  const doc = await generateInvoicePDF(invoice);
  return doc.output("blob");
};
