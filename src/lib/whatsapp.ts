import { Invoice } from "./types";
import { getInvoicePDFBlob, downloadInvoicePDF } from "./pdfGenerator";

export const generateWhatsAppMessage = (invoice: Invoice): string => {
  const customerName = invoice.customerName || "Valued Customer";
  const invNumber = invoice.invoiceNumber || "INV";
  const invDate = invoice.invoiceDate || new Date().toISOString().split("T")[0];
  const quantity = Number(invoice.quantity || 0).toLocaleString();
  const grandTotal = Number(invoice.grandTotal || 0).toLocaleString();

  return (
    `Hello ${customerName},\n\n` +
    `Please find your invoice details below.\n\n` +
    `Invoice Number: ${invNumber}\n` +
    `Invoice Date: ${invDate}\n` +
    `Quantity: ${quantity} Wooden Logs\n` +
    `Total Amount: ₹${grandTotal}\n\n` +
    `Thank you for your business!`
  );
};

export const formatWhatsAppPhone = (phone?: string): string => {
  if (!phone) return "";
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    digits = "91" + digits;
  }
  return digits;
};

interface ShareOptions {
  invoice: Invoice;
  customMobile?: string;
  onNotification?: (notif: { type: "success" | "error" | "info"; message: string }) => void;
}

export const shareInvoiceViaWhatsApp = async ({
  invoice,
  customMobile,
  onNotification,
}: ShareOptions): Promise<{ success: boolean; method?: string; aborted?: boolean }> => {
  // Reserve a browser tab synchronously from the click to avoid popup blocking
  // after the asynchronous PDF generation step.
  const whatsappWindow = typeof window !== "undefined" ? window.open("about:blank", "_blank") : null;
  const recipientPhone = customMobile || invoice.customerMobile;
  const formattedPhone = formatWhatsAppPhone(recipientPhone);
  const message = generateWhatsAppMessage(invoice);
  const encodedText = encodeURIComponent(message);

  const pdfBlob = await getInvoicePDFBlob(invoice);
  const fileName = `${invoice.invoiceNumber || "Invoice"}.pdf`;
  const pdfFile = new File([pdfBlob], fileName, { type: "application/pdf" });

  const canShareFile =
    typeof navigator !== "undefined" &&
    navigator.canShare &&
    navigator.canShare({ files: [pdfFile] });

  if (canShareFile) {
    try {
      await navigator.share({
        title: `Invoice ${invoice.invoiceNumber} - Sawwood Trading`,
        text: message,
        files: [pdfFile],
      });
      whatsappWindow?.close();
      if (onNotification) {
        onNotification({
          type: "success",
          message: "Invoice PDF shared successfully via device interface!",
        });
      }
      return { success: true, method: "native_share" };
    } catch (err: any) {
      if (err?.name === "AbortError") {
        whatsappWindow?.close();
        return { success: false, aborted: true };
      }
      console.warn("Native share failed, falling back to direct WhatsApp link:", err);
    }
  }

  // Fallback workflow:
  await downloadInvoicePDF(invoice);

  const whatsappUrl = formattedPhone
    ? `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodedText}`
    : `https://api.whatsapp.com/send?text=${encodedText}`;

  if (whatsappWindow) whatsappWindow.location.href = whatsappUrl;
  else window.open(whatsappUrl, "_blank");

  if (onNotification) {
    onNotification({
      type: "info",
      message: `Invoice PDF downloaded as "${fileName}". WhatsApp opened! Please attach the downloaded PDF in your WhatsApp chat and press Send.`,
    });
  }

  return { success: true, method: "whatsapp_link_with_download" };
};
