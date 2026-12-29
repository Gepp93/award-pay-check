import RecoveryPack from "./RecoveryPack";
import { reportNotes, reportSources, shiftRows } from "./presentation";
export default function ReportEvidence({ result, shiftDetails }: { result: any; shiftDetails: any }) {
  const rows = shiftRows(result, shiftDetails), sources = reportSources(result);
  return <div className="space-y-6">
    <section><h3 className="text-base font-semibold mb-3">Recorded shift breakdown</h3>
      {rows.length ? <div className="grid gap-3 sm:grid-cols-2">{rows.map((r, i) => <div key={i} className="rounded-lg border border-border p-4 min-w-0"><h4 className="font-semibold text-sm">{r.title}</h4><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{r.items.map(t => <li key={t}>{t}</li>)}</ul>{!r.items.length && <p className="text-sm text-muted-foreground">No further shift fields recorded.</p>}</div>)}</div> : <p className="text-sm text-muted-foreground">Aggregate-only report: dated shift detail is not available in this record.</p>}
    </section>
    <section><h3 className="text-base font-semibold mb-3">Assumptions and assessment scope</h3><ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">{reportNotes(result, shiftDetails).map(t => <li key={t}>{t}</li>)}</ul></section>
    <section><h3 className="text-base font-semibold mb-3">Rate provenance</h3>{sources.length ? <ul className="space-y-2 text-sm">{sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline break-words">{s.label}</a>{s.date && ` · recorded effective date: ${s.date}`}</li>)}</ul> : <p className="text-sm text-muted-foreground">No official source URL or effective rate date is recorded in this report. Confirm the applicable published award and historical pay guide with Fair Work before relying on the estimate.</p>}</section>
    <RecoveryPack result={result} shiftDetails={shiftDetails} />
  </div>;
}
