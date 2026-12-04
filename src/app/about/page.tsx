"use client";

import React, { useEffect, useState, useCallback } from "react";
import Layout from "../../components/Layout";
import Header from "../../components/Header";
import {
  Trees,
  Scissors,
  Truck,
  Home,
  Shield,
  Sprout,
  Flame,
  Eye,
  Target,
  UserCheck,
  ListChecks,
  Megaphone,
  Calculator,
  Lightbulb,
  Coins,
  Users,
  TrendingUp,
  ClipboardCheck,
  Search,
  Clock,
  AlertTriangle,
  Handshake,
  Scale,
  FileSignature,
  ArrowDownWideNarrow,
  Phone,
  MessageCircle,
  Share2,
  Globe,
  Warehouse,
  HardHat,
  GitBranch,
  Star,
  Tag,
  Download,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Presentation,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useLoading } from "../../context/LoadingProvider";
import {
  CasuarinaForestIllustration,
  TreeInspectionIllustration,
  StackedLogsIllustration,
  FencingPolesIllustration,
  LogTruckIllustration,
} from "../../components/AboutIllustrations";

const SLIDE_TITLES = [
  "Madhavan & Co — Cover",
  "About Madhavan & Co",
  "Our Vision & Mission",
  "Our Team Structure",
  "Owner & Founder",
  "Business Manager",
  "Purchase & Farm Supervision",
  "Sales & Marketing",
  "Accounts & Finance",
  "Production & Logistics",
  "How Our Business Works",
  "Our Products & Customers",
  "Why Choose & Thank You",
];

function SlideShell({
  slideNumber,
  children,
}: {
  slideNumber: number;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:min-h-[540px]">
      <div className="flex-1">{children}</div>
      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
        <span>Madhavan &amp; Co  •  Casuarina Wood Supply Business</span>
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-100 px-2 font-semibold text-slate-700">
          {slideNumber}
        </span>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const { setPageReady } = useLoading();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [viewMode, setViewMode] = useState<"deck" | "all">("deck");
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");

  useEffect(() => {
    setPageReady("/about");
  }, [setPageReady]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((s) => (s > 0 ? s - 1 : s));
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlide((s) => (s < SLIDE_TITLES.length - 1 ? s + 1 : s));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== "deck") return;
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, prevSlide, nextSlide]);

  const handleDownloadPPT = async () => {
    setDownloading(true);
    setDownloadMessage("");
    try {
      const response = await fetch("/api/ppt");
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Madhavan-and-Co-Presentation.pptx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setDownloadMessage("Presentation downloaded: Madhavan-and-Co-Presentation.pptx");
      setTimeout(() => setDownloadMessage(""), 5000);
    } catch (err) {
      console.error("Failed to download PPT:", err);
      setDownloadMessage("Unable to generate PPT. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const slides: React.ReactNode[] = [
    // SLIDE 1: Cover
    <div
      key={1}
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-6 text-white shadow-md sm:p-10 lg:min-h-[540px]"
    >
      <div className="grid h-full items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="flex flex-col justify-center">
          <span className="inline-flex w-fit items-center rounded-full border border-blue-400/30 bg-blue-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
            TEAM INTRODUCTION
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
            Madhavan &amp; Co
          </h2>
          <p className="mt-3 text-lg font-semibold text-blue-300 sm:text-xl">
            Casuarina Wood Supply Business
          </p>
          <p className="mt-5 text-sm font-medium text-slate-200 sm:text-base">
            Quality products &nbsp;•&nbsp; Reasonable prices &nbsp;•&nbsp; Reliable service
          </p>
          <div className="mt-8 inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm">
            <Users className="h-4 w-4" />
            <span>Presented by our team of 6 members</span>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-white/15 shadow-xl">
          <CasuarinaForestIllustration className="h-auto w-full" />
        </div>
      </div>
    </div>,

    // SLIDE 2: About Madhavan & Co
    <SlideShell key={2} slideNumber={2}>
      <h2 className="text-2xl font-bold text-slate-900">About Madhavan &amp; Co</h2>
      <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-600 sm:text-base">
        Madhavan &amp; Co is a Casuarina wood supply business. We purchase Casuarina trees, process the wood into different sizes and supply it to customers.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Trees, label: "Purchase Trees" },
          { icon: Scissors, label: "Process Wood" },
          { icon: Truck, label: "Supply Customers" },
        ].map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-600 text-white">
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-semibold text-slate-900">{label}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ["6", "Team members"],
          ["6", "Departments"],
          ["5", "Product types"],
        ].map(([num, label]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-center"
          >
            <p className="text-2xl font-bold text-blue-700">{num}</p>
            <p className="text-xs font-medium text-slate-600">{label}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-700">
        Our wood is used for
      </h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Home, title: "Construction", desc: "Support poles for building work" },
          { icon: Shield, title: "Fencing", desc: "Strong poles for boundaries" },
          { icon: Sprout, title: "Agriculture", desc: "Poles for farm use" },
          { icon: Flame, title: "Firewood", desc: "Fuel wood for daily needs" },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Icon className="h-4 w-4" />
              </span>
              <h4 className="font-bold text-slate-900">{title}</h4>
            </div>
            <p className="mt-2 text-xs text-slate-600">{desc}</p>
          </div>
        ))}
      </div>
    </SlideShell>,

    // SLIDE 3: Our Vision & Mission
    <SlideShell key={3} slideNumber={3}>
      <h2 className="text-2xl font-bold text-slate-900">Our Vision &amp; Mission</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-center rounded-2xl border border-blue-200 bg-blue-50/60 p-7">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-white">
            <Eye className="h-6 w-6" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-slate-900">Our Vision</h3>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            To become a trusted Casuarina wood supplier by providing quality products, reasonable prices and reliable customer service.
          </p>
        </div>

        <div className="flex flex-col justify-center rounded-2xl border border-emerald-200 bg-emerald-50/60 p-7">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-600 text-white">
            <Target className="h-6 w-6" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-slate-900">Our Mission</h3>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            To satisfy customers, create employment opportunities and develop our business successfully.
          </p>
        </div>
      </div>
    </SlideShell>,

    // SLIDE 4: Our Team Structure
    <SlideShell key={4} slideNumber={4}>
      <h2 className="text-2xl font-bold text-slate-900">Our Team Structure</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: UserCheck, title: "Owner & Founder", sub: "Business Leadership" },
          { icon: ListChecks, title: "Business Manager", sub: "Operations & Management" },
          { icon: Trees, title: "Purchase & Farm", sub: "Supervisor" },
          { icon: Megaphone, title: "Sales & Marketing", sub: "Officer" },
          { icon: Calculator, title: "Accounts & Finance", sub: "Officer" },
          { icon: Truck, title: "Production & Logistics", sub: "Supervisor" },
        ].map(({ icon: Icon, title, sub }) => (
          <div
            key={title}
            className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/50 p-5 text-center"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600 text-white">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-3 font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs font-medium text-slate-500">{sub}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white">
        Owner leads &nbsp;•&nbsp; Manager coordinates &nbsp;•&nbsp; Four departments execute
      </div>
    </SlideShell>,

    // SLIDE 5: Owner & Founder
    <SlideShell key={5} slideNumber={5}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3.5">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-white">
            <UserCheck className="h-6 w-6" />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              MEMBER 1
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Owner &amp; Founder</h2>
            <p className="text-xs font-medium text-slate-500">
              Owner / Founder / CEO &nbsp;|&nbsp; DEPARTMENT: Business Leadership
            </p>
          </div>
        </div>
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
          Presented by: ________
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[
          {
            icon: Lightbulb,
            title: "Business Strategy",
            desc: "Plans strategies and builds the vision and mission of the company.",
          },
          {
            icon: Coins,
            title: "Investment",
            desc: "Invests in the business and makes important growth decisions.",
          },
          {
            icon: Users,
            title: "Team Management",
            desc: "Manages the team so every department works together properly.",
          },
          {
            icon: TrendingUp,
            title: "New Opportunities",
            desc: "Identifies new opportunities to grow our wood supply business.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-bold text-slate-900">{title}</h3>
            </div>
            <p className="mt-2.5 text-sm text-slate-600">{desc}</p>
          </div>
        ))}
      </div>
    </SlideShell>,

    // SLIDE 6: Business Manager
    <SlideShell key={6} slideNumber={6}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3.5">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-white">
            <ListChecks className="h-6 w-6" />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              MEMBER 2
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Business Manager</h2>
            <p className="text-xs font-medium text-slate-500">
              Business Manager &nbsp;|&nbsp; DEPARTMENT: Operations &amp; Management
            </p>
          </div>
        </div>
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
          Presented by: ________
        </span>
      </div>

      <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: ClipboardCheck, title: "Daily Planning", desc: "Plans the day-to-day work of the company." },
          { icon: Users, title: "Assigning Responsibilities", desc: "Makes sure every member knows their role." },
          { icon: Search, title: "Monitoring Activities", desc: "Tracks purchasing, production, sales and accounts." },
          { icon: Clock, title: "Timely Orders", desc: "Ensures customer orders are completed on time." },
          { icon: AlertTriangle, title: "Problem Solving", desc: "Finds operational problems and helps solve them." },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            </div>
            <p className="mt-2 text-xs text-slate-600">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-center text-sm font-semibold text-blue-800">
        Objective: efficient workflow, lower expenses, better performance
      </div>
    </SlideShell>,

    // SLIDE 7: Purchase & Farm Supervision
    <SlideShell key={7} slideNumber={7}>
      <h2 className="text-2xl font-bold text-slate-900">Purchase &amp; Farm Supervision</h2>
      <p className="mt-1 text-xs font-semibold text-blue-600">
        Member 3 &nbsp;|&nbsp; Purchase &amp; Farm Supervisor &nbsp;|&nbsp; Purchasing / Raw Materials
      </p>

      <div className="mt-5 grid items-center gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <div className="mx-auto w-full max-w-[240px] overflow-hidden rounded-2xl border border-slate-200">
            <TreeInspectionIllustration className="h-auto w-full" />
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Every tree is inspected for
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {["Height", "Thickness", "Quality", "Condition"].map((c) => (
                <span
                  key={c}
                  className="rounded-lg bg-white px-3 py-1.5 text-center text-xs font-semibold text-slate-800 shadow-xs"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { icon: Handshake, text: "Contact farmers & landowners who have trees for sale" },
            { icon: Search, text: "Inspect trees before making the purchase decision" },
            { icon: Scale, text: "Negotiate prices with the tree owners" },
            { icon: FileSignature, text: "Plan safe, legal harvesting with required permissions" },
            { icon: ArrowDownWideNarrow, text: "Separate wood by size, length and quality" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-3.5"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-sm font-medium text-slate-800">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>,

    // SLIDE 8: Sales & Marketing
    <SlideShell key={8} slideNumber={8}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3.5">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-white">
            <Megaphone className="h-6 w-6" />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              MEMBER 4
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Sales &amp; Marketing</h2>
            <p className="text-xs font-medium text-slate-500">
              Sales &amp; Marketing Officer &nbsp;|&nbsp; DEPARTMENT: Marketing / Customer Relations
            </p>
          </div>
        </div>
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
          Presented by: ________
        </span>
      </div>

      <h3 className="mt-5 text-sm font-bold text-slate-800">How we reach customers</h3>
      <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { icon: Handshake, label: "Direct Talk" },
          { icon: Phone, label: "Phone Calls" },
          { icon: MessageCircle, label: "WhatsApp" },
          { icon: Share2, label: "Social Media" },
          { icon: Globe, label: "Online Platforms" },
        ].map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex flex-col items-center rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-center"
          >
            <Icon className="h-5 w-5 text-blue-600" />
            <span className="mt-2 text-xs font-semibold text-slate-800">{label}</span>
          </div>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold text-slate-800">What I handle</h3>
      <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
        {[
          "Customer enquiries",
          "Product & price discussions",
          "Receiving orders",
          "Customer relationships",
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white">
        Goal: increase sales, attract new customers, build our name
      </div>
    </SlideShell>,

    // SLIDE 9: Accounts & Finance
    <SlideShell key={9} slideNumber={9}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3.5">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-white">
            <Calculator className="h-6 w-6" />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              MEMBER 5
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Accounts &amp; Finance</h2>
            <p className="text-xs font-medium text-slate-500">
              Accounts &amp; Finance Officer &nbsp;|&nbsp; DEPARTMENT: Finance / Accounts
            </p>
          </div>
        </div>
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
          Presented by: ________
        </span>
      </div>

      <div className="mt-6 grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Expenses we track</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              "Tree purchasing cost",
              "Cutting charges",
              "Worker salaries",
              "Transportation",
              "Loading & unloading",
              "Storage & other costs",
            ].map((expense) => (
              <div
                key={expense}
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-800"
              >
                {expense}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-center">
          <p className="text-base font-bold text-blue-700">Profit = Sales − Expenses</p>
          <p className="mt-4 text-4xl font-bold text-emerald-700">₹15,000</p>
          <p className="mt-2 text-sm font-medium text-slate-600">₹50,000 − ₹35,000</p>
        </div>
      </div>
    </SlideShell>,

    // SLIDE 10: Production & Logistics
    <SlideShell key={10} slideNumber={10}>
      <h2 className="text-2xl font-bold text-slate-900">Production &amp; Logistics</h2>
      <p className="mt-1 text-xs font-semibold text-blue-600">
        Member 6 &nbsp;|&nbsp; Production &amp; Logistics Supervisor &nbsp;|&nbsp; Production / Transportation
      </p>

      <div className="mt-5 grid items-center gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl border border-slate-200">
          <StackedLogsIllustration className="h-auto w-full" />
        </div>

        <div className="space-y-3">
          {[
            { icon: Scissors, title: "Remove branches", desc: "Clear unwanted branches from harvested trees" },
            { icon: ArrowDownWideNarrow, title: "Cut & sort", desc: "Cut to required lengths, sort by thickness, size, quality" },
            { icon: Warehouse, title: "Store & organise", desc: "Arrange the wood neatly in our storage area" },
            { icon: Truck, title: "Load & deliver", desc: "Loading, unloading and safe, on-time delivery" },
            { icon: HardHat, title: "Worker Safety", desc: "Safety procedures and protective equipment during cutting and handling." },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-3.5"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="mt-0.5 text-xs text-slate-600">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>,

    // SLIDE 11: How Our Business Works
    <SlideShell key={11} slideNumber={11}>
      <h2 className="text-2xl font-bold text-slate-900">How Our Business Works</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { step: "STEP 1", icon: Trees, title: "Tree Purchase", role: "Purchase Supervisor" },
          { step: "STEP 2", icon: HardHat, title: "Harvesting", role: "Purchase & Farm team" },
          { step: "STEP 3", icon: Scissors, title: "Cutting & Sorting", role: "Production Supervisor" },
          { step: "STEP 4", icon: Warehouse, title: "Storage", role: "Production Supervisor" },
          { step: "STEP 5", icon: Megaphone, title: "Sales & Orders", role: "Sales Officer" },
          { step: "STEP 6", icon: Truck, title: "Delivery", role: "Logistics Supervisor" },
          { step: "STEP 7", icon: Calculator, title: "Accounts", role: "Finance Officer" },
        ].map(({ step, icon: Icon, title, role }) => (
          <div key={step} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-blue-600">{step}</span>
              <Icon className="h-4 w-4 text-blue-600" />
            </div>
            <h3 className="mt-2 font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs text-slate-500">{role}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm font-medium text-slate-800">
        <GitBranch className="h-5 w-5 shrink-0 text-blue-600" />
        <span>
          Owner and Business Manager guide and coordinate every stage so that all departments work together to complete customer orders on time.
        </span>
      </div>
    </SlideShell>,

    // SLIDE 12: Our Products & Customers
    <SlideShell key={12} slideNumber={12}>
      <h2 className="text-2xl font-bold text-slate-900">Our Products &amp; Customers</h2>
      <div className="mt-5 grid items-center gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl border border-slate-200">
          <FencingPolesIllustration className="h-auto w-full" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
            <h3 className="text-base font-bold text-blue-700">Our Products</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {[
                "Casuarina poles (different sizes)",
                "Fencing poles",
                "Construction-support poles",
                "Agricultural poles",
                "Firewood",
              ].map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
            <h3 className="text-base font-bold text-emerald-700">Our Customers</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {[
                "Farmers",
                "Construction contractors",
                "Builders",
                "Landowners",
                "Wood dealers",
                "Others needing Casuarina wood",
              ].map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SlideShell>,

    // SLIDE 13: Why Choose Madhavan & Co & Thank You
    <SlideShell key={13} slideNumber={13}>
      <h2 className="text-2xl font-bold text-slate-900">Why Choose Madhavan &amp; Co</h2>
      <div className="mt-5 grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="grid gap-3.5 sm:grid-cols-2">
          {[
            { icon: Star, title: "Quality Products", desc: "Good raw materials, sorted by size and quality." },
            { icon: Tag, title: "Reasonable Prices", desc: "Fair prices with controlled, efficient expenses." },
            { icon: Clock, title: "Reliable Service", desc: "Orders completed and delivered on time." },
            { icon: Shield, title: "Safe & Legal", desc: "Permitted harvesting and worker safety." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="font-bold text-slate-900">{title}</h3>
              </div>
              <p className="mt-2 text-xs text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
        <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl border border-slate-200">
          <LogTruckIllustration className="h-auto w-full" />
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-slate-900 p-6 text-center text-white">
        <h3 className="text-2xl font-bold">Thank You</h3>
        <p className="mt-1 text-sm font-semibold text-blue-300">
          Madhavan &amp; Co &nbsp;|&nbsp; Casuarina Wood Supply
        </p>
        <p className="mt-2 text-xs text-slate-300">Any questions?</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {["Owner", "Manager", "Purchase", "Sales", "Accounts", "Production", "Our team"].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </SlideShell>,
  ];

  return (
    <Layout>
      <Header
        title="About Madhavan & Co"
        subtitle="Casuarina Wood Supply Business — Company Presentation (13 Slides)"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setViewMode(viewMode === "deck" ? "all" : "deck")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
            >
              {viewMode === "deck" ? (
                <>
                  <LayoutGrid className="h-4 w-4 text-blue-600" />
                  <span>View All Slides</span>
                </>
              ) : (
                <>
                  <Presentation className="h-4 w-4 text-blue-600" />
                  <span>Slide Deck Mode</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadPPT}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 shadow-sm transition-all"
            >
              {downloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Downloading PPT…</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download PPT (.pptx)</span>
                </>
              )}
            </button>
          </div>
        }
      />

      {downloadMessage && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{downloadMessage}</span>
        </div>
      )}

      {viewMode === "deck" ? (
        <div className="space-y-4">
          {/* Slide Navigation Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={prevSlide}
                disabled={currentSlide === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <button
                onClick={nextSlide}
                disabled={currentSlide === slides.length - 1}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="text-xs font-semibold text-slate-600">
              Slide {currentSlide + 1} of {slides.length}:{" "}
              <span className="text-blue-700">{SLIDE_TITLES[currentSlide]}</span>
            </div>

            {/* Slide Number Pills */}
            <div className="flex flex-wrap items-center gap-1">
              {SLIDE_TITLES.map((title, idx) => (
                <button
                  key={title}
                  title={title}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-7 w-7 rounded-lg text-xs font-semibold transition-all ${
                    currentSlide === idx
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Active Slide */}
          <div>{slides[currentSlide]}</div>
        </div>
      ) : (
        <div className="space-y-6">
          {slides.map((slide, idx) => (
            <div key={idx}>{slide}</div>
          ))}
        </div>
      )}
    </Layout>
  );
}
