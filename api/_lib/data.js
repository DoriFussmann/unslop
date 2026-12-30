// The sample company and its "attached file". Everything here is mock data.
// The file is deliberately a realistic export: some cells are blank, pending or point to
// documents that are not attached. That is where a one-shot answer has to guess.
// Shared by the serverless functions (as context) and the client (as the attachment preview).

export const COMPANY = "Tallybird";
export const COMPANY_LINE =
  "Tallybird (mock company): AI back-office for independent restaurant groups. Seed stage, US.";
export const ATTACHMENT = "Tallybird_Financials_Sep-Nov_2026.xlsx";

export const AGENTS = {
  jade: { name: "Jade", role: "Finance", color: "#10b981" },
  gideon: { name: "Gideon", role: "Data & KPIs", color: "#f59e0b" },
  aria: { name: "Aria", role: "Product", color: "#8b5cf6" },
  vera: { name: "Vera", role: "R&D", color: "#6366f1" },
  leo: { name: "Leo", role: "Sales & Marketing", color: "#f43f5e" },
  ellis: { name: "Ellis", role: "HR", color: "#db2777" },
  dante: { name: "Dante", role: "Wall Street Insider (Funding)", color: "#0d9488" },
  salomon: { name: "Salomon", role: "Industry", color: "#64748b" },
  lella: { name: "Lella", role: "Narrative & Pitch", color: "#0ea5e9" },
};

export const SECTIONS = {
  pnl: {
    label: "P&L",
    text: `P&L, USD thousands (Sep 2026 | Oct 2026 | Nov 2026)
Subscription revenue: 182.4 | 196.9 | 211.3
Payments revenue: 21.6 | 24.1 | 27.9
Total revenue: 204.0 | 221.0 | 239.2
Cost of revenue: 61.2 | 64.1 | 67.0
Gross profit: 142.8 | 156.9 | 172.2
R&D: 148.0 | 151.5 | 158.2
Sales & Marketing: 96.4 | 118.7 | 109.3
G&A: 41.8 | 43.0 | 47.6
Total operating expenses: 286.2 | 313.2 | 315.1
Operating loss: -143.4 | -156.3 | -142.9`,
  },
  cash: {
    label: "Cash",
    text: `Cash, USD thousands (Sep 2026 | Oct 2026 | Nov 2026)
Opening cash: 2,412.0 | 2,262.1 | 2,098.4
Net burn: 149.9 | 163.7 | 149.7
Closing cash: 2,262.1 | 2,098.4 | 1,948.7
Debt: none. Last round: Seed, closed Feb 2026 (amount not in this file).
Runway target and fundraising plan: not in this file.`,
  },
  opex: {
    label: "OpEx detail",
    text: `Operating expense detail, USD thousands (Sep 2026 | Oct 2026 | Nov 2026)
R&D payroll: 131.5 | 134.0 | 139.6
R&D contractors: 9.0 | 9.0 | 9.0
R&D software and tools: 7.5 | 8.5 | 9.6
S&M payroll: 58.9 | 60.2 | 63.8
Paid acquisition: 21.0 | 22.5 | 26.0
Events and sponsorships: 3.5 | 23.0 | 6.5
Sales tools and data: 13.0 | 13.0 | 13.0
G&A payroll: 27.3 | 27.3 | 27.3
Legal and accounting: 6.0 | 7.2 | 11.4
Office, insurance, other: 8.5 | 8.5 | 8.9
Notes from finance: October events include a 19.5 regional restaurant show sponsorship (one-off).
November legal includes 4.2 for payments licensing advice (one-off).`,
  },
  kpis: {
    label: "KPIs",
    text: `KPIs (Sep 2026 | Oct 2026 | Nov 2026)
Restaurant groups (customers), end of month: 148 | 157 | 166
Locations live, end of month: 612 | 655 | 701
New groups: 11 | 12 | 13
Churned groups: 2 | 3 | 4
Supplier invoices processed (thousands): 412 | 447 | 489
Invoice auto-coding accuracy: 93.1% | 93.8% | 94.6%
Churn reasons: not tracked in this export
Net revenue retention: TBC, finance to confirm
CAC payback: TBC
FY26 budget and targets: see board pack (not attached)`,
  },
  sales: {
    label: "Sales pipeline",
    text: `Sales & marketing (Sep 2026 | Oct 2026 | Nov 2026)
Qualified leads: 96 | 131 | 118
Leads from paid: 41 | 44 | 52
Leads from events: 6 | 38 | 11
Leads from referrals and inbound: 49 | 49 | 55
Opportunities closed (won + lost): 46 | 46 | 57
Won: 11 | 12 | 13
Win rate: 24% | (blank) | 23%
Average sales cycle, days: 49 | n/a | 46
Open pipeline at end of Nov: 38 opportunities, 1,420 thousand in annual contract value.
Lost-deal reasons, Sep to Nov (113 losses): 42 chose an accounting-suite bundle, 29 price, 26 timing, 16 other.`,
  },
  product: {
    label: "Product",
    text: `Product (Sep 2026 | Oct 2026 | Nov 2026)
Shipped: nothing major in Sep | Bill Pay v2 (Oct 9) | Supplier price alerts (Nov 18)
Uptime: 99.93% | 99.97% | (not reported yet)
Incidents: none | none | one, Nov 14, 47 minutes, invoice ingestion queue (root cause: post-mortem pending)
Support tickets: 318 | 341 | 402
Bill Pay v2 adoption at end of Nov: 61 of 166 groups
NPS, October survey, 83 responses: score not in this export
Q1 2027 roadmap (committed): mobile inventory counts; multi-entity consolidation. Dates: TBD.`,
  },
  people: {
    label: "People",
    text: `People (Sep 2026 | Oct 2026 | Nov 2026)
Headcount, end of month: 31 | 33 | 34
Engineering and product: 15 | 16 | 16
Sales and marketing: 9 | 10 | 11
Customer success: 4 | 4 | 4
G&A: 3 | 3 | 3
Hires: 2 | 3 | 2
Leavers: 1 | 1 | 1
Regretted leavers: 0 | 1 (engineer) | 1 (engineer)
Open roles at end of Nov: 5 (3 engineering, 1 sales, 1 customer success)
Average time to hire: n/a
Hiring plan FY27: not attached
Payroll in operating expenses, USD thousands: 217.7 | 221.5 | 230.7
eNPS, November survey, 29 responses: results due January
Exit interview notes (2 engineers): both cited on-call load after the Bill Pay v2 launch.`,
  },
  market: {
    label: "Market notes",
    text: `Market notes (internal, compiled Nov 2026; no third-party research attached)
Customer survey, October, 83 responses: 62% name supplier price volatility as their top back-office concern; 21% name labor scheduling; 17% other.
Of 113 lost deals Sep to Nov, 42 went to an accounting-suite bundle.
Average locations per customer group, end of Nov: 4.2.
No market-size, competitor revenue or industry growth figures are in this file.`,
  },
};

export const PRESETS = {
  board: {
    title: "Board Meeting",
    sub: "Deck for next week's board",
    brief:
      "I have a board meeting next week and I need a deck. Attached are my financials from the past 3 months, please create a deck.",
    sections: ["pnl", "cash", "opex", "kpis", "sales", "product", "people", "market"],
    deliverable:
      "A board deck of 7 to 8 slides. One '## ' heading per slide, 3 to 5 bullets under each. Cover: headline, financials, cash and runway, KPIs, sales, product, team, asks and risks.",
  },
  investor: {
    title: "Investor Update",
    sub: "November update email",
    brief:
      "Write my November investor update. Attached are the financials from the past 3 months.",
    sections: ["pnl", "cash", "kpis", "sales", "product", "people"],
    deliverable:
      "An investor update email with 5 to 6 sections. One '## ' heading per section, short bullets. Cover: summary, numbers, cash, wins, lowlights, asks.",
  },
  hr: {
    title: "HR Analysis",
    sub: "People and attrition review",
    brief:
      "I need an HR analysis for the leadership team: headcount, hiring, attrition and cost. Attached are the past 3 months.",
    sections: ["people", "opex", "product", "pnl"],
    deliverable:
      "An HR analysis with 5 to 6 sections. One '## ' heading per section, short bullets. Cover: headcount, hiring, attrition, payroll cost, engagement, recommendations.",
  },
  opex: {
    title: "OpEx Breakdown",
    sub: "Where the money went",
    brief:
      "Break down our operating expenses for the past 3 months and tell me what changed. Financials attached.",
    sections: ["opex", "pnl", "cash", "people", "sales"],
    deliverable:
      "An OpEx breakdown with 5 to 6 sections. One '## ' heading per section, short bullets. Cover: total, by department, month-over-month changes, one-offs, efficiency, what to watch.",
  },
};

export function contextFor(keys) {
  return keys
    .filter((k) => SECTIONS[k])
    .map((k) => `### ${SECTIONS[k].label}\n${SECTIONS[k].text}`)
    .join("\n\n");
}
