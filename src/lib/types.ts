export interface Purchase {
  id: string;
  purchaseId: string;
  landownerName: string;
  mobileNumber: string;
  address: string;
  landLocation: string;
  purchaseDate: string;
  quantity: number;
  totalAmount: number;
  pricePerLog: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  id: string;
  saleId: string;
  customerName: string;
  mobileNumber: string;
  address: string;
  saleDate: string;
  quantity: number;
  totalAmount: number;
  pricePerLog: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type CustomerType = "Purchase" | "Sales" | "Both";

export interface Customer {
  id: string;
  customerId: string;
  name: string;
  mobileNumber: string;
  address: string;
  customerType: CustomerType;
  totalPurchasedLogs: number;
  totalSoldLogs: number;
  totalPurchaseAmount: number;
  totalSalesAmount: number;
  lastTransactionDate: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus = "Paid" | "Unpaid" | "Partial";

export interface Invoice {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  relatedSaleId: string;
  invoiceDate: string;
  productDescription: string;
  quantity: number;
  pricePerLog: number;
  subtotal: number;
  discount: number;
  additionalCharges: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StockSummary {
  totalPurchasedLogs: number;
  totalSoldLogs: number;
  availableStock: number;
  totalPurchaseExpenses: number;
  totalRevenue: number;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  isDemoAccount?: boolean;
}
