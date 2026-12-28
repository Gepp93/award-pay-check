import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { estimateDisplay, shiftRows, reportNotes, reportSources, payrollQuestion } from "../src/components/report/presentation";
import { sampleFixture } from "../src/components/report/sampleFixture";
import { renderToStaticMarkup } from "react-dom/server";
import FullReport, { buildPdf } from "../src/components/report/FullReport";
import { jsPDF } from "jspdf";

test("complete fictional fixture has truthful shift totals without invented shift actual pay", () => {
  const { result, shiftDetails } = sampleFixture;
  expect(result.shiftResults.reduce((v, r) => v + r.awardPayTotal, 0)).toBe(450);
  expect(result.awardPayTotal - result.actualPaid).toBe(90);
  const rows = shiftRows(result, shiftDetails);
  expect(rows).toHaveLength(2);
  expect(rows[0].items).toContain("Assessed hours: 7.5");
  expect(rows[0].items).toContain("Expected gross estimate: $225.00");
  expect(JSON.stringify(rows)).not.toContain("actualPaid");
});
test("historical and hours-only records do not manufacture dated shifts or fields", () => {
  expect(shiftRows({}, {})).toEqual([]);
  expect(shiftRows(sampleFixture.result, { hoursOnly: true })).toEqual([]);
  expect(shiftRows({ shiftResults: [{}] }, {})).toEqual([{ title: "Shift 1 · date not recorded", items: [] }]);
  expect(renderToStaticMarkup(<FullReport result={{ underpayment: 10 }} shiftDetails={{}} />)).toContain("Aggregate-only report");
});
test("uncertainty preserves zero lower bound, equal bounds and upper-only historical data", () => {
  expect(estimateDisplay({ mode: "unsure", overallMinUnderpayment: 0, overallMaxUnderpayment: 90 }).amount).toBe("$0.00 – $90.00");
  expect(estimateDisplay({ mode: "unsure", overallMinUnderpayment: 30, overallMaxUnderpayment: 90 }).amount).toBe("$30.00 – $90.00");
  expect(estimateDisplay({ mode: "unsure", overallMinUnderpayment: 90, overallMaxUnderpayment: 90 }).amount).toBe("$90.00");
  expect(estimateDisplay({ mode: "unsure", overallMaxUnderpayment: 90 }).amount).toBe("Upper estimate: $90.00");
  expect(estimateDisplay({ mode: "unsure" }).amount).toBe("Estimate unavailable");
});
test("source/date and scope disclosures are recorded-only", () => {
  expect(reportSources(sampleFixture.result)).toEqual([]);
  expect(reportSources({ sources: [{ url: "https://evil.test", effectiveDate: "2026" }] })).toEqual([]);
  expect(reportSources({ sources: [{ url: "https://www.fairwork.gov.au/", title: "Recorded award", effectiveDate: "2026-07-01" }] })[0].date).toBe("2026-07-01");
  expect(reportNotes({ mode: "unsure", overallMaxUnderpayment: 90 }, {}).join(" ")).toContain("lower bound has not been recorded");
  expect(payrollQuestion(sampleFixture.result)).toContain("estimate, not a confirmed entitlement");
});
test("PDF uses the same evidence, range and aggregate wording", () => {
  const original = jsPDF.API.save;
  let pdf = "";
  jsPDF.API.save = function () { pdf = this.output(); return this; };
  try {
    buildPdf({ ...sampleFixture.result, mode: "unsure", overallMinUnderpayment: 0, overallMaxUnderpayment: 90 }, sampleFixture.shiftDetails, {});
    for (const text of ["Recorded shift breakdown", "Assumptions and assessment scope", "Aggregate actual paid", "Evidence checklist", "Payroll question template"]) expect(pdf).toContain(text);
    expect(pdf).toContain("$0.00"); expect(pdf).toContain("$90.00");
  } finally { jsPDF.API.save = original; }
});
test("sample is fictional, public, same display, no data/checkout calls", () => {
  const source = readFileSync("src/features/v2/SampleReport.tsx", "utf8");
  expect(source).toContain("<FullReport"); expect(source).toContain("Fictional sample");
  for (const forbidden of ["supabase", "tierCall", "fetch(", "localStorage", "signInWithOtp"]) expect(source).not.toContain(forbidden);
  const report = readFileSync("src/pages/Report.tsx", "utf8");
  expect(report).toContain("summary.baseRate"); expect(report).toContain("PDF are not included");
  expect(report).not.toContain('navigate("/new-check-step-1")');
  for (const p of ["src/components/PublicTierCards.tsx", "src/components/report/TierChoices.tsx", "src/components/report/LockedTeaser.tsx"]) {
    expect(readFileSync(p, "utf8")).not.toContain("A shift-by-shift comparison of what you were paid");
  }
});
