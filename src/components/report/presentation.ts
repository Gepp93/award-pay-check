/** Display only: never calculate award pay or manufacture missing provenance. */
export const money = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const number = (v: unknown): number | null => v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
export function estimateDisplay(result: any) {
  if (result?.mode !== "unsure") return { amount: money(number(result?.underpayment) ?? 0), range: false, upperOnly: false };
  const min = number(result.overallMinUnderpayment), max = number(result.overallMaxUnderpayment);
  if (min !== null && max !== null && min <= max) return { amount: min === max ? money(max) : `${money(min)} – ${money(max)}`, range: true, upperOnly: false };
  return { amount: max === null ? "Estimate unavailable" : `Upper estimate: ${money(max)}`, range: false, upperOnly: true };
}
export function shiftRows(result: any, details: any) {
  if (details?.hoursOnly || !Array.isArray(result?.shiftResults)) return [];
  return result.shiftResults.filter((r: any) => r && typeof r === "object").map((r: any, i: number) => {
    const s = r.shift ?? {}, bd = r.breakdown ?? {};
    const items: string[] = [];
    if (s.start && s.finish) items.push(`Recorded times: ${s.start}–${s.finish}`);
    if (number(s.break_minutes) !== null) items.push(`Break: ${s.break_minutes} min`);
    if (number(bd.totalHoursPaid) !== null) items.push(`Assessed hours: ${bd.totalHoursPaid}`);
    if (number(r.baseRate) !== null) items.push(`Base rate used: ${money(Number(r.baseRate))}/hr`);
    if (number(r.awardPayTotal) !== null && r.mode !== "unsure") items.push(`Expected gross estimate: ${money(Number(r.awardPayTotal))}`);
    if (r.mode === "unsure") items.push(estimateDisplay(r).amount);
    return { title: s.date ? `Shift ${i + 1} · ${s.date}` : `Shift ${i + 1} · date not recorded`, items };
  });
}
export function reportNotes(result: any, details: any): string[] {
  return [
    "This is a preliminary estimate, not a finding or a guarantee of recovery. Confirm the award, classification, employment type, dates and recorded hours.",
    result?.comparisonScope === "typical-week" ? "Scope: a typical week, compared with 1/4.33 of monthly gross pay, not the whole month." : "Scope: the recorded pay period and inputs supplied to this check.",
    details?.hoursOnly ? "Hours-only assessment: specific days and public holidays are not confirmed by a roster." : "Recorded roster times and breaks are inputs, not independently verified attendance.",
    "Actual paid is an aggregate for the comparison period; it is not evidence of what was paid for each shift. No per-shift payment differences are assigned here.",
    "Leave pay and leave loading are not assessed. Potential allowances are suggestions to confirm and are not included in the estimated shortfall.",
    "Simplified pay rules may not cover every award condition, enterprise agreement or employment arrangement. Supported coverage varies.",
    ...(result?.mode === "unsure" ? [estimateDisplay(result).upperOnly ? "Only an upper estimate is available in this record. A lower bound has not been recorded." : "The classification is uncertain. The recorded bounds reflect multiple classifications, not a confirmed entitlement."] : []),
    ...(typeof result?.rateWarning === "string" && result.rateWarning ? [result.rateWarning] : []),
  ];
}
export function reportSources(result: any) {
  // Only existing, explicitly recorded official URLs. Never infer a clause or effective date.
  const rows = Array.isArray(result?.sources) ? result.sources : [];
  return rows.flatMap((s: any) => {
    try { const url = new URL(typeof s === "string" ? s : s?.url); if (url.protocol !== "https:" || !(url.hostname === "fairwork.gov.au" || url.hostname.endsWith(".fairwork.gov.au") || url.hostname === "fwc.gov.au" || url.hostname.endsWith(".fwc.gov.au"))) return [];
      return [{ url: url.href, label: typeof s?.title === "string" ? s.title : "Recorded official source", date: typeof s?.effectiveDate === "string" ? s.effectiveDate : null }];
    } catch { return []; }
  });
}
export const EVIDENCE_CHECKLIST = "Keep payslips, rosters, time records, break records, bank payment records, your contract and classification details. Compare the same dates and gross-pay period before raising a question.";
export function payrollQuestion(result: any) {
  return `Hello payroll,\nCould you please review my pay for [pay period]? I would like to confirm my award, classification, employment type, recorded hours, breaks and the rates applied. An independent preliminary check shows ${estimateDisplay(result).amount}; this is an estimate, not a confirmed entitlement. I can provide my payslip and roster. Please explain any difference and any conditions this check has not assessed.\nThank you,\n[Your name]`;
}
