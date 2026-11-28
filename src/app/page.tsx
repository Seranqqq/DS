"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Layout from "../components/Layout";
import Header from "../components/Header";
import { 
  Package, 
  TrendingUp, 
  PackageCheck, 
  IndianRupee, 
  TrendingDown, 
  Users, 
  UserCheck, 
  UserPlus,
  ArrowUpRight,
  ArrowDownRight,
  FileText, 
  ChevronRight, 
  RefreshCw, 
  Trees 
} from "lucide-react";
import { 
  calculateStock, 
  getPurchases, 
  getSales, 
  getCustomers, 
  getInvoices 
} from "../lib/db";
import { Purchase, Sale, Customer, Invoice, StockSummary } from "../lib/types";
import { describeFirebaseError } from "../lib/errors";
import { useLoading } from "../context/LoadingProvider";

export default function DashboardPage() {
  const { runWithLoader } = useLoading();
  const router = useRouter();
  const pathname = usePathname();
  const pendingNavigation = useRef<{ href: string; resolve: () => void } | null>(null);
  useEffect(() => {
    if (pendingNavigation.current?.href === pathname) {
      pendingNavigation.current.resolve();
      pendingNavigation.current = null;
    }
  }, [pathname]);
  const navigateTo = (href: string, label: string) => {
    pendingNavigation.current?.resolve();
    const ready = new Promise<void>((resolve) => { pendingNavigation.current = { href, resolve }; });
    void runWithLoader("hamster", label, () => ready);
    router.push(href);
  };
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState<StockSummary>({
    totalPurchasedLogs: 0,
    totalSoldLogs: 0,
    availableStock: 0,
    totalRevenue: 0,
    totalPurchaseExpenses: 0,
  });
  const [customerStats, setCustomerStats] = useState({
    totalCustomers: 0,
    purchaseCustomers: 0,
    salesCustomers: 0,
  });
  const [recentPurchases, setRecentPurchases] = useState<Purchase[]>([]);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      await runWithLoader("hamster", "Loading dashboard data…", async () => {
      const [stockData, purchases, sales, customers, invoices] = await Promise.all([
        calculateStock(),
        getPurchases(),
        getSales(),
        getCustomers(),
        getInvoices(),
      ]);

      setStats(stockData);

      const totalCust = customers.length;
      const purchCust = customers.filter(c => c.customerType === "Purchase" || c.customerType === "Both").length;
      const saleCust = customers.filter(c => c.customerType === "Sales" || c.customerType === "Both").length;

      setCustomerStats({
        totalCustomers: totalCust,
        purchaseCustomers: purchCust,
        salesCustomers: saleCust,
      });

      setRecentPurchases(purchases.slice(0, 5));
      setRecentSales(sales.slice(0, 5));
      setRecentInvoices(invoices.slice(0, 5));
      });
    } catch (err) {
      setError(describeFirebaseError(err, "Dashboard data could not be loaded."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const grossProfit = stats.totalRevenue - stats.totalPurchaseExpenses;
  const stockUtilization = stats.totalPurchasedLogs > 0 
    ? Math.min(100, Math.round((stats.totalSoldLogs / stats.totalPurchasedLogs) * 100))
    : 0;

  return (
    <Layout>
      <Header
        title="Dashboard Overview"
        subtitle="Live business analytics, stock inventory, and transaction summaries"
        actions={
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        }
      />
      {error && <div role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}</div>}

      {/* 8 Required Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* 1. Total Purchased Logs */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Purchased Quantity
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {stats.totalPurchasedLogs.toLocaleString()}{" "}
            <span className="text-sm font-semibold text-slate-500">Logs</span>
          </p>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1 font-medium">
            <span>Logs purchased from landowners</span>
          </div>
        </div>

        {/* 2. Total Sold Logs */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Sold Quantity
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {stats.totalSoldLogs.toLocaleString()}{" "}
            <span className="text-sm font-semibold text-slate-500">Logs</span>
          </p>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1 font-medium">
            <span>Logs sold to customers</span>
          </div>
        </div>

        {/* 3. Available Stock Balance */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-5 rounded-2xl shadow-md shadow-blue-500/20 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-100 uppercase tracking-wider">
              Available Stock
            </span>
            <div className="w-10 h-10 rounded-xl bg-white/15 text-white flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">
            {stats.availableStock.toLocaleString()}{" "}
            <span className="text-sm font-semibold text-blue-200">Logs Left</span>
          </p>
          <div className="mt-2 text-xs text-blue-100 flex items-center gap-1 font-medium">
            <span>Current log inventory</span>
          </div>
        </div>

        {/* 4. Total Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Revenue
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            ₹{stats.totalRevenue.toLocaleString()}
          </p>
          <div className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-semibold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Sum of sales transactions</span>
          </div>
        </div>

        {/* 5. Total Purchase Expenses */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Expenses
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            ₹{stats.totalPurchaseExpenses.toLocaleString()}
          </p>
          <div className="mt-2 text-xs text-rose-600 flex items-center gap-1 font-semibold">
            <ArrowDownRight className="w-3.5 h-3.5" />
            <span>Sum of procurement expenses</span>
          </div>
        </div>

        {/* 6. Total Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Customers
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {customerStats.totalCustomers.toLocaleString()}
          </p>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1 font-medium">
            <span>Unified records (Buyers & Sellers)</span>
          </div>
        </div>

        {/* 7. Total Purchase Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Purchase Customers
            </span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {customerStats.purchaseCustomers.toLocaleString()}
          </p>
          <div className="mt-2 text-xs text-sky-600 flex items-center gap-1 font-semibold">
            <span>Landowners & Tree Sellers</span>
          </div>
        </div>

        {/* 8. Total Sales Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Sales Customers
            </span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {customerStats.salesCustomers.toLocaleString()}
          </p>
          <div className="mt-2 text-xs text-purple-600 flex items-center gap-1 font-semibold">
            <span>Timber buyers & contractors</span>
          </div>
        </div>
      </div>

      {/* Stock Availability & Financial Overview Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Stock Utilization Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs lg:col-span-1">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Trees className="w-5 h-5 text-blue-600" />
            <span>Stock Availability Analysis</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Current balance vs total wooden logs procurement
          </p>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <span className="text-3xl font-black text-blue-600">
                {stats.availableStock.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 font-bold block mt-0.5">
                Logs in Yard
              </span>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-slate-700">
                {stockUtilization}%
              </span>
              <span className="text-xs text-slate-500 block">Sold to Date</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 w-full bg-slate-100 rounded-full h-3 overflow-hidden">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${stockUtilization}%` }}
            />
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Total Purchased Logs:</span>
              <span className="font-bold text-slate-900">{stats.totalPurchasedLogs.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Total Sold Logs:</span>
              <span className="font-bold text-slate-900">{stats.totalSoldLogs.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Revenue & Expenses Financial Overview */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Revenue & Expenses Overview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Cashflow balance from actual purchase costs and sales proceeds
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              grossProfit >= 0 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
            }`}>
              {grossProfit >= 0 ? `Net Profit: +₹${grossProfit.toLocaleString()}` : `Net Profit: -₹${Math.abs(grossProfit).toLocaleString()}`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-xs text-slate-500 font-semibold block">Sales Revenue (Inflow)</span>
              <p className="text-xl font-extrabold text-slate-900 mt-1">₹{stats.totalRevenue.toLocaleString()}</p>
              <p className="text-[11px] text-slate-500 mt-2">Generated from {recentSales.length} recorded sales transactions.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-xs text-slate-500 font-semibold block">Purchase Expenses (Outflow)</span>
              <p className="text-xl font-extrabold text-slate-900 mt-1">₹{stats.totalPurchaseExpenses.toLocaleString()}</p>
              <p className="text-[11px] text-slate-500 mt-2">Paid for standing tree cuttings and log conversion.</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Formula: Available Stock = Purchased Logs - Sold Logs</span>
            <span className="font-semibold text-blue-600">Dynamic Firestore Sync</span>
          </div>
        </div>
      </div>

      {/* Recent Purchases, Recent Sales & Recent Invoices Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Purchases */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Recent Purchases</h3>
            </div>
            <Link
              href="/purchases"
              onClick={(event) => { if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigateTo("/purchases", "Loading purchase history…"); }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                <tr>
                  <th className="p-3.5">Landowner</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5 text-right">Logs</th>
                  <th className="p-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPurchases.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-slate-400">
                      No purchases recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentPurchases.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3.5 font-bold text-slate-900">
                        {p.landownerName}
                        <span className="block text-[11px] font-normal text-slate-500">
                          {p.landLocation}
                        </span>
                      </td>
                      <td className="p-3.5">{p.purchaseDate}</td>
                      <td className="p-3.5 text-right font-bold text-slate-900">
                        {p.quantity.toLocaleString()}
                      </td>
                      <td className="p-3.5 text-right font-bold text-blue-600">
                        ₹{p.totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Sales */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Recent Sales</h3>
            </div>
            <Link
              href="/sales"
              onClick={(event) => { if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigateTo("/sales", "Loading sales history…"); }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                <tr>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5 text-right">Logs Sold</th>
                  <th className="p-3.5 text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentSales.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-slate-400">
                      No sales recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentSales.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3.5 font-bold text-slate-900">
                        {s.customerName}
                        <span className="block text-[11px] font-normal text-slate-500">
                          {s.mobileNumber}
                        </span>
                      </td>
                      <td className="p-3.5">{s.saleDate}</td>
                      <td className="p-3.5 text-right font-bold text-slate-900">
                        {s.quantity.toLocaleString()}
                      </td>
                      <td className="p-3.5 text-right font-bold text-emerald-600">
                        ₹{s.totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Invoices Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden mb-6">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Generated Invoices</h3>
              <p className="text-[11px] text-slate-500">Official tax invoices issued to sales customers</p>
            </div>
          </div>
          <Link
            href="/invoices"
            onClick={(event) => { if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigateTo("/invoices", "Loading invoices…"); }}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>Invoice Management</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Logs</th>
                <th className="p-3.5 text-right">Grand Total</th>
                <th className="p-3.5 text-center">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400">
                    No invoices generated yet. Issue invoices from the Invoice Management page.
                  </td>
                </tr>
              ) : (
                recentInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3.5 font-bold text-blue-600 font-mono">
                      {inv.invoiceNumber}
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">
                      {inv.customerName}
                    </td>
                    <td className="p-3.5">{inv.invoiceDate}</td>
                    <td className="p-3.5 text-right font-medium">
                      {Number(inv.quantity).toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-bold text-slate-900">
                      ₹{Number(inv.grandTotal).toLocaleString()}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.paymentStatus === "Paid"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : inv.paymentStatus === "Partial"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}>
                        {inv.paymentStatus || "Paid"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
