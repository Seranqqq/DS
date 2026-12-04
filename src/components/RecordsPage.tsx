"use client";
import { useEffect, useMemo, useState, FormEvent } from "react";
import { Search, Plus, Pencil, Trash2, Eye, X, Loader2 } from "lucide-react";
import Layout from "./Layout";
import Header from "./Header";
import { 
  createPurchase, 
  updatePurchase, 
  deletePurchase, 
  getPurchases, 
  createSale, 
  updateSale, 
  deleteSale, 
  getSales, 
  calculateStock 
} from "../lib/db";
import { Purchase, Sale } from "../lib/types";
import { describeFirebaseError } from "../lib/errors";
import { useLoading } from "../context/LoadingProvider";

type Kind = "purchase" | "sale"; 
type RecordRow = Purchase | Sale;

const empty = {
  name: "",
  mobileNumber: "",
  address: "",
  landLocation: "",
  date: new Date().toISOString().slice(0, 10),
  quantity: "",
  totalAmount: "",
  notes: ""
};

const field = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all";
const label = "mb-1.5 block text-xs font-semibold text-slate-600";

export default function RecordsPage({ kind }: { kind: Kind }) {
  const purchase = kind === "purchase";
  const title = purchase ? "Purchase Management" : "Sales Management";
  const pagePath = purchase ? "/purchases" : "/sales";
  const { runWithLoader, setPageReady } = useLoading();

  const [stock, setStock] = useState(0);
  const [rows, setRows] = useState<RecordRow[]>([]);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState<RecordRow | null>(null);
  const [editing, setEditing] = useState<RecordRow | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ ...empty });

  const load = async () => {
    setBusy(true);
    try {
      const [records, stockSummary] = await Promise.all([
        purchase ? getPurchases() : getSales(),
        calculateStock()
      ]);
      setRows(records);
      setStock(stockSummary.availableStock);
    } catch (e: any) {
      setError(describeFirebaseError(e, "Unable to load records."));
    } finally {
      setBusy(false);
      setPageReady(pagePath);
    }
  };

  useEffect(() => {
    load();
  }, [purchase]);

  const filtered = useMemo(() => rows.filter(r => {
    const name = purchase ? (r as Purchase).landownerName : (r as Sale).customerName;
    const date = purchase ? (r as Purchase).purchaseDate : (r as Sale).saleDate;
    return `${name} ${r.mobileNumber} ${r.id}`.toLowerCase().includes(query.toLowerCase()) &&
      (!customerFilter || name === customerFilter) &&
      (!from || date >= from) &&
      (!to || date <= to);
  }), [rows, query, customerFilter, from, to, purchase]);

  const open = (r?: RecordRow) => {
    setError("");
    setEditing(r || null);
    setForm(r ? {
      name: purchase ? (r as Purchase).landownerName : (r as Sale).customerName,
      mobileNumber: r.mobileNumber,
      address: r.address,
      landLocation: purchase ? (r as Purchase).landLocation : "",
      date: purchase ? (r as Purchase).purchaseDate : (r as Sale).saleDate,
      quantity: String(r.quantity),
      totalAmount: String(r.totalAmount),
      notes: r.notes || ""
    } : { ...empty });
    setModal(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const qty = Number(form.quantity);
    const amount = Number(form.totalAmount);
    if (!form.name.trim() || !form.mobileNumber.trim() || !form.address.trim() || !form.date || !(qty > 0) || !(amount >= 0)) {
      setError("Complete all required fields with a valid quantity and amount.");
      return;
    }
    if (!/^\+?[\d\s()-]{8,16}$/.test(form.mobileNumber)) {
      setError("Enter a valid mobile number.");
      return;
    }
    setSaving(true);
    try {
      await runWithLoader("money", `${editing ? "Updating" : "Saving"} ${purchase ? "purchase" : "sale"}…`, async () => {
        const data = {
          ...(purchase ? { landownerName: form.name.trim(), landLocation: form.landLocation.trim() } : { customerName: form.name.trim() }),
          mobileNumber: form.mobileNumber.trim(),
          address: form.address.trim(),
          [purchase ? "purchaseDate" : "saleDate"]: form.date,
          quantity: qty,
          totalAmount: amount,
          notes: form.notes.trim()
        };
        if (editing) {
          purchase ? await updatePurchase(editing.id, data) : await updateSale(editing.id, data);
        } else {
          purchase ? await createPurchase(data) : await createSale(data);
        }
        setModal(false);
        setSuccess(`${purchase ? "Purchase" : "Sale"} saved successfully.`);
        await load();
      });
    } catch (e: any) {
      setError(e.message || "Unable to save record");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (r: RecordRow) => {
    if (!window.confirm(`Delete this ${purchase ? "purchase" : "sale"}?`)) return;
    try {
      await runWithLoader("money", `Deleting ${purchase ? "purchase" : "sale"}…`, async () => {
        purchase ? await deletePurchase(r.id) : await deleteSale(r.id);
        await load();
        setSuccess(`${purchase ? "Purchase" : "Sale"} deleted successfully.`);
      });
    } catch (e: any) {
      setError(e.message || "Unable to delete record");
    }
  };

  return (
    <Layout>
      <Header
        title={title}
        subtitle={purchase ? "Record sawwood logs acquired from landowners" : "Record log sales and keep stock accurate"}
        actions={
          <button
            onClick={() => open()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Plus size={17} />New {purchase ? "Purchase" : "Sale"}
          </button>
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {purchase ? "Purchase records" : "Sales records"}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{rows.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {purchase ? "Purchased Quantity" : "Sold Quantity"}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {rows.reduce((n, r) => n + Number(r.quantity), 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Available stock
          </p>
          <p className="mt-2 text-2xl font-bold text-blue-600">{stock.toLocaleString()} logs</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="grid grid-cols-1 gap-3 border-b border-slate-100 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto]">
          <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
            <Search className="absolute left-3 top-3 text-slate-400" size={17} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search name, mobile or ID"
              className={`${field} pl-10`}
            />
          </div>
          <select value={customerFilter} onChange={e => setCustomerFilter(e.target.value)} className={field}>
            <option value="">All customers</option>
            {[...new Set(rows.map(r => purchase ? (r as Purchase).landownerName : (r as Sale).customerName))].map(n => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <input aria-label="From date" type="date" value={from} onChange={e => setFrom(e.target.value)} className={field} />
          <input aria-label="To date" type="date" value={to} onChange={e => setTo(e.target.value)} className={field} />
          <button
            onClick={() => { setQuery(""); setCustomerFilter(""); setFrom(""); setTo(""); }}
            className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
        {error && !modal && <p role="alert" className="mx-4 mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 font-medium">{error}</p>}
        {success && !modal && <p role="status" className="mx-4 mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700 font-medium">{success}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {[purchase ? "Purchase ID" : "Sales ID", purchase ? "Landowner Name" : "Customer Name", "Mobile Number", ...(purchase ? ["Land Location"] : []), "Date", "Quantity", "Total Amount", "Actions"].map(h => (
                  <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {busy ? (
                <tr><td colSpan={8} className="p-10 text-center text-slate-500"><Loader2 className="mx-auto animate-spin" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="p-10 text-center text-slate-500">No records match your filters.</td></tr>
              ) : (
                filtered.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-600">{purchase ? (r as Purchase).purchaseId : (r as Sale).saleId}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{purchase ? (r as Purchase).landownerName : (r as Sale).customerName}</td>
                    <td className="px-4 py-3">{r.mobileNumber}</td>
                    {purchase && <td className="px-4 py-3">{(r as Purchase).landLocation}</td>}
                    <td className="px-4 py-3">{purchase ? (r as Purchase).purchaseDate : (r as Sale).saleDate}</td>
                    <td className="px-4 py-3">{r.quantity.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold">₹{r.totalAmount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button title="View details" onClick={() => setDetail(r)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><Eye size={16} /></button>
                        <button title="Edit" onClick={() => open(r)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                        <button title="Delete" onClick={() => remove(r)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <form onSubmit={submit} className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold">{editing ? "Edit" : "New"} {purchase ? "Purchase" : "Sale"}</h2>
                <p className="mt-1 text-sm text-slate-500">Price per log is calculated from quantity and total.</p>
              </div>
              <button type="button" onClick={() => setModal(false)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className={label}>{purchase ? "Landowner Name" : "Customer Name"} *</span>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={field} />
              </label>
              <label>
                <span className={label}>Mobile Number *</span>
                <input required value={form.mobileNumber} onChange={e => setForm({ ...form, mobileNumber: e.target.value })} className={field} />
              </label>
              <label className="sm:col-span-2">
                <span className={label}>Address *</span>
                <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className={field} />
              </label>
              {purchase && (
                <label>
                  <span className={label}>Land Location</span>
                  <input value={form.landLocation} onChange={e => setForm({ ...form, landLocation: e.target.value })} className={field} />
                </label>
              )}
              <label>
                <span className={label}>{purchase ? "Purchase" : "Sales"} Date *</span>
                <input required type="date" max={new Date().toISOString().slice(0, 10)} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className={field} />
              </label>
              <label>
                <span className={label}>{purchase ? "Purchased Quantity" : "Sold Quantity"} *</span>
                <input required min="1" type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} className={field} />
              </label>
              <label>
                <span className={label}>{purchase ? "Purchase Amount" : "Selling Amount"} (₹) *</span>
                <input required min="0" step="0.01" type="number" value={form.totalAmount} onChange={e => setForm({ ...form, totalAmount: e.target.value })} className={field} />
              </label>
              <label>
                <span className={label}>Price Per Log</span>
                <input readOnly value={Number(form.quantity) > 0 ? (Number(form.totalAmount) / Number(form.quantity)).toFixed(2) : "0.00"} className={`${field} bg-slate-50 font-semibold`} />
              </label>
              <label className="sm:col-span-2">
                <span className={label}>Notes</span>
                <textarea rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className={field} />
              </label>
              {error && <p className="sm:col-span-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 font-medium">{error}</p>}
              </div>
            </div>
            <div className="flex shrink-0 justify-end gap-2 border-t bg-slate-50 p-3 sm:p-4">
              <button type="button" onClick={() => setModal(false)} className="rounded-xl border bg-white px-4 py-2 text-sm font-medium">Cancel</button>
              <button disabled={saving} className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 transition-colors">
                {saving ? "Saving…" : "Save record"}
              </button>
            </div>
          </form>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="flex justify-between">
              <h2 className="text-lg font-bold">Record details</h2>
              <button onClick={() => setDetail(null)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              {Object.entries(detail).filter(([k]) => !['id', 'createdAt', 'updatedAt'].includes(k)).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs capitalize text-slate-500 font-medium">{k.replace(/([A-Z])/g, ' $1')}</dt>
                  <dd className="mt-1 break-words font-semibold text-slate-900">{String(v ?? "—")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </Layout>
  );
}
