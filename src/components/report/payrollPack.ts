/**
 * Payroll review pack: drafts built locally from the report the customer is
 * already authorised to see. Nothing here stores, sends or tracks any text.
 * Display only: never calculates pay and never fills in a missing fact.
 */
import { jsPDF } from "jspdf";
import { money } from "./presentation";
import { reconcile } from "./reconcile";

export const OFFICIAL_HELP = [
  { label: "Fair Work Ombudsman: My pay doesn't seem right", url: "https://www.fairwork.gov.au/workplace-problems/common-workplace-problems/my-pay-doesnt-seem-right" },
  { label: "Fair Work Ombudsman: Taking steps to fix a problem", url: "https://www.fairwork.gov.au/workplace-problems/fixing-a-workplace-problem/taking-steps-to-fix-a-problem" },
  { label: "Fair Work Ombudsman: Get our help with a workplace problem", url: "https://www.fairwork.gov.au/workplace-problems/fixing-a-workplace-problem/resolving-disputes-with-our-help" },
  { label: "Federal Circuit and Family Court: Fair work small claims", url: "https://www.fcfcoa.gov.au/gfl/fairwork-small-claims" },
  { label: "Fair Work Ombudsman: Protections at work", url: "https://www.fairwork.gov.au/employment-conditions/protections-at-work" },
] as const;

export const PACK_CHECKLIST = [
  "The payslip for this pay period",
  "Your roster or timesheet, and your own record of start, finish and break times",
  "Your contract, agreement or letter showing your award and classification",
  "The official pay guide or rate page for your award and the dates worked",
  "Earlier messages with your manager or payroll about this pay",
];
export const REDACT_NOTE = "Before sharing a record, cover details payroll doesn't need, such as your bank account, tax file number and home address.";
export const SAFETY_NOTE = "If raising this at work doesn't feel safe, get advice first from the Fair Work Infoline (13 13 94), your union or a community legal centre. Official help is free and doesn't need an AwardPay purchase.";
export const PACK_DISCLAIMER = "General information only, not legal advice. AwardPay doesn't contact your employer and nothing is sent for you.";

const num = (v: unknown): number | null => v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
const text = (v: unknown): string | null => typeof v === "string" && v.trim() ? v.trim() : null;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
export function auDate(value: unknown): string | null {
  const s = text(value);
  if (!s) return null;
  if (!ISO.test(s)) return s;
  const d = new Date(`${s}T00:00:00`);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
}

export type PackFacts = {
  period: string | null; award: string | null; classification: string | null;
  hours: number | null; actualPaid: number | null;
  /** Present only when the saved record supports a single figure. */
  estimate: number | null;
};

/** Only facts recorded in the report. Anything missing or uncertain stays null. */
export function packFacts(result: any, details: any): PackFacts {
  const unsure = result?.mode === "unsure";
  const job = details?.jobInfo ?? {};
  const dates = (Array.isArray(details?.shifts) ? details.shifts.map((s: any) => text(s?.date)) : []).filter(Boolean).sort() as string[];
  const period = dates.length > 1 && dates[0] !== dates[dates.length - 1] ? `${auDate(dates[0])} to ${auDate(dates[dates.length - 1])}`
    : dates.length ? auDate(dates[0]) : auDate(details?.date);
  const award = text(result?.awardName) ?? text(job.award_name);
  // A classification is only "declared" when the check was run against one level.
  const classification = unsure ? null : text(result?.classification) ?? text(job.classification);
  const rows = !details?.hoursOnly && Array.isArray(result?.shiftResults) ? result.shiftResults : [];
  const shiftHours = rows.map((r: any) => num(r?.breakdown?.totalHoursPaid));
  const hours = shiftHours.length && shiftHours.every((h: number | null) => h !== null && h > 0)
    ? Math.round(shiftHours.reduce((a: number, h: number) => a + h, 0) * 100) / 100 : null;
  const paid = num(details?.actualPaid);
  const actualPaid = paid !== null && paid > 0 ? paid : null;
  const owed = num(result?.underpayment);
  const rec = reconcile(result, details?.actualPaid, owed ?? 0);
  const supported = !unsure && owed !== null && owed > 0 && actualPaid !== null && !!award && !!classification
    && !text(result?.rateWarning) && rec.awardTotal !== null && rec.note === null;
  return { period, award, classification, hours, actualPaid, estimate: supported ? owed : null };
}

export type PackFields = { contact: string; name: string; respondBy: string };
const or = (v: string, placeholder: string) => v.trim() || placeholder;

export function enquiryDraft(facts: PackFacts, fields: PackFields = { contact: "", name: "", respondBy: "" }) {
  const period = facts.period ?? "[pay period]";
  const lines: string[] = [];
  if (facts.award) lines.push(`- Award I selected: ${facts.award}`);
  if (facts.classification) lines.push(`- Classification I selected: ${facts.classification}`);
  if (facts.hours !== null) lines.push(`- Hours in my records for this period: ${facts.hours}`);
  if (facts.actualPaid !== null) lines.push(`- Gross pay I recorded as received: ${money(facts.actualPaid)}`);
  if (facts.estimate !== null) lines.push(`- Preliminary estimate of the possible difference: ${money(facts.estimate)} (an estimate from what I entered, not a confirmed amount)`);
  const opening = facts.estimate !== null
    ? "Based on the records I entered into AwardPay, there may be a discrepancy."
    : "I entered my records into AwardPay and would like to confirm how my pay was worked out.";
  const body = [
    `Hi ${or(fields.contact, "[Payroll contact]")},`,
    "",
    `Could you please check the pay calculation for ${period}?`,
    "",
    opening + (lines.length ? " For reference:" : ""),
    ...(lines.length ? [...lines] : []),
    "",
    "Could you confirm the applicable award or agreement and my classification, and explain how these hours and rates were calculated?",
    "",
    "If any adjustment is needed, please let me know the next steps. I can share relevant records if needed.",
    "",
    `I'd appreciate a response by ${auDate(fields.respondBy) ?? "[date]"}.`,
    "",
    "Thanks,",
    or(fields.name, "[my name]"),
  ].join("\n");
  return { subject: `Pay query - ${period}`, body };
}

export function followUpDraft(facts: PackFacts, fields: PackFields = { contact: "", name: "", respondBy: "" }) {
  const period = facts.period ?? "[pay period]";
  return {
    subject: `Follow-up: pay query - ${period}`,
    body: [
      `Hi ${or(fields.contact, "[Payroll contact]")},`,
      "",
      `I'm following up on the pay query I sent on [date sent] about ${period}. Could you please let me know where it's up to and when I can expect a response?`,
      "",
      "I'm happy to share my records again if that helps.",
      "",
      "Thanks,",
      or(fields.name, "[my name]"),
    ].join("\n"),
  };
}

export type PackContent = { subject: string; body: string; followSubject: string; followBody: string };

function recordedFacts(facts: PackFacts): string[] {
  return [
    `Pay period: ${facts.period ?? "not recorded"}`,
    `Award selected: ${facts.award ?? "not recorded"}`,
    `Classification selected: ${facts.classification ?? "not confirmed"}`,
    `Hours in recorded shifts: ${facts.hours ?? "not recorded"}`,
    `Gross pay recorded as received: ${facts.actualPaid !== null ? money(facts.actualPaid) : "not recorded"}`,
    facts.estimate !== null ? `Preliminary estimate of the possible difference: ${money(facts.estimate)} (an estimate, not a confirmed amount)`
      : "No single supported estimate is recorded for this check, so no amount is included.",
  ];
}

/** Sections shared by the text and PDF downloads, so both always match. */
export function packSections(facts: PackFacts, content: PackContent, fictional: boolean): { title: string; lines: string[] }[] {
  return [
    { title: "AwardPay payroll review pack", lines: [
      ...(fictional ? ["FICTIONAL SAMPLE - made-up details, not a customer assessment or official award rates."] : []),
      PACK_DISCLAIMER, "Review every line and send it yourself only if it matches your own records.", SAFETY_NOTE] },
    { title: "1. Payroll enquiry (draft)", lines: [`Subject: ${content.subject}`, "", ...content.body.split("\n")] },
    { title: "2. Follow-up if you don't hear back (draft)", lines: [`Subject: ${content.followSubject}`, "", ...content.followBody.split("\n")] },
    { title: "3. Evidence checklist", lines: [...PACK_CHECKLIST.map(i => `[ ] ${i}`), REDACT_NOTE] },
    { title: "4. What this check recorded", lines: recordedFacts(facts) },
    { title: "5. If it isn't resolved", lines: [
      "Check any back pay against your own records and ask for the answer in writing.",
      "The Fair Work Ombudsman's help is free: 13 13 94.",
      ...OFFICIAL_HELP.map(l => `${l.label}: ${l.url}`)] },
  ];
}

export const packText = (facts: PackFacts, content: PackContent, fictional: boolean) =>
  packSections(facts, content, fictional).map(s => [s.title.toUpperCase(), ...s.lines].join("\n")).join("\n\n") + "\n";

// The standard PDF font cannot draw every character; keep the file readable.
const pdfSafe = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2192/g, "to").replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF]/g, "?");

/** A separate printable file, so the dated report PDF is never altered. */
export function downloadPackPdf(facts: PackFacts, content: PackContent, fictional: boolean) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const width = doc.internal.pageSize.getWidth() - 96;
  let y = 56;
  const write = (value: string, size: number, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size);
    for (const line of doc.splitTextToSize(pdfSafe(value) || " ", width)) {
      if (y > 780) { doc.addPage(); y = 56; }
      doc.text(line, 48, y); y += size + 4;
    }
  };
  packSections(facts, content, fictional).forEach((section, i) => {
    if (i) y += 12;
    write(section.title, i ? 12 : 16, true); y += 2;
    section.lines.forEach(line => write(line, 10));
  });
  doc.save(`awardpay-payroll-review-pack-${new Date().toISOString().slice(0, 10)}.pdf`);
}
