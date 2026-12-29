import { afterEach, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { jsPDF } from "jspdf";
import FullReport from "../src/components/report/FullReport";
import { sampleFixture } from "../src/components/report/sampleFixture";
import { OFFICIAL_HELP, downloadPackPdf, enquiryDraft, followUpDraft, packFacts, packText } from "../src/components/report/payrollPack";
import { funnel } from "../src/lib/funnel";

const { result, shiftDetails } = sampleFixture;
const CLAIM_WORDS = /\bowed?\b|\bowing\b|demand|debt|underpaid|underpayment|entitled|legal action|lawyer|must pay|back ?pay/i;
const content = (facts = packFacts(result, shiftDetails)) => {
  const e = enquiryDraft(facts), f = followUpDraft(facts);
  return { subject: e.subject, body: e.body, followSubject: f.subject, followBody: f.body };
};

test("supported record: only recorded facts, estimate labelled preliminary, no claim language", () => {
  const facts = packFacts(result, shiftDetails);
  expect(facts).toEqual({ period: "5 October 2026 to 6 October 2026", award: result.awardName, classification: result.classification, hours: 15, actualPaid: 360, estimate: 90 });
  const { subject, body } = enquiryDraft(facts, { contact: "Payroll team", name: "Sam Example", respondBy: "2026-10-23" });
  expect(subject).toBe("Pay query - 5 October 2026 to 6 October 2026");
  for (const t of ["Hi Payroll team,", "Could you please check the pay calculation for 5 October 2026 to 6 October 2026?", "Based on the records I entered into AwardPay, there may be a discrepancy.",
    "Preliminary estimate of the possible difference: $90.00 (an estimate from what I entered, not a confirmed amount)", "Could you confirm the applicable award or agreement and my classification",
    "If any adjustment is needed, please let me know the next steps. I can share relevant records if needed.", "I'd appreciate a response by 23 October 2026.", "Thanks,\nSam Example"]) expect(body).toContain(t);
  expect(body).not.toMatch(CLAIM_WORDS);
  expect(followUpDraft(facts).body).not.toMatch(CLAIM_WORDS);
});

test("unsure range: no amount, no classification, never the maximum", () => {
  const facts = packFacts({ ...result, mode: "unsure", overallMinUnderpayment: 30, overallMaxUnderpayment: 90 }, shiftDetails);
  expect(facts.estimate).toBeNull(); expect(facts.classification).toBeNull();
  const { body } = enquiryDraft(facts);
  expect(body).not.toContain("$90.00"); expect(body).not.toContain("$30.00"); expect(body).not.toContain("discrepancy");
  expect(body).toContain("would like to confirm how my pay was worked out");
});

test("zero, unknown, unreconciled, warned or incomplete records give a neutral enquiry with no amount", () => {
  const cases: [any, any][] = [
    [{ ...result, underpayment: 0 }, shiftDetails],
    [{ ...result, underpayment: 75 }, shiftDetails], // does not reconcile with recorded totals
    [{ ...result, rateWarning: "Rate could not be confirmed" }, shiftDetails],
    [{ ...result, awardPayTotal: undefined }, shiftDetails],
    [{ ...result, classification: "" }, shiftDetails],
    [result, { ...shiftDetails, actualPaid: "" }],
    [{}, {}], [null, undefined],
  ];
  for (const [r, d] of cases) {
    const facts = packFacts(r, d), body = enquiryDraft(facts).body;
    expect(facts.estimate).toBeNull();
    expect(body).not.toContain("discrepancy"); expect(body).not.toContain("Preliminary estimate"); expect(body).not.toMatch(CLAIM_WORDS);
  }
  const empty = enquiryDraft(packFacts({}, {}));
  expect(empty.subject).toBe("Pay query - [pay period]");
  for (const p of ["[Payroll contact]", "[pay period]", "[date]", "[my name]"]) expect(empty.body).toContain(p);
  expect(empty.body).not.toContain("For reference");
  // Hours-only checks and partly recorded shifts never produce an hours total.
  expect(packFacts(result, { ...shiftDetails, hoursOnly: true }).hours).toBeNull();
  expect(packFacts({ ...result, shiftResults: [result.shiftResults[0], {}] }, shiftDetails).hours).toBeNull();
});

test("long customer text is kept as typed and never truncated or altered", () => {
  const long = "Alexandria Featherstonehaugh-Montgomery ".repeat(6).trim();
  const { body } = enquiryDraft(packFacts(result, shiftDetails), { contact: long, name: long, respondBy: "" });
  expect(body).toContain(`Hi ${long},`); expect(body.endsWith(long)).toBe(true); expect(body).toContain("[date]");
});

test("text and PDF packs match, label fiction, link every official source and never offer sending", () => {
  const facts = packFacts(result, shiftDetails), text = packText(facts, content(), true);
  expect(text).toContain("FICTIONAL SAMPLE"); expect(packText(facts, content(), false)).not.toContain("FICTIONAL");
  expect(OFFICIAL_HELP).toHaveLength(5);
  for (const l of OFFICIAL_HELP) expect(text).toContain(l.url);
  for (const t of ["not legal advice", "13 13 94", "doesn't need an AwardPay purchase", "get advice first", "[ ] The payslip for this pay period"]) expect(text).toContain(t);
  expect(text).not.toContain("mailto:");
  const original = jsPDF.API.save; let pdf = "", name = "";
  jsPDF.API.save = function (n: string) { pdf = this.output(); name = n; return this; };
  try { downloadPackPdf(facts, content(), true); } finally { jsPDF.API.save = original; }
  expect(name).toMatch(/^awardpay-payroll-review-pack-\d{4}-\d{2}-\d{2}\.pdf$/);
  for (const t of ["AwardPay payroll review pack", "FICTIONAL SAMPLE", "Payroll enquiry", "Evidence checklist", "fairwork-small-claims"]) expect(pdf).toContain(t);
});

test("pack renders inside the paid report with copy and download locked until reviewed", () => {
  const html = renderToStaticMarkup(<MemoryRouter><FullReport result={result} shiftDetails={shiftDetails} /></MemoryRouter>);
  expect(html).toContain("Your payroll review pack"); expect(html).toContain("Fictional example");
  expect(html).toContain('aria-checked="false"');
  expect((html.match(/disabled=""[^>]*aria-describedby="pack-review-hint"|aria-describedby="pack-review-hint"[^>]*disabled=""/g) ?? []).length).toBe(4);
  expect(html).toContain('href="/recover-unpaid-wages"');
  const neutral = renderToStaticMarkup(<MemoryRouter><FullReport result={{ underpayment: 0 }} shiftDetails={{}} /></MemoryRouter>);
  expect(neutral).toContain("neutral question with no amount"); expect(neutral).not.toContain("there may be a discrepancy");
});

test("pack stays local and behind paid detail; $9 and free views never render it", () => {
  const src = (p: string) => readFileSync(p, "utf8");
  for (const p of ["src/components/report/RecoveryPack.tsx", "src/components/report/payrollPack.ts"]) {
    for (const forbidden of ["supabase", "fetch(", "XMLHttpRequest", "sendBeacon", "localStorage", "sessionStorage", "indexedDB", "document.cookie", "mailto:", "track(", "tierCall"]) expect(src(p)).not.toContain(forbidden);
  }
  expect(src("src/components/report/RecoveryPack.tsx").match(/funnel\([^)]*\)/g)).toEqual(['funnel("recovery_pack_copied")']);
  // Only FullReport -> ReportEvidence -> RecoveryPack, and Report.tsx shows FullReport only for paid detail.
  const report = src("src/pages/Report.tsx");
  expect(report).not.toContain("RecoveryPack"); expect(report).not.toContain("payrollPack");
  expect(report.match(/<FullReport/g)).toHaveLength(1);
  expect(report).toMatch(/\{isPaid \? \(\s*<>\s*<FullReport/);
  expect(report).toContain('const isPaid = row.payment_status === "paid" || !!tier?.detailed;');
  for (const p of ["src/pages/NewCheck_Step3_Result.tsx", "src/components/report/LockedTeaser.tsx", "src/components/report/TierChoices.tsx"]) expect(src(p)).not.toContain("RecoveryPack");
  // Official checkout name is unchanged; the subtitle is display only.
  expect(src("supabase/functions/_shared/tier-products.ts")).toContain('underpayment_report: { name: "Underpayment Report", amountCents: 2900');
  expect(src("supabase/functions/_shared/tier-products.ts")).not.toContain("Recovery Pack");
});

const originals = new Map(["window", "document"].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
afterEach(() => { for (const [k, d] of originals) { if (d) Object.defineProperty(globalThis, k, d); else delete (globalThis as any)[k]; } });
test("recovery events carry no payload and are rejected with any parameter", () => {
  const calls: any[] = [];
  (globalThis as any).window = { location: { hostname: "www.awardpay.com.au", origin: "https://www.awardpay.com.au", pathname: "/report/fictional-private", search: "?email=worker@example.com" }, gtag: (...a: any[]) => calls.push(a) };
  (globalThis as any).document = { referrer: "" };
  funnel("recovery_guide_viewed"); funnel("recovery_pack_copied");
  funnel("recovery_pack_copied", { text: "Sam Example $90.00" }); funnel("recovery_guide_viewed", { employer: "Acme" });
  expect(calls.map(c => c[1])).toEqual(["recovery_guide_viewed", "recovery_pack_copied"]);
  const payload = JSON.stringify(calls);
  for (const secret of ["Sam", "90.00", "Acme", "worker@", "fictional-private"]) expect(payload).not.toContain(secret);
});

test("free guide cites the five verified official pages and makes no promises", () => {
  const guide = readFileSync("src/features/v2/RecoverUnpaidWages.tsx", "utf8");
  for (const t of ["How to recover unpaid wages in Australia | AwardPay", 'path="/recover-unpaid-wages"', "13 13 94", "$100,000", "six years", "not legal advice", "you don't need to buy anything from AwardPay", 'to="/check"', 'to="/sample-report"', "OFFICIAL_HELP"]) expect(guide).toContain(t);
  for (const forbidden of ["supabase", "email\"", "guaranteed", "we will recover", "you will get"]) expect(guide).not.toContain(forbidden);
});
