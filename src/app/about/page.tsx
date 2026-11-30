"use client";
import { useEffect } from "react";
import Layout from "../../components/Layout";
import Header from "../../components/Header";
import { Trees, Sprout, Axe, Handshake, ShieldCheck } from "lucide-react";
import { useLoading } from "../../context/LoadingProvider";

const sections = [
  ["About Our Business", "Sawwood Trading manages the practical journey of sawwood from standing trees to useful wooden logs. We work with landowners who wish to sell trees and with customers who rely on logs for their business and projects. Our work brings these relationships together through clear records, careful coordination and dependable service."],
  ["Our Business Activities", "Our activities include assessing standing sawwood, agreeing purchase terms, coordinating felling and cutting, recording log quantities, arranging available stock and supplying logs to customers. Purchase and sales records help us keep quantities and transaction details visible throughout the trading process."],
  ["Purchasing Sawwood Trees from Landowners", "We work directly with landowners to understand the location and condition of their sawwood trees. Each purchase is recorded with the landowner's contact details, land location, date, log quantity and agreed total amount. Clear documentation supports a straightforward understanding of each purchase."],
  ["Cutting and Processing Wooden Logs", "After trees are acquired, they are cut and prepared as wooden logs for supply. The processing stage is coordinated with attention to the agreed requirements and practical handling of the timber. Quantities are recorded so available stock can be tracked against completed sales."],
  ["Selling Wooden Logs to Customers", "We supply sawwood logs to customers based on their requirements and available stock. Each sale records the customer, date, quantity and agreed amount. Invoices can be issued separately for completed sales when required, keeping invoice details linked to the underlying transaction."],
  ["Our Business Approach", "We aim to make every stage understandable and accountable. Accurate transaction records, consistent communication and a considered approach to stock help us coordinate between landowners, processing and buyers."],
  ["Quality and Customer Relationships", "We value long-term relationships built on responsiveness, clear information and reliable coordination. We listen to customer requirements, provide straightforward transaction details and work to maintain confidence through each interaction."],
];

export default function AboutPage() {
  const { setPageReady } = useLoading();

  useEffect(() => {
    setPageReady("/about");
  }, [setPageReady]);

  return (
    <Layout>
      <Header title="About Sawwood Trading" subtitle="Our work, values and approach" />
      <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <div className="rounded-3xl bg-blue-600 p-8 text-white lg:sticky lg:top-8 lg:h-fit shadow-md shadow-blue-500/20">
          <Trees className="h-10 w-10 text-white" />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[.18em] text-blue-200">Sawwood Trading</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight">Connecting landowners, timber and customers.</h2>
          <p className="mt-4 leading-7 text-blue-100 text-sm font-normal">A focused sawwood trading business built around careful coordination and clear records.</p>
        </div>
        <div className="space-y-4">
          {sections.map(([title, body], i) => (
            <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-sm transition-shadow">
              <div className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  {i === 0 ? <Sprout /> : i === 2 ? <Handshake /> : i === 6 ? <ShieldCheck /> : <Axe />}
                </span>
                <div>
                  <h3 className="font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 font-normal">{body}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Layout>
  );
}
