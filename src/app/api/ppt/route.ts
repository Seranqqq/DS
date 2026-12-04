import { NextResponse } from "next/server";
import PptxGenJS from "pptxgenjs";

export const runtime = "nodejs";

export async function GET() {
  try {
    const pptx = new PptxGenJS();

    pptx.layout = "LAYOUT_16x9";
    pptx.author = "Madhavan & Co";
    pptx.company = "Madhavan & Co — Casuarina Wood Supply Business";
    pptx.title = "Madhavan & Co — Team Introduction & Business Overview";

    const BLUE = "1D4ED8";
    const DARK = "0F172A";
    const SLATE = "475569";
    const LIGHT_BG = "F8FAFC";
    const WHITE = "FFFFFF";
    const GREEN = "15803D";
    const GREEN_BG = "ECFDF5";
    const BLUE_BG = "EFF6FF";
    const BORDER = "CBD5E1";

    const addHeader = (slide: any, title: string, slideNum: number, subtitle?: string) => {
      slide.background = { color: LIGHT_BG };
      slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: "100%", h: 0.1, fill: { color: BLUE } });
      slide.addText(title, {
        x: 0.6,
        y: 0.3,
        w: 11.2,
        h: 0.5,
        fontSize: 24,
        bold: true,
        color: DARK,
        fontFace: "Arial",
      });
      if (subtitle) {
        slide.addText(subtitle, {
          x: 0.6,
          y: 0.82,
          w: 11.5,
          h: 0.3,
          fontSize: 12,
          color: SLATE,
          fontFace: "Arial",
        });
      }
      slide.addText(`${slideNum}`, {
        x: 12.2,
        y: 6.95,
        w: 0.6,
        h: 0.3,
        fontSize: 11,
        bold: true,
        color: SLATE,
        align: "right",
        fontFace: "Arial",
      });
      slide.addText("Madhavan & Co  •  Casuarina Wood Supply Business", {
        x: 0.6,
        y: 6.95,
        w: 6,
        h: 0.3,
        fontSize: 10,
        color: "94A3B8",
        fontFace: "Arial",
      });
    };

    // SLIDE 1: Cover
    {
      const s = pptx.addSlide();
      s.background = { color: "0F172A" };
      s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.25, h: "100%", fill: { color: BLUE } });
      s.addText("TEAM INTRODUCTION", {
        x: 0.9,
        y: 1.4,
        w: 4.5,
        h: 0.38,
        fontSize: 12,
        bold: true,
        color: "93C5FD",
        charSpacing: 3,
        fontFace: "Arial",
      });
      s.addText("Madhavan & Co", {
        x: 0.9,
        y: 1.9,
        w: 10,
        h: 0.9,
        fontSize: 44,
        bold: true,
        color: WHITE,
        fontFace: "Arial",
      });
      s.addText("Casuarina Wood Supply Business", {
        x: 0.9,
        y: 2.85,
        w: 10,
        h: 0.5,
        fontSize: 22,
        bold: true,
        color: "60A5FA",
        fontFace: "Arial",
      });
      s.addText("Quality products  •  Reasonable prices  •  Reliable service", {
        x: 0.9,
        y: 3.7,
        w: 10,
        h: 0.45,
        fontSize: 15,
        color: "E2E8F0",
        fontFace: "Arial",
      });
      s.addShape(pptx.ShapeType.roundRect, {
        x: 0.9,
        y: 4.8,
        w: 4.3,
        h: 0.55,
        fill: { color: BLUE },
        rectRadius: 0.1,
      });
      s.addText("Presented by our team of 6 members", {
        x: 0.9,
        y: 4.8,
        w: 4.3,
        h: 0.55,
        fontSize: 13,
        bold: true,
        color: WHITE,
        align: "center",
        valign: "middle",
        fontFace: "Arial",
      });
    }

    // SLIDE 2: About Madhavan & Co
    {
      const s = pptx.addSlide();
      addHeader(s, "About Madhavan & Co", 2);
      s.addText(
        "Madhavan & Co is a Casuarina wood supply business. We purchase Casuarina trees, process the wood into different sizes and supply it to customers.",
        { x: 0.6, y: 0.95, w: 12.1, h: 0.6, fontSize: 14, color: SLATE, fontFace: "Arial" }
      );

      const steps = ["Purchase Trees", "Process Wood", "Supply Customers"];
      steps.forEach((t, i) => {
        const x = 0.6 + i * 4.15;
        s.addShape(pptx.ShapeType.roundRect, {
          x,
          y: 1.75,
          w: 3.8,
          h: 0.85,
          fill: { color: BLUE_BG },
          line: { color: "BFDBFE", width: 1 },
          rectRadius: 0.1,
        });
        s.addText(t, { x, y: 1.75, w: 3.8, h: 0.85, fontSize: 15, bold: true, color: BLUE, align: "center", valign: "middle" });
      });

      const stats = [
        ["6", "Team members"],
        ["6", "Departments"],
        ["5", "Product types"],
      ];
      stats.forEach(([num, lbl], i) => {
        const x = 0.6 + i * 4.15;
        s.addShape(pptx.ShapeType.roundRect, {
          x,
          y: 2.8,
          w: 3.8,
          h: 0.95,
          fill: { color: WHITE },
          line: { color: BORDER, width: 1 },
          rectRadius: 0.1,
        });
        s.addText(num, { x, y: 2.85, w: 3.8, h: 0.48, fontSize: 24, bold: true, color: DARK, align: "center" });
        s.addText(lbl, { x, y: 3.32, w: 3.8, h: 0.32, fontSize: 12, color: SLATE, align: "center" });
      });

      s.addText("Our wood is used for", { x: 0.6, y: 4.05, w: 12, h: 0.4, fontSize: 15, bold: true, color: DARK });

      const uses = [
        ["Construction", "Support poles for building work"],
        ["Fencing", "Strong poles for boundaries"],
        ["Agriculture", "Poles for farm use"],
        ["Firewood", "Fuel wood for daily needs"],
      ];
      uses.forEach(([title, desc], i) => {
        const x = 0.6 + i * 3.1;
        s.addShape(pptx.ShapeType.roundRect, {
          x,
          y: 4.55,
          w: 2.85,
          h: 1.85,
          fill: { color: WHITE },
          line: { color: BORDER, width: 1 },
          rectRadius: 0.1,
        });
        s.addText(title, { x: x + 0.15, y: 4.75, w: 2.55, h: 0.4, fontSize: 14, bold: true, color: BLUE });
        s.addText(desc, { x: x + 0.15, y: 5.25, w: 2.55, h: 0.9, fontSize: 12, color: SLATE });
      });
    }

    // SLIDE 3: Vision & Mission
    {
      const s = pptx.addSlide();
      addHeader(s, "Our Vision & Mission", 3);

      s.addShape(pptx.ShapeType.roundRect, {
        x: 0.6,
        y: 1.4,
        w: 5.9,
        h: 4.4,
        fill: { color: WHITE },
        line: { color: "BFDBFE", width: 1.5 },
        rectRadius: 0.15,
      });
      s.addText("Our Vision", { x: 1.0, y: 1.8, w: 5.1, h: 0.5, fontSize: 22, bold: true, color: BLUE });
      s.addText(
        "To become a trusted Casuarina wood supplier by providing quality products, reasonable prices and reliable customer service.",
        { x: 1.0, y: 2.5, w: 5.1, h: 2.5, fontSize: 16, color: DARK, lineSpacingMultiple: 1.4 }
      );

      s.addShape(pptx.ShapeType.roundRect, {
        x: 6.85,
        y: 1.4,
        w: 5.9,
        h: 4.4,
        fill: { color: GREEN_BG },
        line: { color: "A7F3D0", width: 1.5 },
        rectRadius: 0.15,
      });
      s.addText("Our Mission", { x: 7.25, y: 1.8, w: 5.1, h: 0.5, fontSize: 22, bold: true, color: GREEN });
      s.addText(
        "To satisfy customers, create employment opportunities and develop our business successfully.",
        { x: 7.25, y: 2.5, w: 5.1, h: 2.5, fontSize: 16, color: DARK, lineSpacingMultiple: 1.4 }
      );
    }

    // SLIDE 4: Our Team Structure
    {
      const s = pptx.addSlide();
      addHeader(s, "Our Team Structure", 4);
      const roles = [
        ["Owner & Founder", "Business Leadership"],
        ["Business Manager", "Operations & Management"],
        ["Purchase & Farm", "Supervisor"],
        ["Sales & Marketing", "Officer"],
        ["Accounts & Finance", "Officer"],
        ["Production & Logistics", "Supervisor"],
      ];
      roles.forEach(([title, sub], i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 0.6 + col * 4.15;
        const y = 1.3 + row * 2.15;
        s.addShape(pptx.ShapeType.roundRect, {
          x,
          y,
          w: 3.85,
          h: 1.8,
          fill: { color: WHITE },
          line: { color: BORDER, width: 1 },
          rectRadius: 0.12,
        });
        s.addText(title, { x: x + 0.2, y: y + 0.35, w: 3.45, h: 0.45, fontSize: 16, bold: true, color: BLUE, align: "center" });
        s.addText(sub, { x: x + 0.2, y: y + 0.9, w: 3.45, h: 0.5, fontSize: 13, color: SLATE, align: "center" });
      });

      s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 5.85, w: 12.15, h: 0.65, fill: { color: BLUE }, rectRadius: 0.1 });
      s.addText("Owner leads  •  Manager coordinates  •  Four departments execute", {
        x: 0.6,
        y: 5.85,
        w: 12.15,
        h: 0.65,
        fontSize: 14,
        bold: true,
        color: WHITE,
        align: "center",
        valign: "middle",
      });
    }

    // SLIDE 5: Owner & Founder
    {
      const s = pptx.addSlide();
      addHeader(s, "Owner & Founder", 5, "MEMBER 1  |  Owner / Founder / CEO  |  DEPARTMENT: Business Leadership  |  Presented by: ________");
      const items = [
        ["Business Strategy", "Plans strategies and builds the vision and mission of the company."],
        ["Investment", "Invests in the business and makes important growth decisions."],
        ["Team Management", "Manages the team so every department works together properly."],
        ["New Opportunities", "Identifies new opportunities to grow our wood supply business."],
      ];
      items.forEach(([title, desc], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 0.6 + col * 6.2;
        const y = 1.45 + row * 2.5;
        s.addShape(pptx.ShapeType.roundRect, {
          x,
          y,
          w: 5.9,
          h: 2.15,
          fill: { color: WHITE },
          line: { color: BORDER, width: 1 },
          rectRadius: 0.12,
        });
        s.addText(title, { x: x + 0.25, y: y + 0.3, w: 5.4, h: 0.45, fontSize: 17, bold: true, color: BLUE });
        s.addText(desc, { x: x + 0.25, y: y + 0.85, w: 5.4, h: 1.0, fontSize: 13.5, color: SLATE });
      });
    }

    // SLIDE 6: Business Manager
    {
      const s = pptx.addSlide();
      addHeader(s, "Business Manager", 6, "MEMBER 2  |  Business Manager  |  DEPARTMENT: Operations & Management  |  Presented by: ________");
      const items = [
        ["Daily Planning", "Plans the day-to-day work of the company."],
        ["Assigning Responsibilities", "Makes sure every member knows their role."],
        ["Monitoring Activities", "Tracks purchasing, production, sales and accounts."],
        ["Timely Orders", "Ensures customer orders are completed on time."],
        ["Problem Solving", "Finds operational problems and helps solve them."],
      ];
      items.forEach(([title, desc], i) => {
        const col = i < 3 ? i : i - 3;
        const row = i < 3 ? 0 : 1;
        const w = i < 3 ? 3.85 : 5.9;
        const x = 0.6 + col * (w + 0.3);
        const y = 1.45 + row * 2.15;
        s.addShape(pptx.ShapeType.roundRect, {
          x,
          y,
          w,
          h: 1.85,
          fill: { color: WHITE },
          line: { color: BORDER, width: 1 },
          rectRadius: 0.12,
        });
        s.addText(title, { x: x + 0.2, y: y + 0.25, w: w - 0.4, h: 0.4, fontSize: 15, bold: true, color: BLUE });
        s.addText(desc, { x: x + 0.2, y: y + 0.75, w: w - 0.4, h: 0.9, fontSize: 12.5, color: SLATE });
      });
      s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 5.9, w: 12.15, h: 0.6, fill: { color: BLUE_BG }, line: { color: "BFDBFE", width: 1 }, rectRadius: 0.1 });
      s.addText("Objective: efficient workflow, lower expenses, better performance", {
        x: 0.6,
        y: 5.9,
        w: 12.15,
        h: 0.6,
        fontSize: 13.5,
        bold: true,
        color: BLUE,
        align: "center",
        valign: "middle",
      });
    }

    // SLIDE 7: Purchase & Farm Supervision
    {
      const s = pptx.addSlide();
      addHeader(s, "Purchase & Farm Supervision", 7, "Member 3  |  Purchase & Farm Supervisor  |  Purchasing / Raw Materials");

      s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 1.35, w: 4.4, h: 5.1, fill: { color: GREEN_BG }, line: { color: "A7F3D0", width: 1 }, rectRadius: 0.12 });
      s.addText("Every tree is inspected for", { x: 0.85, y: 1.6, w: 3.9, h: 0.45, fontSize: 16, bold: true, color: GREEN });
      ["Height", "Thickness", "Quality", "Condition"].forEach((crit, i) => {
        s.addShape(pptx.ShapeType.roundRect, { x: 0.9, y: 2.25 + i * 0.85, w: 3.8, h: 0.65, fill: { color: WHITE }, rectRadius: 0.08 });
        s.addText(`•  ${crit}`, { x: 1.1, y: 2.25 + i * 0.85, w: 3.4, h: 0.65, fontSize: 14, bold: true, color: DARK, valign: "middle" });
      });

      const tasks = [
        "Contact farmers & landowners who have trees for sale",
        "Inspect trees before making the purchase decision",
        "Negotiate prices with the tree owners",
        "Plan safe, legal harvesting with required permissions",
        "Separate wood by size, length and quality",
      ];
      tasks.forEach((task, i) => {
        const y = 1.35 + i * 1.04;
        s.addShape(pptx.ShapeType.roundRect, { x: 5.3, y, w: 7.45, h: 0.86, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.1 });
        s.addText(`${i + 1}.  ${task}`, { x: 5.55, y, w: 7.0, h: 0.86, fontSize: 13.5, bold: true, color: DARK, valign: "middle" });
      });
    }

    // SLIDE 8: Sales & Marketing
    {
      const s = pptx.addSlide();
      addHeader(s, "Sales & Marketing", 8, "MEMBER 4  |  Sales & Marketing Officer  |  DEPARTMENT: Marketing / Customer Relations  |  Presented by: ________");

      s.addText("How we reach customers", { x: 0.6, y: 1.35, w: 12, h: 0.4, fontSize: 15, bold: true, color: DARK });
      const channels = ["Direct Talk", "Phone Calls", "WhatsApp", "Social Media", "Online Platforms"];
      channels.forEach((c, i) => {
        const x = 0.6 + i * 2.46;
        s.addShape(pptx.ShapeType.roundRect, { x, y: 1.85, w: 2.28, h: 0.9, fill: { color: BLUE_BG }, line: { color: "BFDBFE", width: 1 }, rectRadius: 0.1 });
        s.addText(c, { x, y: 1.85, w: 2.28, h: 0.9, fontSize: 13, bold: true, color: BLUE, align: "center", valign: "middle" });
      });

      s.addText("What I handle", { x: 0.6, y: 3.1, w: 12, h: 0.4, fontSize: 15, bold: true, color: DARK });
      const handles = ["Customer enquiries", "Product & price discussions", "Receiving orders", "Customer relationships"];
      handles.forEach((h, i) => {
        const x = 0.6 + (i % 2) * 6.2;
        const y = 3.6 + Math.floor(i / 2) * 1.0;
        s.addShape(pptx.ShapeType.roundRect, { x, y, w: 5.9, h: 0.8, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.1 });
        s.addText(`✓  ${h}`, { x: x + 0.25, y, w: 5.4, h: 0.8, fontSize: 14, bold: true, color: DARK, valign: "middle" });
      });

      s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 5.8, w: 12.15, h: 0.65, fill: { color: BLUE }, rectRadius: 0.1 });
      s.addText("Goal: increase sales, attract new customers, build our name", {
        x: 0.6,
        y: 5.8,
        w: 12.15,
        h: 0.65,
        fontSize: 14,
        bold: true,
        color: WHITE,
        align: "center",
        valign: "middle",
      });
    }

    // SLIDE 9: Accounts & Finance
    {
      const s = pptx.addSlide();
      addHeader(s, "Accounts & Finance", 9, "MEMBER 5  |  Accounts & Finance Officer  |  DEPARTMENT: Finance / Accounts  |  Presented by: ________");

      s.addText("Expenses we track", { x: 0.6, y: 1.35, w: 6.5, h: 0.4, fontSize: 16, bold: true, color: DARK });
      const expenses = [
        "Tree purchasing cost",
        "Cutting charges",
        "Worker salaries",
        "Transportation",
        "Loading & unloading",
        "Storage & other costs",
      ];
      expenses.forEach((exp, i) => {
        const x = 0.6 + (i % 2) * 3.35;
        const y = 1.9 + Math.floor(i / 2) * 1.25;
        s.addShape(pptx.ShapeType.roundRect, { x, y, w: 3.15, h: 1.0, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.1 });
        s.addText(exp, { x: x + 0.15, y, w: 2.85, h: 1.0, fontSize: 13.5, bold: true, color: DARK, align: "center", valign: "middle" });
      });

      s.addShape(pptx.ShapeType.roundRect, { x: 7.5, y: 1.9, w: 5.25, h: 3.5, fill: { color: BLUE_BG }, line: { color: "93C5FD", width: 1.5 }, rectRadius: 0.15 });
      s.addText("Profit = Sales − Expenses", { x: 7.7, y: 2.35, w: 4.85, h: 0.6, fontSize: 18, bold: true, color: BLUE, align: "center" });
      s.addText("₹15,000", { x: 7.7, y: 3.25, w: 4.85, h: 0.8, fontSize: 36, bold: true, color: GREEN, align: "center" });
      s.addText("₹50,000 − ₹35,000", { x: 7.7, y: 4.15, w: 4.85, h: 0.5, fontSize: 15, color: SLATE, align: "center" });
    }

    // SLIDE 10: Production & Logistics
    {
      const s = pptx.addSlide();
      addHeader(s, "Production & Logistics", 10, "Member 6  |  Production & Logistics Supervisor  |  Production / Transportation");

      const ops = [
        ["Remove branches", "Clear unwanted branches from harvested trees"],
        ["Cut & sort", "Cut to required lengths, sort by thickness, size, quality"],
        ["Store & organise", "Arrange the wood neatly in our storage area"],
        ["Load & deliver", "Loading, unloading and safe, on-time delivery"],
        ["Worker Safety", "Safety procedures and protective equipment during cutting and handling."],
      ];
      ops.forEach(([title, desc], i) => {
        const y = 1.35 + i * 1.05;
        s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y, w: 12.15, h: 0.9, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.1 });
        s.addText(title, { x: 0.9, y, w: 2.8, h: 0.9, fontSize: 14, bold: true, color: BLUE, valign: "middle" });
        s.addText(desc, { x: 3.8, y, w: 8.7, h: 0.9, fontSize: 13, color: DARK, valign: "middle" });
      });
    }

    // SLIDE 11: How Our Business Works
    {
      const s = pptx.addSlide();
      addHeader(s, "How Our Business Works", 11);
      const workflow = [
        ["STEP 1", "Tree Purchase", "Purchase Supervisor"],
        ["STEP 2", "Harvesting", "Purchase & Farm team"],
        ["STEP 3", "Cutting & Sorting", "Production Supervisor"],
        ["STEP 4", "Storage", "Production Supervisor"],
        ["STEP 5", "Sales & Orders", "Sales Officer"],
        ["STEP 6", "Delivery", "Logistics Supervisor"],
        ["STEP 7", "Accounts", "Finance Officer"],
      ];
      workflow.forEach(([step, title, role], i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = 0.6 + col * 3.1;
        const y = 1.3 + row * 2.15;
        s.addShape(pptx.ShapeType.roundRect, { x, y, w: 2.85, h: 1.85, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.1 });
        s.addText(step, { x: x + 0.15, y: y + 0.2, w: 2.55, h: 0.3, fontSize: 11, bold: true, color: BLUE });
        s.addText(title, { x: x + 0.15, y: y + 0.55, w: 2.55, h: 0.5, fontSize: 15, bold: true, color: DARK });
        s.addText(role, { x: x + 0.15, y: y + 1.15, w: 2.55, h: 0.45, fontSize: 12, color: SLATE });
      });

      s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 5.75, w: 12.15, h: 0.75, fill: { color: BLUE_BG }, line: { color: "BFDBFE", width: 1 }, rectRadius: 0.1 });
      s.addText(
        "Owner and Business Manager guide and coordinate every stage so that all departments work together to complete customer orders on time.",
        { x: 0.85, y: 5.75, w: 11.65, h: 0.75, fontSize: 13, bold: true, color: DARK, align: "center", valign: "middle" }
      );
    }

    // SLIDE 12: Our Products & Customers
    {
      const s = pptx.addSlide();
      addHeader(s, "Our Products & Customers", 12);

      s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 1.35, w: 5.9, h: 4.9, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.12 });
      s.addText("Our Products", { x: 0.95, y: 1.65, w: 5.2, h: 0.45, fontSize: 18, bold: true, color: BLUE });
      const products = ["Casuarina poles (different sizes)", "Fencing poles", "Construction-support poles", "Agricultural poles", "Firewood"];
      products.forEach((p, i) => {
        s.addText(`•  ${p}`, { x: 0.95, y: 2.3 + i * 0.65, w: 5.2, h: 0.45, fontSize: 14, color: DARK });
      });

      s.addShape(pptx.ShapeType.roundRect, { x: 6.85, y: 1.35, w: 5.9, h: 4.9, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.12 });
      s.addText("Our Customers", { x: 7.2, y: 1.65, w: 5.2, h: 0.45, fontSize: 18, bold: true, color: GREEN });
      const customers = ["Farmers", "Construction contractors", "Builders", "Landowners", "Wood dealers", "Others needing Casuarina wood"];
      customers.forEach((c, i) => {
        s.addText(`•  ${c}`, { x: 7.2, y: 2.3 + i * 0.6, w: 5.2, h: 0.45, fontSize: 14, color: DARK });
      });
    }

    // SLIDE 13: Why Choose & Thank You
    {
      const s = pptx.addSlide();
      addHeader(s, "Why Choose Madhavan & Co", 13);

      const reasons = [
        ["Quality Products", "Good raw materials, sorted by size and quality."],
        ["Reasonable Prices", "Fair prices with controlled, efficient expenses."],
        ["Reliable Service", "Orders completed and delivered on time."],
        ["Safe & Legal", "Permitted harvesting and worker safety."],
      ];
      reasons.forEach(([title, desc], i) => {
        const x = 0.6 + i * 3.1;
        s.addShape(pptx.ShapeType.roundRect, { x, y: 1.3, w: 2.85, h: 2.2, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.1 });
        s.addText(title, { x: x + 0.15, y: 1.5, w: 2.55, h: 0.45, fontSize: 15, bold: true, color: BLUE });
        s.addText(desc, { x: x + 0.15, y: 2.05, w: 2.55, h: 1.1, fontSize: 12.5, color: SLATE });
      });

      s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 3.85, w: 12.15, h: 2.75, fill: { color: "0F172A" }, rectRadius: 0.15 });
      s.addText("Thank You", { x: 0.6, y: 4.1, w: 12.15, h: 0.7, fontSize: 32, bold: true, color: WHITE, align: "center" });
      s.addText("Madhavan & Co  |  Casuarina Wood Supply", { x: 0.6, y: 4.85, w: 12.15, h: 0.4, fontSize: 15, bold: true, color: "60A5FA", align: "center" });
      s.addText("Any questions?   •   Owner  •  Manager  •  Purchase  •  Sales  •  Accounts  •  Production  •  Our team", {
        x: 0.6,
        y: 5.5,
        w: 12.15,
        h: 0.45,
        fontSize: 13,
        color: "CBD5E1",
        align: "center",
      });
    }

    const buffer = (await pptx.write({ outputType: "nodebuffer" })) as Buffer;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": 'attachment; filename="Madhavan-and-Co-Presentation.pptx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err: any) {
    console.error("Error generating PPTX:", err);
    return NextResponse.json({ error: "Failed to generate presentation" }, { status: 500 });
  }
}
