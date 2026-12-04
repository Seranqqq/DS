"use client";
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Search,
  Plus,
  Download,
  Printer,
  Eye,
  Share2,
  X,
  Loader2,
  CreditCard,
  History,
  Phone,
  MapPin,
  Pencil,
} from "lucide-react";
import Layout from "../../components/Layout";
import Header from "../../components/Header";
import {
  getCustomers,
  getSales,
  getInvoices,
  generateNextInvoiceNumber,
  createInvoice,
  updateInvoice,
} from "../../lib/db";
import { Customer, Sale, Invoice, PaymentStatus } from "../../lib/types";
import { downloadInvoicePDF, printInvoicePDF, generateInvoicePDF } from "../../lib/pdfGenerator";
import { shareInvoiceViaWhatsApp } from "../../lib/whatsapp";
import { describeFirebaseError } from "../../lib/errors";
import { useLoading } from "../../context/LoadingProvider";

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium";

export default function InvoicesPage() {
  const { runWithLoader, setPageReady } = useLoading();
  const [activeTab, setActiveTab] = useState<"issue" | "history">("issue");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [saleId, setSaleId] = useState("");
  const [number, setNumber] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [discount, setDiscount] = useState("0");
  const [charges, setCharges] = useState("0");
  const [status, setStatus] = useState<PaymentStatus>("Unpaid");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [share, setShare] = useState<Invoice | null>(null);
  const [phone, setPhone] = useState("");
  const [view, setView] = useState<Invoice | null>(null);
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [editingList, setEditingList] = useState<Invoice[]>([]);
  const [editDate, setEditDate] = useState("");
  const [editDiscount, setEditDiscount] = useState("0");
  const [editCharges, setEditCharges] = useState("0");
  const [editStatus, setEditStatus] = useState<PaymentStatus>("Unpaid");

  const load = async () => {
    setLoading(true);
    try {
      const [c, s, i] = await Promise.all([getCustomers(), getSales(), getInvoices()]);
      setCustomers(c);
      setSales(s);
      setInvoices(i);
    } catch (e: any) {
      setError(describeFirebaseError(e, "Unable to load invoice records."));
    } finally {
      setLoading(false);
      setPageReady("/invoices");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const bought = customers.filter((c) =>
    sales.some((s) => s.mobileNumber === c.mobileNumber || s.customerName === c.name)
  );
  const customerSales = sales.filter(
    (s) =>
      selected &&
      (s.mobileNumber === selected.mobileNumber || s.customerName === selected.name) &&
      !invoices.some((i) => i.relatedSaleId === s.id || i.relatedSaleId === s.saleId)
  );
  const sale = sales.find((s) => s.id === saleId || s.saleId === saleId);
  const subtotal = sale ? Number(sale.totalAmount) : 0;
  const total = Math.max(0, subtotal - Number(discount || 0) + Number(charges || 0));

  const open = (c: Customer) => {
    setSelected(c);
    setSaleId("");
    setError("");
    setDiscount("0");
    setCharges("0");
    setStatus("Unpaid");
    generateNextInvoiceNumber().then(setNumber);
  };

  const openEdit = (inv: Invoice, customerInvoices: Invoice[] = []) => {
    setEditing(inv);
    setEditingList(customerInvoices);
    setEditDate(inv.invoiceDate);
    setEditDiscount(String(inv.discount || 0));
    setEditCharges(String(inv.additionalCharges || 0));
    setEditStatus(inv.paymentStatus);
    setError("");
    setSuccess("");
  };

  const editSubtotal = editing ? Number(editing.subtotal || 0) : 0;
  const editTotal = Math.max(
    0,
    editSubtotal - Number(editDiscount || 0) + Number(editCharges || 0)
  );

  const saveEdit = async () => {
    if (!editing) return;
    if (!editDate) {
      setError("Invoice date is required.");
      return;
    }
    if (
      Number(editDiscount) > editSubtotal ||
      Number(editDiscount) < 0 ||
      Number(editCharges) < 0
    ) {
      setError(
        "Discount and charges must be non-negative, and discount cannot exceed subtotal."
      );
      return;
    }
    setSaving(true);
    setError("");
    try {
      await runWithLoader("money", "Updating invoice…", async () => {
        const updated = await updateInvoice(editing.id, {
          invoiceDate: editDate,
          discount: Number(editDiscount || 0),
          additionalCharges: Number(editCharges || 0),
          paymentStatus: editStatus,
        });
        await load();
        setEditing(null);
        setEditingList([]);
        setView(updated);
        setSuccess(`Invoice ${updated.invoiceNumber} updated successfully.`);
      });
    } catch (e: any) {
      setError(e.message || "Invoice could not be updated");
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    if (!selected || !sale) {
      setError("Select a related sale before issuing an invoice.");
      return;
    }
    if (Number(discount) > subtotal || Number(discount) < 0 || Number(charges) < 0) {
      setError(
        "Discount and charges must be non-negative, and discount cannot exceed subtotal."
      );
      return;
    }
    setSaving(true);
    setError("");
    try {
      await runWithLoader("money", "Creating invoice…", async () => {
        const inv = await createInvoice({
          invoiceNumber: number,
          customerId: selected.id,
          customerName: selected.name,
          customerMobile: selected.mobileNumber,
          customerAddress: selected.address,
          relatedSaleId: sale.id,
          invoiceDate: date,
          productDescription: "Sawwood Wooden Logs",
          quantity: sale.quantity,
          pricePerLog: sale.pricePerLog,
          subtotal,
          discount: Number(discount),
          additionalCharges: Number(charges),
          grandTotal: total,
          paymentStatus: status,
        });
        await load();
        setSelected(null);
        setView(inv);
        setActiveTab("history");
        setSuccess("Invoice created successfully.");
      });
    } catch (e: any) {
      setError(e.message || "Invoice could not be saved");
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(
    () =>
      invoices.filter(
        (i) =>
          (!search ||
            `${i.customerName} ${i.invoiceNumber}`
              .toLowerCase()
              .includes(search.toLowerCase())) &&
          (!customerFilter || i.customerName === customerFilter) &&
          (!statusFilter || i.paymentStatus === statusFilter) &&
          (!dateFilter || i.invoiceDate === dateFilter)
      ),
    [invoices, search, customerFilter, statusFilter, dateFilter]
  );

  const preview = async (i: Invoice) => {
    setView(i);
    const previewWindow = window.open("about:blank", "_blank");
    try {
      await runWithLoader("money", "Generating invoice PDF…", async () => {
        const doc = await generateInvoicePDF(i);
        const url = doc.output("bloburl");
        if (previewWindow) previewWindow.location.href = url;
        else
          setError(
            "Your browser blocked the preview window. Use Download PDF to open the saved invoice."
          );
      });
    } catch (e: any) {
      previewWindow?.close();
      setError(e.message || "Could not preview PDF");
    }
  };

  const shareNow = async () => {
    if (!share) return;
    if (
      !phone.trim() ||
      phone.replace(/\D/g, "").length < 10 ||
      phone.replace(/\D/g, "").length > 15
    ) {
      setError("Enter or confirm a valid WhatsApp number.");
      return;
    }
    try {
      await runWithLoader("money", "Preparing invoice for WhatsApp…", () =>
        shareInvoiceViaWhatsApp({ invoice: share, customMobile: phone })
      );
      setShare(null);
    } catch (e: any) {
      setError(e.message || "Could not open WhatsApp sharing");
    }
  };

  const hasActiveFilters = Boolean(search || customerFilter || dateFilter || statusFilter);

  return (
    <Layout>
      <Header
        title="Invoice Management"
        subtitle="Issue invoices for completed sales and manage invoice history"
        actions={
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setActiveTab("issue")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === "issue"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Issue Invoice</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeTab === "issue"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {bought.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === "history"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>Invoice History</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeTab === "history"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {invoices.length}
              </span>
            </button>
          </div>
        }
      />

      {error && !selected && !share && !editing && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {error}
        </p>
      )}
      {success && !selected && !share && !editing && (
        <p
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700"
        >
          {success}
        </p>
      )}

      {/* TAB 1: ISSUE INVOICE (CUSTOMER CARDS) */}
      {activeTab === "issue" && (
        <section>
          {loading ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center text-slate-400">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600" />
            </div>
          ) : bought.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No customers with recorded sales yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {bought.map((c) => {
                const cs = sales.filter(
                  (s) => s.mobileNumber === c.mobileNumber || s.customerName === c.name
                );
                const customerInvoices = invoices.filter(
                  (i) => i.customerId === c.id || i.customerName === c.name
                );
                const count = customerInvoices.length;
                const totalLogs = cs.reduce((n, s) => n + s.quantity, 0);
                const totalAmt = cs.reduce((n, s) => n + s.totalAmount, 0);
                const lastSale = cs.map((s) => s.saleDate).sort().at(-1) || "—";

                return (
                  <article
                    key={c.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-shadow hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold text-slate-900">
                            {c.name}
                          </h3>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            <span>{c.mobileNumber}</span>
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                          {count} {count === 1 ? "invoice" : "invoices"}
                        </span>
                      </div>

                      <p className="mt-2.5 flex items-start gap-1.5 truncate text-xs text-slate-500">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{c.address || "Address not recorded"}</span>
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3">
                        <div>
                          <p className="text-[11px] font-medium text-slate-500">Logs bought</p>
                          <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                            {totalLogs.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-slate-500">Sales amount</p>
                          <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                            ₹{totalAmt.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                      <span className="text-[11px] text-slate-400">
                        Last sale: <strong className="font-medium text-slate-600">{lastSale}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        {count > 0 && (
                          <button
                            onClick={() => openEdit(customerInvoices[0], customerInvoices)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5 text-slate-500" />
                            <span>Edit</span>
                          </button>
                        )}
                        <button
                          onClick={() => open(c)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Create Invoice</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: INVOICE HISTORY */}
      {activeTab === "history" && (
        <section className="space-y-4">
          {/* Clean Filter Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                className={`${field} pl-9`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer name or invoice #"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:items-center">
              <select
                className={`${field} lg:w-44`}
                value={customerFilter}
                onChange={(e) => setCustomerFilter(e.target.value)}
              >
                <option value="">All customers</option>
                {[...new Set(invoices.map((i) => i.customerName))].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>

              <input
                type="date"
                className={`${field} lg:w-40`}
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />

              <select
                className={`${field} lg:w-36`}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All statuses</option>
                {["Paid", "Unpaid", "Partial"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={() => {
                  setSearch("");
                  setCustomerFilter("");
                  setDateFilter("");
                  setStatusFilter("");
                }}
                className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Clean History Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-xs text-slate-600">
                <thead className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Invoice #</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Mobile</th>
                    <th className="px-4 py-3.5 text-right">Quantity</th>
                    <th className="px-4 py-3.5 text-right">Amount</th>
                    <th className="px-4 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center text-slate-400">
                        Loading invoices…
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center text-slate-400">
                        No invoices match these filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((i) => (
                      <tr key={i.id} className="transition-colors hover:bg-slate-50/60">
                        <td className="px-5 py-3.5 font-mono font-semibold text-blue-600">
                          {i.invoiceNumber}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-900">
                          {i.customerName}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                          {i.invoiceDate}
                        </td>
                        <td className="px-4 py-3.5 text-slate-500">{i.customerMobile}</td>
                        <td className="px-4 py-3.5 text-right font-medium text-slate-700 tabular-nums">
                          {i.quantity.toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                          ₹{i.grandTotal.toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              i.paymentStatus === "Paid"
                                ? "bg-emerald-50 text-emerald-700"
                                : i.paymentStatus === "Partial"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {i.paymentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              title="Edit Invoice"
                              onClick={() => openEdit(i)}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              title="View PDF"
                              onClick={() => preview(i)}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              title="Download PDF"
                              onClick={() => {
                                void runWithLoader("money", "Preparing invoice download…", () =>
                                  downloadInvoicePDF(i)
                                ).catch((e) =>
                                  setError(e.message || "Could not download invoice PDF")
                                );
                              }}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                            <button
                              title="Print"
                              onClick={() => {
                                void runWithLoader("money", "Preparing invoice for printing…", () =>
                                  printInvoicePDF(i)
                                ).catch((e) =>
                                  setError(e.message || "Could not prepare invoice for printing")
                                );
                              }}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Printer className="h-4 w-4" />
                            </button>
                            <button
                              title="Share Invoice via WhatsApp"
                              onClick={() => {
                                setShare(i);
                                setPhone(i.customerMobile);
                                setError("");
                              }}
                              className="ml-1 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                              <span>WhatsApp</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* CREATE INVOICE MODAL */}
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Create Invoice</h2>
                <p className="text-xs text-slate-500">Customer: {selected.name}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Related sales transaction *
                  </span>
                  <select
                    className={field}
                    value={saleId}
                    onChange={(e) => {
                      setSaleId(e.target.value);
                      generateNextInvoiceNumber().then(setNumber);
                    }}
                  >
                    <option value="">Select a sale</option>
                    {customerSales.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.saleId} · {s.saleDate} · {s.quantity} logs · ₹{s.totalAmount}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Invoice number
                  </span>
                  <input
                    className={`${field} bg-slate-50 font-mono font-semibold`}
                    readOnly
                    value={number}
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Invoice date
                  </span>
                  <input
                    type="date"
                    className={field}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>

                <div className="rounded-xl bg-slate-50/80 p-3.5 text-xs sm:col-span-2">
                  <p className="font-semibold text-slate-900">{selected.name}</p>
                  <p className="mt-0.5 text-slate-500">
                    {selected.mobileNumber} · {selected.address}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 p-3.5 sm:col-span-2 sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-slate-500">Quantity</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 tabular-nums">
                      {sale?.quantity ?? "—"} logs
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Rate / log</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 tabular-nums">
                      ₹{sale?.pricePerLog ?? "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Subtotal</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 tabular-nums">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Grand total</p>
                    <p className="mt-1 text-xs font-bold text-blue-600 tabular-nums">
                      ₹{total.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Discount (₹)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    className={field}
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Additional charges (₹)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    className={field}
                    value={charges}
                    onChange={(e) => setCharges(e.target.value)}
                  />
                </label>

                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Payment status
                  </span>
                  <select
                    className={field}
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PaymentStatus)}
                  >
                    {["Paid", "Unpaid", "Partial"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>

                {error && (
                  <p className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700 sm:col-span-2">
                    {error}
                  </p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving || !sale}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save Invoice"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT INVOICE MODAL */}
      {editing && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Edit Invoice</h2>
                <p className="text-xs text-slate-500">Customer: {editing.customerName}</p>
              </div>
              <button
                onClick={() => {
                  setEditing(null);
                  setEditingList([]);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {editingList.length > 1 && (
                  <label className="sm:col-span-2">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Select invoice to edit
                    </span>
                    <select
                      className={field}
                      value={editing.id}
                      onChange={(e) => {
                        const found = editingList.find((inv) => inv.id === e.target.value);
                        if (found) openEdit(found, editingList);
                      }}
                    >
                      {editingList.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          {inv.invoiceNumber} · {inv.invoiceDate} · ₹{inv.grandTotal.toLocaleString("en-IN")} ({inv.paymentStatus})
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Invoice number
                  </span>
                  <input
                    className={`${field} bg-slate-50 font-mono font-semibold`}
                    readOnly
                    value={editing.invoiceNumber}
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Invoice date
                  </span>
                  <input
                    type="date"
                    className={field}
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />
                </label>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 p-3.5 sm:col-span-2 sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-slate-500">Quantity</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 tabular-nums">
                      {editing.quantity} logs
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Rate / log</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 tabular-nums">
                      ₹{editing.pricePerLog}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Subtotal</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 tabular-nums">
                      ₹{editSubtotal.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Grand total</p>
                    <p className="mt-1 text-xs font-bold text-blue-600 tabular-nums">
                      ₹{editTotal.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Discount (₹)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    className={field}
                    value={editDiscount}
                    onChange={(e) => setEditDiscount(e.target.value)}
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Additional charges (₹)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    className={field}
                    value={editCharges}
                    onChange={(e) => setEditCharges(e.target.value)}
                  />
                </label>

                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Payment status
                  </span>
                  <select
                    className={field}
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as PaymentStatus)}
                  >
                    {["Paid", "Unpaid", "Partial"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>

                {error && (
                  <p className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700 sm:col-span-2">
                    {error}
                  </p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
              <button
                onClick={() => {
                  setEditing(null);
                  setEditingList([]);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                disabled={saving}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WHATSAPP SHARE MODAL */}
      {share && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Share invoice via WhatsApp
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">For {share.customerName}</p>
              </div>
              <button
                onClick={() => setShare(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <label className="mt-5 block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Confirm or edit WhatsApp number
              </span>
              <input
                className={field}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              WhatsApp will open for you to review and send. If file sharing is
              unavailable, the invoice PDF will download for you to attach manually.
            </p>
            {error && <p className="mt-3 text-xs font-medium text-rose-700">{error}</p>}
            <button
              onClick={shareNow}
              className="mt-5 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Share via WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* FLOATING QUICK ACTION BAR */}
      {view && !selected && (
        <div className="fixed bottom-3 left-3 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-lg sm:bottom-4 sm:left-auto sm:right-4 sm:justify-start">
          <span className="min-w-0 truncate px-2 font-mono text-xs font-semibold text-blue-600">
            {view.invoiceNumber}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              title="Download PDF"
              onClick={() => {
                void runWithLoader("money", "Preparing invoice download…", () =>
                  downloadInvoicePDF(view)
                ).catch((e) => setError(e.message || "Could not download invoice PDF"));
              }}
              className="rounded-lg bg-blue-600 p-2 text-white transition-colors hover:bg-blue-700"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              title="Print"
              onClick={() => {
                void runWithLoader("money", "Preparing invoice for printing…", () =>
                  printInvoicePDF(view)
                ).catch((e) =>
                  setError(e.message || "Could not prepare invoice for printing")
                );
              }}
              className="rounded-lg bg-slate-800 p-2 text-white transition-colors hover:bg-slate-900"
            >
              <Printer className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView(null)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
