import ReportEvidence from "./ReportEvidence";
import { estimateDisplay, shiftRows, reportNotes, reportSources, EVIDENCE_CHECKLIST } from "./presentation";
import { enquiryDraft, packFacts } from "./payrollPack";
import { Button } from "@/components/ui/button";
import { Download, CheckCircle, AlertCircle } from "lucide-react";
import { jsPDF } from "jspdf";
import { toast } from "@/hooks/use-toast";
import { reconcile } from "./reconcile";
import PreliminaryNotice, { PRELIMINARY_NOTICE, ESTIMATE_LABEL, MULTI_LEVEL_LABEL, UNRELIABLE_LABEL } from "./PreliminaryNotice";

type Props = {
  result: any;
  shiftDetails: any;
  advancedPayslip?: any;
};

const fmt = (n: number) =>
  `$${(isFinite(n) ? n : 0).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const todayAU = () =>
  new Date().toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function getOwed(result: any): number {
  const isUnsure = result?.mode === "unsure";
  return isUnsure
    ? Number(result?.overallMaxUnderpayment) || 0
    : Number(result?.underpayment) || 0;
}

function leaveNote(result: any): string | null {
  const leave = result?.leave;
  if (!leave || !(Number(leave.hours) > 0)) return null;
  const paid = Number(leave.amount) > 0 ? ` (${fmt(Number(leave.amount))} paid)` : "";
  return `Paid leave: ${leave.hours} hours${paid} recognised from the payslip. This check assesses worked hours only; leave pay and any leave loading are not assessed.`;
}

function getPeriod(shiftDetails: any): string | null {
  const shifts = shiftDetails?.shifts;
  if (Array.isArray(shifts) && shifts.length > 0) {
    const dates = shifts
      .map((s: any) => s?.date)
      .filter(Boolean)
      .sort();
    if (dates.length === 1) return dates[0];
    if (dates.length > 1) return `${dates[0]} → ${dates[dates.length - 1]}`;
  }
  if (shiftDetails?.date) return shiftDetails.date;
  return null;
}

function getHeadline(result: any) {
  const isUnsure = result?.mode === "unsure";
  const exact = isUnsure ? 0 : Number(result?.underpayment) || 0;
  const showRange = isUnsure && estimateDisplay(result).range;

  if (isUnsure) {
    if (showRange) {
      return {
        label: `${ESTIMATE_LABEL} · ${MULTI_LEVEL_LABEL}`,
        amount: estimateDisplay(result).amount,
        caveat: `${MULTI_LEVEL_LABEL}. Confirm your classification and check again before relying on this figure.`,
      };
    }
    return {
      label: `${ESTIMATE_LABEL} · ${MULTI_LEVEL_LABEL}`,
      amount: estimateDisplay(result).amount,
      caveat: `${MULTI_LEVEL_LABEL}. Confirm your classification and check again before relying on this figure.`,
    };
  }

  if (exact > 0) {
    return {
      label: ESTIMATE_LABEL,
      amount: fmt(exact),
      caveat: null,
    };
  }

  return {
    label: ESTIMATE_LABEL,
    amount: "No shortfall found",
    caveat: null,
  };
}

function recoverySteps(result: any, owed: number) {
  const reasons: string[] = Array.isArray(result?.reasons) ? result.reasons : [];
  const allowances: any[] = Array.isArray(result?.potentialAllowances)
    ? result.potentialAllowances
    : [];
  const shortfalls = [
    ...reasons,
    ...allowances.map((a) => `${a.name} (${a.amount})`),
  ];
  return [
    "Save every payslip for this pay period and any others affected.",
    shortfalls.length
      ? `Note the possible issues to confirm: ${shortfalls.join("; ")}.`
      : "Note the possible issues from the breakdown above.",
    `Confirm your award, classification and hours, then ask payroll in writing to review this preliminary estimate (${estimateDisplay(result).amount}).`,
    "If it's not resolved, contact the Fair Work Ombudsman (fairwork.gov.au) or lodge a claim — keep all records.",
  ];
}

export function buildPdf(result: any, shiftDetails: any, advancedPayslip: any) {
  const owed = getOwed(result);
  const headline = getHeadline(result);
  const isUnsure = result?.mode === "unsure";
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 48;
  const LEFT = 48;
  const RIGHT = pageW - 48;
  const ensureSpace = (needed = 16) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 48;
    }
  };
  const line = (label: string, value?: string, opts?: { bold?: boolean }) => {
    ensureSpace(14);
    doc.setFont("helvetica", opts?.bold ? "bold" : "normal");
    doc.setFontSize(10);
    doc.setTextColor(0);
    const labelLines = doc.splitTextToSize(label, 285);
    const valueLines = value == null ? [] : doc.splitTextToSize(value, 180);
    const height = Math.max(labelLines.length, valueLines.length) * 12 + 4;
    ensureSpace(height);
    doc.text(labelLines, LEFT, y);
    if (value != null) doc.text(valueLines, RIGHT, y, { align: "right" });
    y += height;
  };
  const para = (text: string, size = 10, color: number = 0) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);
    const lines = doc.splitTextToSize(text, pageW - 96);
    for (const textLine of lines) { ensureSpace(size + 2); doc.text(textLine, LEFT, y); y += size + 2; }
    doc.setTextColor(0);
  };
  const heading = (text: string) => {
    ensureSpace(42);
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(text, LEFT, y);
    doc.setTextColor(0);
    y += 14;
  };

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(0);
  doc.text("AwardPay", 48, y);
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Pay Check Report", 48, y + 18);
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(`Generated ${todayAU()}`, RIGHT, y, { align: "right" });
  const period = getPeriod(shiftDetails);
  if (period) doc.text(`Period: ${period}`, RIGHT, y + 14, { align: "right" });
  doc.setTextColor(0);
  y += 40;

  if (result?.illustrative === true) { para("FICTIONAL SAMPLE — made-up values, not official award rates or a customer assessment.", 11); y += 8; }

  // Preliminary-estimate notice (all reports, including ones saved before this notice existed)
  doc.setFont("helvetica", "bold");
  para(PRELIMINARY_NOTICE, 10, 0);
  y += 14;
  const leave = leaveNote(result);
  if (leave) { doc.setFont("helvetica", "normal"); para(leave, 10, 0); y += 8; }

  // Headline
  doc.setFontSize(11);
  doc.setTextColor(110);
  doc.text(headline.label, 48, y);
  if (owed > 0) doc.setTextColor(0);
  else doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(headline.amount, 48, y + 28);
  doc.setTextColor(0);
  doc.setFont("helvetica", "normal");
  y += 46;
  if (headline.caveat) {
    para(headline.caveat, 10, 110);
    y += 4;
  } else {
    y += 10;
  }

  // Your details
  const jobInfo = shiftDetails?.jobInfo || {};
  heading("Your details");
  line("Award", String(result?.awardName || jobInfo.award_name || jobInfo.selected_award_code || "—"));
  line("Classification", String(result?.classification || jobInfo.classification || "—"));
  line("Employment", String(shiftDetails?.employmentType || "—"));
  line("Base rate", result?.baseRate ? `${fmt(result.baseRate)}/hr` : "—");
  if (advancedPayslip?.hoursAtBase != null) line("Hours at base", `${advancedPayslip.hoursAtBase}`);
  if (advancedPayslip?.hoursAt150 != null) line("Hours at 1.5x", `${advancedPayslip.hoursAt150}`);
  if (advancedPayslip?.hoursAt200 != null) line("Hours at 2x", `${advancedPayslip.hoursAt200}`);
  line("Aggregate actual paid", shiftDetails?.actualPaid ? fmt(parseFloat(shiftDetails.actualPaid)) : "—");

  // What's missing — expected vs paid
  const bd = result?.breakdown || {};
  const rate = Number(result?.baseRate) || 0;
  heading("Estimate breakdown");
  if (result?.shiftResults?.length > 1 && Object.keys(bd).length) para("Pay-item buckets below are recorded for the first shift only. Period totals and all available shifts are shown separately.", 9, 110);
  if (bd.regularHours)
    line(`Regular hours (${Number(bd.regularHours).toFixed(2)} × ${fmt(rate)})`, fmt(Number(bd.basePay) || 0));
  if (bd.overtimeAt150Hours)
    line(`Overtime 1.5x (${Number(bd.overtimeAt150Hours).toFixed(2)} hrs)`, fmt(Number(bd.overtimeAt150Hours) * rate * 1.5));
  if (bd.overtimeAt200Hours)
    line(`Overtime 2x (${Number(bd.overtimeAt200Hours).toFixed(2)} hrs)`, fmt(Number(bd.overtimeAt200Hours) * rate * 2));
  const rec = reconcile(result, shiftDetails?.actualPaid, owed);
  line("Award pay total", rec.awardTotal != null ? fmt(rec.awardTotal) : "Not available", { bold: true });
  if (rec.totalNote) para(rec.totalNote, 9, 110);
  line("Aggregate actual paid", shiftDetails?.actualPaid ? fmt(parseFloat(shiftDetails.actualPaid)) : "—");
  if (owed > 0) line("Preliminary estimated shortfall", headline.amount, { bold: true });
  if (rec.note) para(rec.note, 9, 110);
  if (allowancesCount(result)) para("Potential allowances below are not included in the award pay total or the shortfall.", 9, 110);

  // Reasons
  const reasons: string[] = Array.isArray(result?.reasons) ? result.reasons : [];
  if (reasons.length) {
    heading("Possible reasons for the difference");
    reasons.forEach((r) => para(`• ${r}`));
  }

  // Allowances
  const allowances: any[] = Array.isArray(result?.potentialAllowances)
    ? result.potentialAllowances
    : [];
  if (allowances.length) {
    heading(`Potential allowances (${UNRELIABLE_LABEL.toLowerCase()}; not included above)`);
    allowances.forEach((a) => {
      const est = a.estimatedValue ? fmt(Number(a.estimatedValue)) : "—";
      line(`${a.name} — ${a.amount}`, est, { bold: true });
      if (a.reason) para(`Why: ${a.reason}`, 9, 110);
      y += 2;
    });
  }

  heading("Recorded shift breakdown");
  const rows = shiftRows(result, shiftDetails);
  if (!rows.length) para("Aggregate-only report: dated shift detail is not available in this record.");
  rows.forEach(row => { heading(row.title); row.items.forEach(item => para(item)); });
  heading("Assumptions and assessment scope");
  reportNotes(result, shiftDetails).forEach(note => para(note));
  heading("Rate provenance");
  const sources = reportSources(result);
  if (!sources.length) para("No official source URL or effective rate date is recorded in this report. Confirm the applicable published award and historical pay guide with Fair Work.");
  sources.forEach(source => para(`${source.label}: ${source.url}${source.date ? ` · recorded effective date: ${source.date}` : ""}`));
  heading("Evidence checklist"); para(EVIDENCE_CHECKLIST);
  heading("Payroll question template (edit before sharing)"); para(enquiryDraft(packFacts(result, shiftDetails)).body);
  // Recovery
  heading("Next steps");
  recoverySteps(result, owed).forEach((step, i) => {
    para(`${i + 1}. ${step}`);
    y += 2;
  });
  y += 8;
  ensureSpace(28);
  doc.setTextColor(110);
  doc.setFontSize(9);
  doc.text("AwardPay provides general information, not legal advice.", LEFT, y);
  doc.text(`awardpay.com.au · Generated ${todayAU()}`, LEFT, y + 14);

  doc.save(`awardpay-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

function allowancesCount(r: any) { return Array.isArray(r?.potentialAllowances) ? r.potentialAllowances.length : 0; }

export function FullReport({ result, shiftDetails, advancedPayslip }: Props) {
  const owed = getOwed(result);
  const headline = getHeadline(result);
  const isUnderpaid = owed > 0;
  const rec = reconcile(result, shiftDetails?.actualPaid, owed);
  const period = getPeriod(shiftDetails);
  const jobInfo = shiftDetails?.jobInfo || {};
  const reasons: string[] = Array.isArray(result?.reasons) ? result.reasons : [];
  const allowances: any[] = Array.isArray(result?.potentialAllowances)
    ? result.potentialAllowances
    : [];
  const bd = result?.breakdown || {};
  const rate = Number(result?.baseRate) || 0;
  const steps = recoverySteps(result, owed);

  return (
    <article
      className="checker-sheet ledger-report space-y-8"
    >
      {/* Header */}
      <header className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-primary font-semibold text-2xl tracking-normal">
            AwardPay
          </div>
          <div className="text-lg font-semibold mt-1">Pay Check Report</div>
          <div className="text-sm text-muted-foreground">
            Generated {todayAU()}
            {period ? ` · Period: ${period}` : ""}
          </div>
        </div>
        <Button
          type="button"
          onClick={() => {
            try {
              buildPdf(result, shiftDetails, advancedPayslip);
            } catch (err) {
              console.error("PDF generation failed", err);
              toast({
                title: "Couldn't generate the PDF — please try again.",
                variant: "destructive",
              });
            }
          }}
          className="gap-2 no-print"
        >
          <Download className="h-4 w-4" />
          Download report (PDF)
        </Button>
      </header>

      <PreliminaryNotice />
      {leaveNote(result) && (
        <p className="text-sm text-muted-foreground">{leaveNote(result)}</p>
      )}

      {/* Headline */}
      {isUnderpaid ? (
        <section className="checker-result-headline">
          <div className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">
            {headline.label}
          </div>
          <div className="checker-owed figure mt-2">
            {headline.amount}
          </div>
          {(reasons.length + allowances.length) > 0 && (
            <div className="mt-3 text-sm text-muted-foreground">
              {reasons.length + allowances.length} possible issue
              {reasons.length + allowances.length === 1 ? "" : "s"} to check
            </div>
          )}
          {headline.caveat && (
            <div className="mt-3 text-sm text-muted-foreground max-w-md mx-auto">
              {headline.caveat}
            </div>
          )}
        </section>
      ) : (
        <section className="checker-result-headline">
          <CheckCircle className="h-8 w-8 mx-auto text-primary mb-2" />
          <div className="text-xl font-semibold">No shortfall found in this preliminary estimate</div>
        </section>
      )}

      {/* Your details */}
      <section>
        <h3 className="text-base font-semibold mb-3">Your details</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm">
          <Detail label="Award" value={result?.awardName || jobInfo.award_name || jobInfo.selected_award_code} />
          <Detail label="Classification" value={result?.classification || jobInfo.classification} />
          <Detail label="Employment" value={shiftDetails?.employmentType} />
          <Detail label="Base rate" value={rate ? `${fmt(rate)}/hr` : null} mono />
          {advancedPayslip?.hoursAtBase != null && (
            <Detail label="Hours at base" value={`${advancedPayslip.hoursAtBase}`} mono />
          )}
          {advancedPayslip?.hoursAt150 != null && (
            <Detail label="Hours at 1.5x" value={`${advancedPayslip.hoursAt150}`} mono />
          )}
          {advancedPayslip?.hoursAt200 != null && (
            <Detail label="Hours at 2x" value={`${advancedPayslip.hoursAt200}`} mono />
          )}
          <Detail
            label="Aggregate actual paid"
            value={shiftDetails?.actualPaid ? fmt(parseFloat(shiftDetails.actualPaid)) : null}
            mono
          />
        </dl>
      </section>

      {/* What's missing */}
      <section>
        <h3 className="text-base font-semibold mb-3">Estimate breakdown</h3>
        {result?.shiftResults?.length > 1 && Object.keys(bd).length > 0 && <p className="text-sm text-muted-foreground mb-3">Pay-item buckets below are recorded for the first shift only. Period totals and all available shifts are shown separately.</p>}
        <div className="ledger-table-wrap">
          <table className="ledger-table">
            <thead><tr><th>Pay item</th><th className="text-right">Amount</th></tr></thead>
            <tbody>
              {bd.regularHours > 0 && (
                <Row
                  label={`Regular hours (${Number(bd.regularHours).toFixed(2)} × ${fmt(rate)})`}
                  value={fmt(Number(bd.basePay) || 0)}
                />
              )}
              {bd.overtimeAt150Hours > 0 && (
                <Row
                  label={`Overtime 1.5x (${Number(bd.overtimeAt150Hours).toFixed(2)} hrs)`}
                  value={fmt(Number(bd.overtimeAt150Hours) * rate * 1.5)}
                />
              )}
              {bd.overtimeAt200Hours > 0 && (
                <Row
                  label={`Overtime 2x (${Number(bd.overtimeAt200Hours).toFixed(2)} hrs)`}
                  value={fmt(Number(bd.overtimeAt200Hours) * rate * 2)}
                />
              )}
              <Row
                label="Award pay total"
                value={rec.awardTotal != null ? fmt(rec.awardTotal) : "Not available"}
                bold
              />
              {rec.totalNote && <tr><td colSpan={2} className="text-sm text-muted-foreground">{rec.totalNote}</td></tr>}
              <Row
                label="Aggregate actual paid"
                value={
                  shiftDetails?.actualPaid
                    ? fmt(parseFloat(shiftDetails.actualPaid))
                    : "—"
                }
              />
              {!isUnderpaid && <tr><td colSpan={2}><span className="flex items-center gap-2 text-primary"><CheckCircle className="h-4 w-4" />No shortfall found in this estimate</span></td></tr>}
              {isUnderpaid && (
                <Row
                  label="Preliminary estimated shortfall"
                  value={headline.amount}
                  bold
                  highlight
                />
              )}
            </tbody>
          </table>
        </div>

        {rec.note && <p className="mt-3 text-sm text-muted-foreground">{rec.note}</p>}
        {allowances.length > 0 && <p className="mt-2 text-sm text-muted-foreground">Potential allowances below are not included in the award pay total or the shortfall.</p>}

        {reasons.length > 0 && (
          <div className="mt-4">
            <div className="text-sm font-semibold mb-2">Why this difference</div>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              {reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {allowances.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="text-sm font-semibold">Potential allowances</div>
            <p className="text-[13px] text-muted-foreground">{UNRELIABLE_LABEL}. Not included in the figure above.</p>
            {allowances.map((a) => (
              <div
                key={a.id || a.name}
                className="border-b border-border py-4 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-medium text-sm">
                    {a.icon ? `${a.icon} ` : ""}
                    {a.name}
                  </div>
                  <div className="text-[13px] text-muted-foreground">{a.amount}</div>
                  {a.reason && (
                    <div className="text-[13px] text-muted-foreground mt-1">
                      <span className="font-medium text-foreground">Why: </span>
                      {a.reason}
                    </div>
                  )}
                </div>
                {a.estimatedValue > 0 && (
                  <div className="text-right">
                    <div className="text-[13px] uppercase text-muted-foreground">Est.</div>
                    <div className="font-mono tabular-nums font-medium text-clay">
                      +{fmt(Number(a.estimatedValue))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <ReportEvidence result={result} shiftDetails={shiftDetails} />

      {/* How to recover it */}
      <section>
        <h3 className="text-base font-semibold mb-3">Next steps</h3>
        <ol className="space-y-3 text-sm">
          {steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span
                className="flex-none w-6 h-6 rounded-md bg-primary text-primary-foreground text-[13px] font-semibold flex items-center justify-center"
                aria-hidden
              >
                {i + 1}
              </span>
              <span className="flex-1 pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <p className="text-[13px] text-muted-foreground mt-4 flex items-start gap-2">
          <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-none" />
          AwardPay provides general information, not legal advice.
        </p>
      </section>

      <footer className="text-[13px] text-muted-foreground border-t pt-4">
        awardpay.com.au · Generated {todayAU()}
      </footer>
    </article>
  );
}

function Detail({
  label,
  value,
  mono,
}: {
  label: string;
  value: any;
  mono?: boolean;
}) {
  if (value == null || value === "") return null;
  return (
    <div className="flex justify-between gap-4 border-b border-border pb-2 min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono tabular-nums font-medium text-right" : "font-medium text-right"}>
        {value}
      </dd>
    </div>
  );
}

function Row({
  label,
  value,
  bold,
  highlight,
}: {
  label: string;
  value: string;
  bold?: boolean;
  highlight?: boolean;
}) {
  return (
    <tr className={bold ? "ledger-total-row" : ""}>
      <td className={`px-4 py-2 ${bold ? "font-semibold" : ""}`}>{label}</td>
      <td
        className={`text-right font-mono tabular-nums ${bold ? "font-semibold" : ""} ${highlight ? "text-clay" : ""}`}
      >
        {highlight ? "+" : ""}{value}
      </td>
    </tr>
  );
}

export default FullReport;