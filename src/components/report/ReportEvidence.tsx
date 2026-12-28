import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EVIDENCE_CHECKLIST, payrollQuestion, reportNotes, reportSources, shiftRows } from "./presentation";
export default function ReportEvidence({ result, shiftDetails }: { result: any; shiftDetails: any }) {
  const rows = shiftRows(result, shiftDetails), sources = reportSources(result);
  const [question, setQuestion] = useState(() => payrollQuestion(result));
  const [copyStatus, setCopyStatus] = useState("");
  return <div className="space-y-6">
    <section><h3 className="text-base font-semibold mb-3">Recorded shift breakdown</h3>
      {rows.length ? <div className="grid gap-3 sm:grid-cols-2">{rows.map((r, i) => <div key={i} className="rounded-lg border border-border p-4 min-w-0"><h4 className="font-semibold text-sm">{r.title}</h4><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{r.items.map(t => <li key={t}>{t}</li>)}</ul>{!r.items.length && <p className="text-sm text-muted-foreground">No further shift fields recorded.</p>}</div>)}</div> : <p className="text-sm text-muted-foreground">Aggregate-only report: dated shift detail is not available in this record.</p>}
    </section>
    <section><h3 className="text-base font-semibold mb-3">Assumptions and assessment scope</h3><ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">{reportNotes(result, shiftDetails).map(t => <li key={t}>{t}</li>)}</ul></section>
    <section><h3 className="text-base font-semibold mb-3">Rate provenance</h3>{sources.length ? <ul className="space-y-2 text-sm">{sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline break-words">{s.label}</a>{s.date && ` · recorded effective date: ${s.date}`}</li>)}</ul> : <p className="text-sm text-muted-foreground">No official source URL or effective rate date is recorded in this report. Confirm the applicable published award and historical pay guide with Fair Work before relying on the estimate.</p>}</section>
    <section><h3 className="text-base font-semibold mb-3">Evidence checklist</h3><p className="text-sm text-muted-foreground">{EVIDENCE_CHECKLIST}</p></section>
    <section className="no-print"><label htmlFor="payroll-question" className="block text-base font-semibold mb-3">Payroll question template</label><p className="text-sm text-muted-foreground mb-2">Edit before sharing. Nothing is sent automatically; your edits are not saved. The PDF includes the original template.</p><textarea id="payroll-question" value={question} onChange={e => setQuestion(e.target.value)} rows={8} className="w-full rounded-lg border border-border bg-background p-3 text-sm" /><Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(question); setCopyStatus("Copied. Review it before sharing."); } catch { setCopyStatus("Select the text and copy it manually."); } }}>Copy question</Button><p role="status" className="mt-2 text-sm">{copyStatus}</p></section>
  </div>;
}
