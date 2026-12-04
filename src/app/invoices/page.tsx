"use client";
import { useEffect, useMemo, useState } from "react";
import { FileText, Search, Plus, Download, Printer, Eye, Share2, X, Loader2 } from "lucide-react";
import Layout from "../../components/Layout";
import Header from "../../components/Header";
import { 
  getCustomers, 
  getSales, 
  getInvoices, 
  generateNextInvoiceNumber, 
  createInvoice 
} from "../../lib/db";
import { Customer, Sale, Invoice, PaymentStatus } from "../../lib/types";
import { downloadInvoicePDF, printInvoicePDF, generateInvoicePDF } from "../../lib/pdfGenerator";
import { shareInvoiceViaWhatsApp } from "../../lib/whatsapp";
import { describeFirebaseError } from "../../lib/errors";
import { useLoading } from "../../context/LoadingProvider";

const field = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium";

export default function InvoicesPage() {
  const { runWithLoader, setPageReady } = useLoading();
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

  const bought = customers.filter(c => sales.some(s => s.mobileNumber === c.mobileNumber || s.customerName === c.name));
  const customerSales = sales.filter(s => selected && (s.mobileNumber === selected.mobileNumber || s.customerName === selected.name) && !invoices.some(i => i.relatedSaleId === s.id || i.relatedSaleId === s.saleId));
  const sale = sales.find(s => s.id === saleId || s.saleId === saleId);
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

  const save = async () => {
    if (!selected || !sale) {
      setError("Select a related sale before issuing an invoice.");
      return;
    }
    if (Number(discount) > subtotal || Number(discount) < 0 || Number(charges) < 0) {
      setError("Discount and charges must be non-negative, and discount cannot exceed subtotal.");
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
          paymentStatus: status
        });
        await load();
        setSelected(null);
        setView(inv);
        setSuccess("Invoice created successfully.");
      });
    } catch (e: any) {
      setError(e.message || "Invoice could not be saved");
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => invoices.filter(i =>
    (!search || `${i.customerName} ${i.invoiceNumber}`.toLowerCase().includes(search.toLowerCase())) &&
    (!customerFilter || i.customerName === customerFilter) &&
    (!statusFilter || i.paymentStatus === statusFilter) &&
    (!dateFilter || i.invoiceDate === dateFilter)
  ), [invoices, search, customerFilter, statusFilter, dateFilter]);

  const preview = async (i: Invoice) => {
    setView(i);
    const previewWindow = window.open("about:blank", "_blank");
    try {
      await runWithLoader("money", "Generating invoice PDF…", async () => {
        const doc = await generateInvoicePDF(i);
        const url = doc.output("bloburl");
        if (previewWindow) previewWindow.location.href = url;
        else setError("Your browser blocked the preview window. Use Download PDF to open the saved invoice.");
      });
    } catch (e: any) {
      previewWindow?.close();
      setError(e.message || "Could not preview PDF");
    }
  };

  const shareNow = async () => {
    if (!share) return;
    if (!phone.trim() || phone.replace(/\D/g, "").length < 10 || phone.replace(/\D/g, "").length > 15) {
      setError("Enter or confirm a valid WhatsApp number.");
      return;
    }
    try {
      await runWithLoader("money", "Preparing invoice for WhatsApp…", () => shareInvoiceViaWhatsApp({ invoice: share, customMobile: phone }));
      setShare(null);
    } catch (e: any) {
      setError(e.message || "Could not open WhatsApp sharing");
    }
  };

  return (
    <Layout>
      <Header title="Invoice Management" subtitle="Issue invoices for completed sales and manage invoice history" />
      {error && !selected && !share && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 font-medium">{error}</p>}
      {success && !selected && !share && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 font-medium">{success}</p>}
      
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Issue Invoice</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a sales customer to prepare an invoice.</p>
          </div>
          <span className="text-sm text-slate-500 font-medium">{bought.length} customers</span>
        </div>
        {loading ? (
          <div className="rounded-2xl border bg-white p-10 text-center"><Loader2 className="mx-auto animate-spin" /></div>
        ) : bought.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">No customers with recorded sales yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {bought.map(c => {
              const cs = sales.filter(s => s.mobileNumber === c.mobileNumber || s.customerName === c.name);
              const count = invoices.filter(i => i.customerId === c.id || i.customerName === c.name).length;
              return (
                <article key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
                      <FileText size={22} />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {count} invoices
                    </span>
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">{c.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{c.mobileNumber}</p>
                  <p className="mt-1 truncate text-sm text-slate-500">{c.address || "Address not recorded"}</p>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-500">Logs purchased</p>
                      <p className="mt-1 font-bold text-slate-900">{cs.reduce((n, s) => n + s.quantity, 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Sales amount</p>
                      <p className="mt-1 font-bold text-slate-900">₹{cs.reduce((n, s) => n + s.totalAmount, 0).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">Last sale: {cs.map(s => s.saleDate).sort().at(-1) || "—"}</p>
                  <button
                    onClick={() => open(c)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-3 py-2.5 text-sm font-semibold text-white transition-colors shadow-xs"
                  >
                    <Plus size={16} /> Create Invoice
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">Invoice History</h2>
          <p className="mt-1 text-sm text-slate-500">Invoices saved from completed sales.</p>
        </div>
        <div className="mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-5 shadow-xs">
          <div className="relative sm:col-span-2 xl:col-span-2">
            <Search className="absolute left-3 top-3 text-slate-400" size={17} />
            <input className={`${field} pl-10`} value={search} onChange={e => setSearch(e.target.value)} placeholder="Customer or invoice number" />
          </div>
          <select className={field} value={customerFilter} onChange={e => setCustomerFilter(e.target.value)}>
            <option value="">All customers</option>
            {[...new Set(invoices.map(i => i.customerName))].map(n => <option key={n}>{n}</option>)}
          </select>
          <input type="date" className={field} value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
          <select className={field} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All payment statuses</option>
            {["Paid", "Unpaid", "Partial"].map(s => <option key={s}>{s}</option>)}
          </select>
          <button onClick={() => { setSearch(""); setCustomerFilter(""); setDateFilter(""); setStatusFilter(""); }} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            Reset filters
          </button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {["Invoice", "Customer", "Date", "Mobile", "Quantity", "Amount", "Status", "Actions"].map(t => (
                    <th key={t} className="px-4 py-3 font-semibold">{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={8} className="p-8 text-center text-slate-500 font-medium">Loading…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} className="p-8 text-center text-slate-500">No invoices match these filters.</td></tr>
                ) : (
                  filtered.map(i => (
                    <tr key={i.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-blue-600">{i.invoiceNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{i.customerName}</td>
                      <td className="px-4 py-3 text-slate-600">{i.invoiceDate}</td>
                      <td className="px-4 py-3">{i.customerMobile}</td>
                      <td className="px-4 py-3 font-medium">{i.quantity}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">₹{i.grandTotal.toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          i.paymentStatus === "Paid" ? "bg-emerald-50 text-emerald-700" :
                          i.paymentStatus === "Partial" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"
                        }`}>
                          {i.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button title="View PDF" onClick={() => preview(i)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 transition-colors"><Eye size={16} /></button>
                          <button title="Download PDF" onClick={() => { void runWithLoader("money", "Preparing invoice download…", () => downloadInvoicePDF(i)).catch(e => setError(e.message || "Could not download invoice PDF")); }} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 transition-colors"><Download size={16} /></button>
                          <button title="Print" onClick={() => { void runWithLoader("money", "Preparing invoice for printing…", () => printInvoicePDF(i)).catch(e => setError(e.message || "Could not prepare invoice for printing")); }} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 transition-colors"><Printer size={16} /></button>
                          <button title="Share Invoice via WhatsApp" onClick={() => { setShare(i); setPhone(i.customerMobile); setError(""); }} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 transition-colors"><Share2 size={16} /></button>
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

      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Create invoice</h2>
                <p className="text-sm text-slate-500">For {selected.name}</p>
              </div>
              <button onClick={() => setSelected(null)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Related sales transaction *</span>
                <select className={field} value={saleId} onChange={e => { setSaleId(e.target.value); generateNextInvoiceNumber().then(setNumber); }}>
                  <option value="">Select a sale</option>
                  {customerSales.map(s => (
                    <option key={s.id} value={s.id}>{s.saleId} · {s.saleDate} · {s.quantity} logs · ₹{s.totalAmount}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="mb-1 block text-xs font-semibold text-slate-600">Invoice number</span>
                <input className={`${field} bg-slate-50 font-mono font-semibold`} readOnly value={number} />
              </label>
              <label>
                <span className="mb-1 block text-xs font-semibold text-slate-600">Invoice date</span>
                <input type="date" className={field} value={date} onChange={e => setDate(e.target.value)} />
              </label>
              <div className="rounded-xl bg-slate-50 p-3 text-sm sm:col-span-2">
                <b className="text-slate-900 font-semibold">{selected.name}</b>
                <div className="text-slate-500">{selected.mobileNumber} · {selected.address}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                <div>
                  <p className="text-xs text-slate-500">Quantity</p>
                  <p className="mt-1 font-semibold text-slate-900">{sale?.quantity ?? "—"} logs</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Rate / log</p>
                  <p className="mt-1 font-semibold text-slate-900">₹{sale?.pricePerLog ?? "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Subtotal</p>
                  <p className="mt-1 font-semibold text-slate-900">₹{subtotal.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Grand total</p>
                  <p className="mt-1 font-bold text-blue-600">₹{total.toLocaleString("en-IN")}</p>
                </div>
              </div>
              <label>
                <span className="mb-1 block text-xs font-semibold text-slate-600">Discount (₹)</span>
                <input type="number" min="0" step=".01" className={field} value={discount} onChange={e => setDiscount(e.target.value)} />
              </label>
              <label>
                <span className="mb-1 block text-xs font-semibold text-slate-600">Additional charges (₹)</span>
                <input type="number" min="0" step=".01" className={field} value={charges} onChange={e => setCharges(e.target.value)} />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Payment status</span>
                <select className={field} value={status} onChange={e => setStatus(e.target.value as PaymentStatus)}>
                  {["Paid", "Unpaid", "Partial"].map(s => <option key={s}>{s}</option>)}
                </select>
              </label>
              {error && <p className="sm:col-span-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 font-medium">{error}</p>}
              </div>
            </div>
            <div className="flex shrink-0 justify-end gap-2 border-t bg-slate-50 p-3 sm:p-4">
              <button onClick={() => setSelected(null)} className="rounded-xl border bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
              <button onClick={save} disabled={saving || !sale} className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 transition-colors">
                {saving ? "Saving…" : "Save invoice"}
              </button>
            </div>
          </div>
        </div>
      )}

      {share && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="flex justify-between">
              <div>
                <h2 className="font-bold text-slate-900">Share invoice via WhatsApp</h2>
                <p className="mt-1 text-sm text-slate-500">For {share.customerName}</p>
              </div>
              <button onClick={() => setShare(null)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <label className="mt-5 block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Confirm or edit WhatsApp number</span>
              <input className={field} value={phone} onChange={e => setPhone(e.target.value)} />
            </label>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              WhatsApp will open for you to review and send. If file sharing is unavailable, the invoice PDF will download for you to attach manually.
            </p>
            {error && <p className="mt-3 text-sm text-rose-700 font-medium">{error}</p>}
            <button onClick={shareNow} className="mt-5 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition-colors shadow-xs">
              Share via WhatsApp
            </button>
          </div>
        </div>
      )}

      {view && !selected && (
        <div className="fixed bottom-3 left-3 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] items-center justify-between gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg sm:bottom-4 sm:left-auto sm:right-4 sm:justify-start sm:gap-2 sm:p-2.5">
          <span className="min-w-0 truncate px-1 py-1 text-sm font-mono font-semibold text-blue-600 sm:px-2">{view.invoiceNumber}</span>
          <button title="Download PDF" onClick={() => { void runWithLoader("money", "Preparing invoice download…", () => downloadInvoicePDF(view)).catch(e => setError(e.message || "Could not download invoice PDF")); }} className="rounded-lg bg-blue-600 p-2 text-white hover:bg-blue-700 transition-colors"><Download size={16} /></button>
          <button title="Print" onClick={() => { void runWithLoader("money", "Preparing invoice for printing…", () => printInvoicePDF(view)).catch(e => setError(e.message || "Could not prepare invoice for printing")); }} className="rounded-lg bg-slate-800 p-2 text-white hover:bg-slate-900 transition-colors"><Printer size={16} /></button>
          <button onClick={() => setView(null)} className="p-2 text-slate-400 hover:text-slate-600"><X size={16} /></button>
        </div>
      )}
    </Layout>
  );
}
