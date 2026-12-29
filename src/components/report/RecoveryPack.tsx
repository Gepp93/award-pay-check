import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { funnel } from "@/lib/funnel";
import { OFFICIAL_HELP, PACK_CHECKLIST, PACK_DISCLAIMER, REDACT_NOTE, SAFETY_NOTE, downloadPackPdf, enquiryDraft, followUpDraft, packFacts, packText, type PackFields } from "./payrollPack";

const EMPTY: PackFields = { contact: "", name: "", respondBy: "" };

/**
 * Paid detailed reports only (rendered inside FullReport). Everything typed here
 * lives in component memory: no storage, no network, no analytics text, no sending.
 */
export default function RecoveryPack({ result, shiftDetails }: { result: any; shiftDetails: any }) {
  const fictional = result?.illustrative === true;
  const facts = useMemo(() => packFacts(result, shiftDetails), [result, shiftDetails]);
  const [fields, setFields] = useState<PackFields>(() => fictional && result?.samplePack ? { ...EMPTY, ...result.samplePack } : EMPTY);
  // null = still following the details above; a string = the customer's own edit.
  const [edits, setEdits] = useState<{ subject: string | null; body: string | null; followSubject: string | null; followBody: string | null }>({ subject: null, body: null, followSubject: null, followBody: null });
  const [reviewed, setReviewed] = useState(false);
  const [status, setStatus] = useState("");

  const enquiry = enquiryDraft(facts, fields), follow = followUpDraft(facts, fields);
  const content = {
    subject: edits.subject ?? enquiry.subject, body: edits.body ?? enquiry.body,
    followSubject: edits.followSubject ?? follow.subject, followBody: edits.followBody ?? follow.body,
  };
  const edited = Object.values(edits).some(v => v !== null);
  const placeholders = /\[[^\]]+\]/.test(`${content.subject}\n${content.body}`);
  const changed = () => { setReviewed(false); setStatus(""); };
  const field = (key: keyof PackFields) => (e: React.ChangeEvent<HTMLInputElement>) => { setFields(f => ({ ...f, [key]: e.target.value })); changed(); };
  const edit = (key: keyof typeof edits) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setEdits(v => ({ ...v, [key]: e.target.value })); changed(); };
  const done = (message: string) => { setStatus(message); if (!fictional) funnel("recovery_pack_copied"); };
  const copy = async (value: string, label: string) => {
    try { await navigator.clipboard.writeText(value); done(`${label} copied. Paste it into your own email and check it before sending.`); }
    catch { setStatus("Copying isn't available here. Select the text and copy it manually."); }
  };
  const downloadText = () => {
    const url = URL.createObjectURL(new Blob([packText(facts, content, fictional)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "awardpay-payroll-review-pack.txt"; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    done("Pack downloaded as a text file.");
  };
  const downloadPdf = () => {
    try { downloadPackPdf(facts, content, fictional); done("Printable pack downloaded as a PDF."); }
    catch { setStatus("The PDF couldn't be created. Try the text file instead."); }
  };

  return <section aria-labelledby="pack-heading" className="rounded-lg border border-border p-4 sm:p-6 space-y-6 min-w-0">
    <div>
      <h3 id="pack-heading" className="text-lg font-semibold">Your payroll review pack</h3>
      {fictional && <p className="mt-2 rounded-md bg-muted p-3 text-sm font-semibold">Fictional example. Every name, date and amount here is made up, and nothing can be sent from this page.</p>}
      <p className="mt-2 text-sm text-muted-foreground">
        {facts.estimate !== null
          ? "A calm, factual question for payroll, built only from what this report recorded. The figure is a preliminary estimate, so the draft asks payroll to check it rather than stating that money is owed."
          : "This check doesn't record a single supported shortfall figure, so the draft is a neutral question with no amount. It isn't a reason to chase a payment; it simply asks payroll to confirm how your pay was worked out."}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{PACK_DISCLAIMER} What you type stays on this page only and is not saved.</p>
      <p className="mt-2 text-sm"><strong>Safety first.</strong> {SAFETY_NOTE}</p>
    </div>

    <fieldset className="grid gap-4 sm:grid-cols-3">
      <legend className="mb-3 text-base font-semibold">1. Add your details (optional)</legend>
      <div className="min-w-0"><Label htmlFor="pack-contact">Payroll contact</Label><Input id="pack-contact" value={fields.contact} onChange={field("contact")} autoComplete="off" maxLength={80} className="mt-1" /></div>
      <div className="min-w-0"><Label htmlFor="pack-name">Your name</Label><Input id="pack-name" value={fields.name} onChange={field("name")} autoComplete="off" maxLength={80} className="mt-1" /></div>
      <div className="min-w-0"><Label htmlFor="pack-date">Response date you choose</Label><Input id="pack-date" type="date" value={fields.respondBy} onChange={field("respondBy")} className="mt-1" /></div>
      {edited && <p className="text-sm text-muted-foreground sm:col-span-3">You've edited a draft, so those boxes keep your wording. <button type="button" className="underline" onClick={() => { setEdits({ subject: null, body: null, followSubject: null, followBody: null }); changed(); }}>Rebuild the drafts from the details above</button></p>}
    </fieldset>

    <div className="space-y-3">
      <h4 className="text-base font-semibold">2. Payroll enquiry</h4>
      <div><Label htmlFor="pack-subject">Subject</Label><Input id="pack-subject" value={content.subject} onChange={edit("subject")} maxLength={200} className="mt-1" /></div>
      <div><Label htmlFor="pack-body">Message</Label><Textarea id="pack-body" value={content.body} onChange={edit("body")} rows={16} className="mt-1 text-sm" /></div>
      {placeholders && <p className="text-sm text-muted-foreground">Replace anything in [square brackets] before you send it.</p>}
    </div>

    <div className="space-y-3">
      <h4 className="text-base font-semibold">3. Follow-up if you don't hear back</h4>
      <div><Label htmlFor="pack-follow-subject">Subject</Label><Input id="pack-follow-subject" value={content.followSubject} onChange={edit("followSubject")} maxLength={200} className="mt-1" /></div>
      <div><Label htmlFor="pack-follow-body">Message</Label><Textarea id="pack-follow-body" value={content.followBody} onChange={edit("followBody")} rows={9} className="mt-1 text-sm" /></div>
    </div>

    <div>
      <h4 className="text-base font-semibold">4. Evidence checklist</h4>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{PACK_CHECKLIST.map(i => <li key={i}>{i}</li>)}</ul>
      <p className="mt-2 text-sm text-muted-foreground">{REDACT_NOTE}</p>
    </div>

    <div className="no-print space-y-3">
      <h4 className="text-base font-semibold">5. Review, then copy or download</h4>
      <div className="flex items-start gap-3">
        <Checkbox id="pack-reviewed" checked={reviewed} onCheckedChange={v => setReviewed(v === true)} className="mt-0.5" />
        <Label htmlFor="pack-reviewed" className="text-sm font-normal leading-snug">I've read both drafts, they match my own records, and I understand I send them myself.</Label>
      </div>
      <p id="pack-review-hint" className="text-sm text-muted-foreground">{reviewed ? "Ready. Changing anything above will ask you to review again." : "Tick the box to turn on copy and download. It clears whenever you change the drafts."}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={!reviewed} aria-describedby="pack-review-hint" onClick={() => void copy(`Subject: ${content.subject}\n\n${content.body}`, "Enquiry")}>Copy enquiry</Button>
        <Button type="button" variant="outline" disabled={!reviewed} aria-describedby="pack-review-hint" onClick={() => void copy(`Subject: ${content.followSubject}\n\n${content.followBody}`, "Follow-up")}>Copy follow-up</Button>
        <Button type="button" variant="outline" disabled={!reviewed} aria-describedby="pack-review-hint" onClick={downloadText}>Download pack (text)</Button>
        <Button type="button" variant="outline" disabled={!reviewed} aria-describedby="pack-review-hint" onClick={downloadPdf}>Download printable pack (PDF)</Button>
      </div>
      <p role="status" className="text-sm">{status}</p>
    </div>

    <div>
      <h4 className="text-base font-semibold">If it isn't resolved</h4>
      <p className="mt-2 text-sm text-muted-foreground">Ask for the answer in writing and check any back pay against your own records. The Fair Work Ombudsman's help is free (13 13 94) and doesn't need an AwardPay purchase.</p>
      <ul className="mt-3 space-y-2 text-sm">{OFFICIAL_HELP.map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="underline break-words">{l.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>
      <p className="mt-3 text-sm"><Link to="/recover-unpaid-wages" className="underline">Free guide: how to recover unpaid wages in Australia</Link></p>
    </div>
  </section>;
}
