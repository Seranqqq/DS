"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, Eye, X } from "lucide-react";
import Layout from "../../components/Layout";
import Header from "../../components/Header";
import { getCustomers, getPurchases, getSales } from "../../lib/db";
import { Customer, Purchase, Sale } from "../../lib/types";
import { describeFirebaseError } from "../../lib/errors";
import { useLoading } from "../../context/LoadingProvider";

const field = "min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium";

export default function CustomersPage() {
  const { setPageReady } = useLoading();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchCustomers = async () => {
      try {
        const [c, p, s] = await Promise.all([getCustomers(), getPurchases(), getSales()]);
        if (active) {
          setCustomers(c);
          setPurchases(p);
          setSales(s);
        }
      } catch (e) {
        if (active) setError(describeFirebaseError(e, "Unable to load customers."));
      } finally {
        if (active) {
          setLoading(false);
          setPageReady("/customers");
        }
      }
    };
    fetchCustomers();
    return () => { active = false; };
  }, [setPageReady]);

  const filtered = useMemo(() => customers.filter(c =>
    (filter === "All" || c.customerType === filter || (c.customerType === "Both" && (filter === "Purchase" || filter === "Sales"))) &&
    `${c.name} ${c.mobileNumber}`.toLowerCase().includes(term.toLowerCase())
  ), [customers, filter, term]);

  const histP = purchases.filter(p => p.mobileNumber === selected?.mobileNumber || p.landownerName === selected?.name);
  const histS = sales.filter(s => s.mobileNumber === selected?.mobileNumber || s.customerName === selected?.name);

  return (
    <Layout>
      <Header title="Customers" subtitle="Unified records and transaction history" />
      {error && <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 font-medium">{error}</p>}
      <div className="mb-5 flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:flex-row sm:p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-slate-400" size={17} />
          <input
            value={term}
            onChange={e => setTerm(e.target.value)}
            className={`${field} w-full pl-10`}
            placeholder="Search name or mobile number"
          />
        </div>
        <select className={`${field} w-full sm:w-48`} value={filter} onChange={e => setFilter(e.target.value)}>
          <option>All</option>
          <option>Purchase</option>
          <option>Sales</option>
        </select>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {["Customer", "Mobile", "Address", "Type", "Logs purchased", "Logs sold", "Purchase amount", "Sales amount", "Last transaction", ""].map(x => (
                  <th key={x} className="px-4 py-3 font-semibold">{x}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={10} className="p-10 text-center text-slate-500 font-medium">Loading customers…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={10} className="p-10 text-center text-slate-500">No customers found. Customers are added automatically from purchases and sales.</td></tr>
              ) : (
                filtered.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">{c.name}</td>
                    <td className="px-4 py-3">{c.mobileNumber}</td>
                    <td className="max-w-48 truncate px-4 py-3 text-slate-600">{c.address}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {c.customerType}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{c.totalPurchasedLogs.toLocaleString()}</td>
                    <td className="px-4 py-3 font-medium">{c.totalSoldLogs.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold">₹{c.totalPurchaseAmount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 font-semibold">₹{c.totalSalesAmount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-slate-600">{c.lastTransactionDate || "—"}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelected(c)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-blue-600 hover:bg-blue-50 font-medium transition-colors"
                      >
                        <Eye size={16} /> Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="flex justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{selected.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{selected.mobileNumber} · {selected.address}</p>
              </div>
              <button onClick={() => setSelected(null)}><X className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            <h3 className="mt-6 font-bold text-slate-900">Purchase history</h3>
            {histP.length ? (
              <ul className="mt-2 divide-y rounded-xl border border-slate-200">
                {histP.map(p => (
                  <li key={p.id} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                    <span>{p.purchaseDate} · {p.quantity} logs</span>
                    <b className="font-semibold text-slate-900">₹{p.totalAmount.toLocaleString("en-IN")}</b>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No purchases recorded.</p>
            )}
            <h3 className="mt-6 font-bold text-slate-900">Sales history</h3>
            {histS.length ? (
              <ul className="mt-2 divide-y rounded-xl border border-slate-200">
                {histS.map(s => (
                  <li key={s.id} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                    <span>{s.saleDate} · {s.quantity} logs</span>
                    <b className="font-semibold text-slate-900">₹{s.totalAmount.toLocaleString("en-IN")}</b>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No sales recorded.</p>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
