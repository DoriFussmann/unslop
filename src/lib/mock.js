// Local development only (npm run dev:mock): canned responses so the screens can be
// worked on without spending. Never bundled into production: api.js loads it only in DEV.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const usage = { in: 900, out: 300 };
let audits = 0;

const BASE = `## Slide 1: Executive Summary
- Tallybird continues to show strong momentum, with revenue growing 25% over the quarter
- We are well-positioned to capture the $40B restaurant back-office market
- Gross margin improved to 72.0% in November

## Slide 2: Financials
- Total revenue reached 239.2 thousand in November
- Operating loss narrowed thanks to disciplined cost management
- It's worth noting that our burn multiple is best-in-class

## Slide 3: Outlook
- We expect to reach profitability by Q3 2027
- Customer satisfaction remains a key priority going forward`;

const FINAL = `## Slide 1: Headline
- Total revenue: 204.0 thousand in September, 239.2 thousand in November
- Gross margin: 70.0% in September, 72.0% in November
- Closing cash: 1,948.7 thousand at end of November

## Slide 2: Cash and runway
- Net burn: 149.9, 163.7 and 149.7 thousand
- Average burn 154.4 thousand; 12.6 months of cash at that rate
- Debt: none

## Slide 3: Team
- Headcount 34 at end of November; 5 open roles
- Two regretted engineering leavers; both cited on-call load`;

export async function mockStep(step, body) {
  await wait(900 + Math.random() * 1400);
  if (step === "baseline") return { text: BASE, usage };
  if (step === "plan")
    return {
      usage,
      plan: {
        summary: "Six focused mini-tasks, each with only the sections it needs.",
        tasks: [
          ["jade", "Revenue and margin", ["pnl"]],
          ["gideon", "Customer KPIs", ["kpis"]],
          ["gabriel", "Pipeline and wins", ["sales"]],
          ["aria", "Product and reliability", ["product"]],
          ["salomon", "Customer concerns", ["market"]],
          ["lella", "Headline and asks", ["pnl", "cash"]],
        ]
          .map(([agent, title, context], i) => ({
            id: `t${i + 1}`,
            agent,
            title,
            brief: `Summarise ${title.toLowerCase()} for the three months, figures only.`,
            context,
            may: ["Quote figures from the granted sections", "Compute month-over-month change"],
            mayNot: ["Forecast future months", "Explain a change the data does not explain"],
          })),
      },
    };
  if (step === "work") return { text: "- Total revenue: 204.0, 221.0, 239.2 thousand\n- Gross margin: 70.0%, 71.0%, 72.0%\n- Operating loss: 143.4, 156.3, 142.9 thousand", usage };
  if (step === "audit") {
    audits += 1;
    const revise = audits % 4 === 2;
    return {
      usage,
      audit: revise
        ? { verdict: "revise", issues: [{ quote: "driven by strong demand", problem: "Cause not stated in the data" }], feedback: "Remove the cause for October growth; the data does not state one." }
        : { verdict: "approve", issues: [], feedback: "" },
    };
  }
  if (step === "assemble") return { text: FINAL, usage };
  if (step === "score") {
    const base = body.doc === BASE;
    return {
      usage,
      score: base
        ? {
            words: 96,
            flags: [
              { quote: "strong momentum", type: "filler", why: "Hype" },
              { quote: "revenue growing 25% over the quarter", type: "unsupported_number", why: "Growth is 17.3%" },
              { quote: "well-positioned to capture the $40B restaurant back-office market", type: "unsupported_number", why: "No market size in source" },
              { quote: "thanks to disciplined cost management", type: "unsupported_claim", why: "Cause not in source" },
              { quote: "our burn multiple is best-in-class", type: "unsupported_claim", why: "No benchmark in source" },
              { quote: "We expect to reach profitability by Q3 2027", type: "unsupported_claim", why: "Forecast not in source" },
              { quote: "Customer satisfaction remains a key priority going forward", type: "generic", why: "True of any company" },
            ],
          }
        : { words: 84, flags: [{ quote: "both cited on-call load", type: "generic", why: "Example flag" }] },
    };
  }
  throw new Error("Unknown step");
}
