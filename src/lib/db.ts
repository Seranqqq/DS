import { Purchase, Sale, Customer, Invoice, StockSummary, CustomerType, PaymentStatus } from "./types";

const STORAGE_KEYS = { purchases: "sawwood_purchases_data", sales: "sawwood_sales_data", customers: "sawwood_customers_data", invoices: "sawwood_invoices_data" };

const getLocal = <T>(key: keyof typeof STORAGE_KEYS): T[] => {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS[key]);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const setLocal = <T>(key: keyof typeof STORAGE_KEYS, data: T[]): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data));
};

const getFirebase = async () => {
  const { db, isDemoConfig } = await import("./firebase");
  return { db, isDemoConfig };
};

const getFirestoreLib = async () => {
  return await import("firebase/firestore");
};

type InventoryLedger = {
  totalPurchasedLogs: number;
  totalSoldLogs: number;
  availableStock: number;
  totalPurchaseExpenses: number;
  totalRevenue: number;
  updatedAt: string;
};

const ensureInventoryLedger = async (db: any) => {
  const { collection, doc, getDoc, getDocs, runTransaction } = await getFirestoreLib();
  const ledgerRef = doc(db, "inventory", "stock");
  if ((await getDoc(ledgerRef)).exists()) return ledgerRef;
  const [purchases, sales] = await Promise.all([
    getDocs(collection(db, "purchases")),
    getDocs(collection(db, "sales")),
  ]);
  const purchasedLogs = purchases.docs.reduce((n: number, d: any) => n + Number(d.data().quantity || 0), 0);
  const soldLogs = sales.docs.reduce((n: number, d: any) => n + Number(d.data().quantity || 0), 0);
  const purchaseExpenses = purchases.docs.reduce((n: number, d: any) => n + Number(d.data().totalAmount || 0), 0);
  const revenue = sales.docs.reduce((n: number, d: any) => n + Number(d.data().totalAmount || 0), 0);
  await runTransaction(db, async (transaction: any) => {
    const snapshot = await transaction.get(ledgerRef);
    if (!snapshot.exists()) {
      transaction.set(ledgerRef, {
        totalPurchasedLogs: purchasedLogs,
        totalSoldLogs: soldLogs,
        availableStock: purchasedLogs - soldLogs,
        totalPurchaseExpenses: purchaseExpenses,
        totalRevenue: revenue,
        updatedAt: new Date().toISOString(),
      });
    }
  });
  return ledgerRef;
};

export const normalizePhone = (phone?: string): string => {
  if (!phone) return "";
  return phone.replace(/\D/g, "").slice(-10);
};

export const calculateStock = async (): Promise<StockSummary> => {
  const purchases = await getPurchases();
  const sales = await getSales();
  const totalPurchasedLogs = purchases.reduce((s, p) => s + Number(p.quantity || 0), 0);
  const totalSoldLogs = sales.reduce((s, sl) => s + Number(sl.quantity || 0), 0);
  return {
    totalPurchasedLogs,
    totalSoldLogs,
    availableStock: totalPurchasedLogs - totalSoldLogs,
    totalPurchaseExpenses: purchases.reduce((s, p) => s + Number(p.totalAmount || 0), 0),
    totalRevenue: sales.reduce((s, sl) => s + Number(sl.totalAmount || 0), 0),
  };
};

// ─── PURCHASES ────────────────────────────────────────────────────────────────

export const getPurchases = async (): Promise<Purchase[]> => {
  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { collection, getDocs, query, orderBy } = await getFirestoreLib();
      const q = query(collection(db, "purchases"), orderBy("purchaseDate", "desc"));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Purchase));
      setLocal("purchases", list);
      return list;
    } catch (err: any) {
      throw err;
    }
  }
  return getLocal<Purchase>("purchases");
};

export const createPurchase = async (data: any): Promise<Purchase> => {
  const quantity = Number(data.quantity);
  const totalAmount = Number(data.totalAmount);
  const pricePerLog = quantity > 0 ? +(totalAmount / quantity).toFixed(2) : 0;
  const id = "PUR-" + Date.now().toString().slice(-6);

  const record: Purchase = {
    ...data,
    purchaseId: id,
    id,
    quantity,
    totalAmount,
    pricePerLog,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { collection, doc, runTransaction } = await getFirestoreLib();
      const ledgerRef = await ensureInventoryLedger(db);
      const ref = doc(collection(db, "purchases"));
      record.id = ref.id;
      await runTransaction(db, async (transaction: any) => {
        const ledgerSnapshot = await transaction.get(ledgerRef);
        const inventory = ledgerSnapshot.data() as InventoryLedger;
        transaction.set(ref, record);
        transaction.update(ledgerRef, {
          totalPurchasedLogs: inventory.totalPurchasedLogs + quantity,
          availableStock: inventory.availableStock + quantity,
          totalPurchaseExpenses: inventory.totalPurchaseExpenses + totalAmount,
          updatedAt: new Date().toISOString(),
        });
      });
    } catch (err: any) {
      throw err;
    }
  }

  const list = getLocal<Purchase>("purchases");
  list.unshift(record);
  setLocal("purchases", list);

  await syncCustomerFromTransaction({
    name: record.landownerName,
    mobileNumber: record.mobileNumber,
    address: record.address,
    transactionDate: record.purchaseDate,
    purchasedLogs: quantity,
    purchaseAmount: totalAmount,
    soldLogs: 0,
    salesAmount: 0,
  });

  return record;
};

export const updatePurchase = async (id: string, data: any): Promise<Purchase> => {
  const list = getLocal<Purchase>("purchases");
  const idx = list.findIndex((p) => p.id === id || p.purchaseId === id);
  if (idx === -1) throw new Error("Purchase not found");
  const old = list[idx];

  const quantity = Number(data.quantity);
  const totalAmount = Number(data.totalAmount);
  const stock = await calculateStock();
  if (quantity < 1 || totalAmount < 0 || stock.availableStock + Number(old.quantity) - quantity < 0) {
    throw new Error("Purchase update would leave less stock than has already been sold.");
  }
  const pricePerLog = quantity > 0 ? +(totalAmount / quantity).toFixed(2) : 0;

  const record: Purchase = {
    ...old,
    ...data,
    quantity,
    totalAmount,
    pricePerLog,
    updatedAt: new Date().toISOString(),
  };

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { doc, runTransaction } = await getFirestoreLib();
      const ledgerRef = await ensureInventoryLedger(db);
      const purchaseRef = doc(db, "purchases", id);
      await runTransaction(db, async (transaction: any) => {
        const [ledgerSnapshot, purchaseSnapshot] = await Promise.all([
          transaction.get(ledgerRef), transaction.get(purchaseRef),
        ]);
        if (!purchaseSnapshot.exists()) throw new Error("Purchase record no longer exists.");
        const inventory = ledgerSnapshot.data() as InventoryLedger;
        const storedPurchase = purchaseSnapshot.data() as Purchase;
        const delta = quantity - Number(storedPurchase.quantity);
        if (inventory.availableStock + delta < 0) throw new Error("Purchase update would leave less stock than has already been sold.");
        transaction.set(purchaseRef, record);
        transaction.update(ledgerRef, {
          totalPurchasedLogs: inventory.totalPurchasedLogs + delta,
          availableStock: inventory.availableStock + delta,
          totalPurchaseExpenses: inventory.totalPurchaseExpenses + totalAmount - Number(storedPurchase.totalAmount),
          updatedAt: new Date().toISOString(),
        });
      });
    } catch (err: any) {
      throw err;
    }
  }

  list[idx] = record;
  setLocal("purchases", list);

  await syncCustomerFromTransaction({
    name: record.landownerName,
    mobileNumber: record.mobileNumber,
    address: record.address,
    transactionDate: record.purchaseDate,
    purchasedLogs: quantity - Number(old.quantity),
    purchaseAmount: totalAmount - Number(old.totalAmount),
    soldLogs: 0,
    salesAmount: 0,
  });

  return record;
};

export const deletePurchase = async (id: string): Promise<Purchase> => {
  const list = getLocal<Purchase>("purchases");
  const idx = list.findIndex((p) => p.id === id || p.purchaseId === id);
  if (idx === -1) throw new Error("Purchase not found");
  const record = list[idx];

  const stock = await calculateStock();
  if (stock.availableStock - Number(record.quantity) < 0) {
    throw new Error(
      `Cannot delete: This purchase contributed ${record.quantity} logs but current available stock is only ${stock.availableStock}. Those logs have already been sold.`
    );
  }

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { doc, runTransaction } = await getFirestoreLib();
      const ledgerRef = await ensureInventoryLedger(db);
      const purchaseRef = doc(db, "purchases", id);
      await runTransaction(db, async (transaction: any) => {
        const [ledgerSnapshot, purchaseSnapshot] = await Promise.all([
          transaction.get(ledgerRef), transaction.get(purchaseRef),
        ]);
        if (!purchaseSnapshot.exists()) throw new Error("Purchase record no longer exists.");
        const inventory = ledgerSnapshot.data() as InventoryLedger;
        const storedPurchase = purchaseSnapshot.data() as Purchase;
        if (inventory.availableStock - Number(storedPurchase.quantity) < 0) {
          throw new Error("Cannot delete this purchase because the logs have already been sold.");
        }
        transaction.delete(purchaseRef);
        transaction.update(ledgerRef, {
          totalPurchasedLogs: inventory.totalPurchasedLogs - Number(storedPurchase.quantity),
          availableStock: inventory.availableStock - Number(storedPurchase.quantity),
          totalPurchaseExpenses: inventory.totalPurchaseExpenses - Number(storedPurchase.totalAmount),
          updatedAt: new Date().toISOString(),
        });
      });
    } catch (err: any) {
      throw err;
    }
  }

  list.splice(idx, 1);
  setLocal("purchases", list);

  await syncCustomerFromTransaction({
    name: record.landownerName,
    mobileNumber: record.mobileNumber,
    address: record.address,
    transactionDate: record.purchaseDate,
    purchasedLogs: -Number(record.quantity),
    purchaseAmount: -Number(record.totalAmount),
    soldLogs: 0,
    salesAmount: 0,
  });

  return record;
};

// ─── SALES ────────────────────────────────────────────────────────────────────

export const getSales = async (): Promise<Sale[]> => {
  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { collection, getDocs, query, orderBy } = await getFirestoreLib();
      const q = query(collection(db, "sales"), orderBy("saleDate", "desc"));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Sale));
      setLocal("sales", list);
      return list;
    } catch (err: any) {
      throw err;
    }
  }
  return getLocal<Sale>("sales");
};

export const createSale = async (data: any): Promise<Sale> => {
  const quantity = Number(data.quantity);
  const totalAmount = Number(data.totalAmount);
  const pricePerLog = quantity > 0 ? +(totalAmount / quantity).toFixed(2) : 0;

  const stock = await calculateStock();
  if (quantity > stock.availableStock) {
    throw new Error(
      `Stock insufficient! Requested: ${quantity} logs. Available: ${stock.availableStock} logs.`
    );
  }

  const id = "SAL-" + Date.now().toString().slice(-6);
  const record: Sale = {
    ...data,
    saleId: id,
    id,
    quantity,
    totalAmount,
    pricePerLog,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { collection, doc, runTransaction } = await getFirestoreLib();
      const ledgerRef = await ensureInventoryLedger(db);
      const ref = doc(collection(db, "sales"));
      record.id = ref.id;
      record.saleId = `SALE-${ref.id.slice(-8).toUpperCase()}`;
      await runTransaction(db, async (transaction: any) => {
        const ledgerSnapshot = await transaction.get(ledgerRef);
        const inventory = ledgerSnapshot.data() as InventoryLedger;
        if (quantity > inventory.availableStock) {
          throw new Error(`Stock insufficient! Requested: ${quantity} logs. Available: ${inventory.availableStock} logs.`);
        }
        transaction.set(ref, record);
        transaction.update(ledgerRef, {
          totalSoldLogs: inventory.totalSoldLogs + quantity,
          availableStock: inventory.availableStock - quantity,
          totalRevenue: inventory.totalRevenue + totalAmount,
          updatedAt: new Date().toISOString(),
        });
      });
    } catch (err: any) {
      throw err;
    }
  }

  const list = getLocal<Sale>("sales");
  list.unshift(record);
  setLocal("sales", list);

  await syncCustomerFromTransaction({
    name: record.customerName,
    mobileNumber: record.mobileNumber,
    address: record.address,
    transactionDate: record.saleDate,
    purchasedLogs: 0,
    purchaseAmount: 0,
    soldLogs: quantity,
    salesAmount: totalAmount,
  });

  return record;
};

export const updateSale = async (id: string, data: any): Promise<Sale> => {
  const list = getLocal<Sale>("sales");
  const idx = list.findIndex((s) => s.id === id || s.saleId === id);
  if (idx === -1) throw new Error("Sale not found");
  const old = list[idx];

  const invoices = await getInvoices();
  if (invoices.some((invoice) => invoice.relatedSaleId === old.saleId || invoice.relatedSaleId === old.id)) {
    throw new Error("This sale has an issued invoice and cannot be edited. Correct or cancel the invoice first.");
  }

  const quantity = Number(data.quantity);
  const totalAmount = Number(data.totalAmount);
  const pricePerLog = quantity > 0 ? +(totalAmount / quantity).toFixed(2) : 0;

  const stock = await calculateStock();
  const allowedStock = stock.availableStock + Number(old.quantity);
  if (quantity > allowedStock) {
    throw new Error(`Cannot update: Max allowed is ${allowedStock} logs.`);
  }

  const record: Sale = {
    ...old,
    ...data,
    quantity,
    totalAmount,
    pricePerLog,
    updatedAt: new Date().toISOString(),
  };

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { doc, runTransaction } = await getFirestoreLib();
      const ledgerRef = await ensureInventoryLedger(db);
      const saleRef = doc(db, "sales", id);
      await runTransaction(db, async (transaction: any) => {
        const invoiceRef = doc(db, "invoices", id);
        const [ledgerSnapshot, saleSnapshot, invoiceSnapshot] = await Promise.all([
          transaction.get(ledgerRef), transaction.get(saleRef), transaction.get(invoiceRef),
        ]);
        if (!saleSnapshot.exists()) throw new Error("Sale record no longer exists.");
        if (invoiceSnapshot.exists()) throw new Error("This sale has an issued invoice and cannot be edited.");
        const inventory = ledgerSnapshot.data() as InventoryLedger;
        const storedSale = saleSnapshot.data() as Sale;
        const quantityDelta = quantity - Number(storedSale.quantity);
        if (quantityDelta > inventory.availableStock) {
          throw new Error(`Cannot update: only ${inventory.availableStock} additional logs are available.`);
        }
        transaction.set(saleRef, record);
        transaction.update(ledgerRef, {
          totalSoldLogs: inventory.totalSoldLogs + quantityDelta,
          availableStock: inventory.availableStock - quantityDelta,
          totalRevenue: inventory.totalRevenue + totalAmount - Number(storedSale.totalAmount),
          updatedAt: new Date().toISOString(),
        });
      });
    } catch (err: any) {
      throw err;
    }
  }

  list[idx] = record;
  setLocal("sales", list);

  await syncCustomerFromTransaction({
    name: record.customerName,
    mobileNumber: record.mobileNumber,
    address: record.address,
    transactionDate: record.saleDate,
    purchasedLogs: 0,
    purchaseAmount: 0,
    soldLogs: quantity - Number(old.quantity),
    salesAmount: totalAmount - Number(old.totalAmount),
  });

  return record;
};

export const deleteSale = async (id: string): Promise<Sale> => {
  const list = getLocal<Sale>("sales");
  const idx = list.findIndex((s) => s.id === id || s.saleId === id);
  if (idx === -1) throw new Error("Sale not found");
  const record = list[idx];

  const invoices = await getInvoices();
  const linked = invoices.find(
    (inv) => inv.relatedSaleId === record.saleId || inv.relatedSaleId === record.id
  );
  if (linked) {
    throw new Error(
      `Cannot delete: Invoice ${linked.invoiceNumber} is linked to this sale. Cancel or void the invoice first.`
    );
  }

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { doc, runTransaction } = await getFirestoreLib();
      const ledgerRef = await ensureInventoryLedger(db);
      const saleRef = doc(db, "sales", id);
      await runTransaction(db, async (transaction: any) => {
        const [ledgerSnapshot, saleSnapshot] = await Promise.all([
          transaction.get(ledgerRef), transaction.get(saleRef),
        ]);
        if (!saleSnapshot.exists()) throw new Error("Sale record no longer exists.");
        const inventory = ledgerSnapshot.data() as InventoryLedger;
        const storedSale = saleSnapshot.data() as Sale;
        transaction.delete(saleRef);
        transaction.update(ledgerRef, {
          totalSoldLogs: inventory.totalSoldLogs - Number(storedSale.quantity),
          availableStock: inventory.availableStock + Number(storedSale.quantity),
          totalRevenue: inventory.totalRevenue - Number(storedSale.totalAmount),
          updatedAt: new Date().toISOString(),
        });
      });
    } catch (err: any) {
      throw err;
    }
  }

  list.splice(idx, 1);
  setLocal("sales", list);

  await syncCustomerFromTransaction({
    name: record.customerName,
    mobileNumber: record.mobileNumber,
    address: record.address,
    transactionDate: record.saleDate,
    purchasedLogs: 0,
    purchaseAmount: 0,
    soldLogs: -Number(record.quantity),
    salesAmount: -Number(record.totalAmount),
  });

  return record;
};

// ─── CUSTOMERS ────────────────────────────────────────────────────────────────

export const getCustomers = async (): Promise<Customer[]> => {
  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { collection, getDocs } = await getFirestoreLib();
      const snap = await getDocs(collection(db, "customers"));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Customer));
      setLocal("customers", list);
      return list;
    } catch (err: any) {
      throw err;
    }
  }
  return getLocal<Customer>("customers");
};

export const syncCustomerFromTransaction = async ({
  name,
  mobileNumber,
  address,
  transactionDate,
  purchasedLogs = 0,
  purchaseAmount = 0,
  soldLogs = 0,
  salesAmount = 0,
}: {
  name: string;
  mobileNumber: string;
  address: string;
  transactionDate: string;
  purchasedLogs?: number;
  purchaseAmount?: number;
  soldLogs?: number;
  salesAmount?: number;
}): Promise<Customer> => {
  const { db, isDemoConfig } = await getFirebase();
  if (!db || isDemoConfig) throw new Error("Firebase Firestore is not configured.");
  const [purchases, sales, existing] = await Promise.all([getPurchases(), getSales(), getCustomers()]);
  const byIdentity = new Map<string, any>();
  const add = (record: any, customerName: string, date: string, kind: "purchase" | "sale") => {
    const phone = normalizePhone(record.mobileNumber);
    const key = phone ? `phone:${phone}` : `name:${customerName.toLowerCase().trim()}`;
    const item = byIdentity.get(key) || { name: customerName, mobileNumber: record.mobileNumber || "", address: record.address || "", purchaseLogs: 0, soldLogs: 0, purchaseAmount: 0, salesAmount: 0, lastDate: "" };
    item.name = customerName || item.name;
    item.mobileNumber = record.mobileNumber || item.mobileNumber;
    item.address = record.address || item.address;
    if (kind === "purchase") { item.purchaseLogs += Number(record.quantity || 0); item.purchaseAmount += Number(record.totalAmount || 0); }
    else { item.soldLogs += Number(record.quantity || 0); item.salesAmount += Number(record.totalAmount || 0); }
    item.lastDate = date > item.lastDate ? date : item.lastDate;
    byIdentity.set(key, item);
  };
  purchases.forEach((p) => add(p, p.landownerName, p.purchaseDate, "purchase"));
  sales.forEach((s) => add(s, s.customerName, s.saleDate, "sale"));
  const oldByPhone = new Map(existing.map((c) => [normalizePhone(c.mobileNumber), c]));
  const records: Customer[] = Array.from(byIdentity.entries()).map(([key, item]) => {
    const phone = normalizePhone(item.mobileNumber);
    const id = `CUST-${phone || key.slice(5).replace(/[^a-z0-9]/gi, "-").slice(0, 32)}`;
    const old = oldByPhone.get(phone);
    const hasPurchase = item.purchaseLogs > 0, hasSale = item.soldLogs > 0;
    return { id, customerId: id, name: item.name, mobileNumber: item.mobileNumber, address: item.address, customerType: hasPurchase && hasSale ? "Both" : hasPurchase ? "Purchase" : "Sales", totalPurchasedLogs: item.purchaseLogs, totalSoldLogs: item.soldLogs, totalPurchaseAmount: item.purchaseAmount, totalSalesAmount: item.salesAmount, lastTransactionDate: item.lastDate, createdAt: old?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
  });
  const { collection, doc, writeBatch, deleteDoc } = await getFirestoreLib();
  const current = new Set(records.map((c) => c.id));
  for (let offset = 0; offset < Math.max(records.length, existing.length); offset += 450) {
    const batch = writeBatch(db);
    records.slice(offset, offset + 450).forEach((customer) => batch.set(doc(db, "customers", customer.id), customer));
    existing.slice(offset, offset + 450).filter((customer) => !current.has(customer.id)).forEach((customer) => batch.delete(doc(db, "customers", customer.id)));
    await batch.commit();
  }
  setLocal("customers", records);
  const match = records.find((c) => normalizePhone(c.mobileNumber) === normalizePhone(mobileNumber) || c.name.toLowerCase() === name.toLowerCase());
  if (match) return match;
  const id = `CUST-${normalizePhone(mobileNumber) || Date.now()}`;
  return { id, customerId: id, name, mobileNumber, address, customerType: "Sales", totalPurchasedLogs: 0, totalSoldLogs: 0, totalPurchaseAmount: 0, totalSalesAmount: 0, lastTransactionDate: transactionDate, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
};

// ─── INVOICES ─────────────────────────────────────────────────────────────────

export const getInvoices = async (): Promise<Invoice[]> => {
  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { collection, getDocs, query, orderBy } = await getFirestoreLib();
      const q = query(collection(db, "invoices"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Invoice));
      setLocal("invoices", list);
      return list;
    } catch (err: any) {
      throw err;
    }
  }
  return getLocal<Invoice>("invoices");
};

export const generateNextInvoiceNumber = async (relatedSaleId?: string): Promise<string> => {
  const d = new Date();
  const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}`;
  if (relatedSaleId) return `INV-${ym}-${relatedSaleId}`;
  const invoices = await getInvoices();
  const monthCount = invoices.filter((inv) => inv.invoiceNumber?.startsWith(`INV-${ym}`)).length;
  return `INV-${ym}-${String(monthCount + 1).padStart(3, "0")}`;
};

export const createInvoice = async (data: any): Promise<Invoice> => {
  const existing = await getInvoices();
  const dup = existing.find((inv) => inv.relatedSaleId === data.relatedSaleId);
  if (dup) {
    throw new Error(
      `Invoice ${dup.invoiceNumber} already exists for Sales ID ${data.relatedSaleId}. Duplicate invoices are not allowed.`
    );
  }

  const invoiceNumber = data.invoiceNumber || (await generateNextInvoiceNumber());
  const subtotal = Number(data.subtotal || 0);
  const discount = Number(data.discount || 0);
  const additionalCharges = Number(data.additionalCharges || 0);
  if (!data.relatedSaleId || !data.customerId || !data.customerName || !data.invoiceDate) {
    throw new Error("A customer, invoice date, and related sale are required.");
  }
  if (!(Number(data.quantity) > 0) || !(Number(data.pricePerLog) >= 0) || subtotal < 0 || discount < 0 || additionalCharges < 0 || discount > subtotal) {
    throw new Error("Invoice quantities and amounts are invalid.");
  }
  const grandTotal = subtotal - discount + additionalCharges;
  const id = "INV-" + Date.now().toString().slice(-6);

  const record: Invoice = {
    ...data,
    invoiceId: id,
    id,
    invoiceNumber,
    subtotal,
    discount,
    additionalCharges,
    grandTotal,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { doc, runTransaction } = await getFirestoreLib();
      const ref = doc(db, "invoices", String(data.relatedSaleId));
      const saleRef = doc(db, "sales", String(data.relatedSaleId));
      await runTransaction(db, async (transaction) => {
        const [invoiceSnapshot, saleSnapshot] = await Promise.all([
          transaction.get(ref), transaction.get(saleRef),
        ]);
        if (invoiceSnapshot.exists()) {
          throw new Error("This sales transaction already has an issued invoice.");
        }
        if (!saleSnapshot.exists()) throw new Error("The selected sales transaction no longer exists.");
        const saleRecord = saleSnapshot.data() as Sale;
        if (saleRecord.customerName !== data.customerName || Number(saleRecord.quantity) !== Number(data.quantity) || Number(saleRecord.totalAmount) !== subtotal) {
          throw new Error("The sales transaction changed. Review the invoice details again.");
        }
        transaction.set(ref, record);
      });
      record.id = ref.id;
    } catch (err: any) {
      throw err;
    }
  }

  const list = getLocal<Invoice>("invoices");
  list.unshift(record);
  setLocal("invoices", list);

  return record;
};

export const updateInvoice = async (
  invoiceId: string,
  data: {
    invoiceDate: string;
    discount: number;
    additionalCharges: number;
    paymentStatus: PaymentStatus;
    productDescription?: string;
  }
): Promise<Invoice> => {
  const list = getLocal<Invoice>("invoices");
  const idx = list.findIndex((inv) => inv.id === invoiceId || inv.invoiceId === invoiceId);
  if (idx === -1) throw new Error("Invoice not found");

  const existing = list[idx];
  const subtotal = Number(existing.subtotal || 0);
  const discount = Number(data.discount || 0);
  const additionalCharges = Number(data.additionalCharges || 0);

  if (!data.invoiceDate) {
    throw new Error("Invoice date is required.");
  }
  if (discount < 0 || additionalCharges < 0 || discount > subtotal) {
    throw new Error("Discount and charges must be non-negative, and discount cannot exceed subtotal.");
  }

  const grandTotal = Math.max(0, subtotal - discount + additionalCharges);
  const updatedAt = new Date().toISOString();

  const updated: Invoice = {
    ...existing,
    invoiceDate: data.invoiceDate,
    discount,
    additionalCharges,
    grandTotal,
    paymentStatus: data.paymentStatus,
    productDescription: data.productDescription || existing.productDescription,
    updatedAt,
  };

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { doc, updateDoc } = await getFirestoreLib();
      await updateDoc(doc(db, "invoices", invoiceId), {
        invoiceDate: updated.invoiceDate,
        discount: updated.discount,
        additionalCharges: updated.additionalCharges,
        grandTotal: updated.grandTotal,
        paymentStatus: updated.paymentStatus,
        productDescription: updated.productDescription,
        updatedAt: updated.updatedAt,
      });
    } catch (err: any) {
      throw err;
    }
  }

  list[idx] = updated;
  setLocal("invoices", list);
  return updated;
};

export const updateInvoicePaymentStatus = async (invoiceId: string, status: PaymentStatus): Promise<Invoice> => {
  const list = getLocal<Invoice>("invoices");
  const idx = list.findIndex((inv) => inv.id === invoiceId || inv.invoiceId === invoiceId);
  if (idx === -1) throw new Error("Invoice not found");
  list[idx].paymentStatus = status;
  list[idx].updatedAt = new Date().toISOString();

  const { db, isDemoConfig } = await getFirebase();
  if (db && !isDemoConfig) {
    try {
      const { doc, updateDoc } = await getFirestoreLib();
      await updateDoc(doc(db, "invoices", invoiceId), {
        paymentStatus: status,
        updatedAt: list[idx].updatedAt,
      });
    } catch (err: any) {
      throw err;
    }
  }

  setLocal("invoices", list);
  return list[idx];
};
