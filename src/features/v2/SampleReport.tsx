import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import FullReport from "@/components/report/FullReport";
import { sampleFixture } from "@/components/report/sampleFixture";
import { Button } from "@/components/ui/button";
export default function SampleReport() {
  return <main className="mx-auto max-w-5xl px-4 py-10 space-y-6">
    <SEO title="Fictional sample pay report | AwardPay" description="See an illustrative $29 Underpayment Report + Recovery Pack: recorded shift detail, assumptions and an editable payroll enquiry. Fictional values, not official award rates or a customer result." path="/sample-report" />
    <header><p className="text-sm font-bold uppercase text-primary">Fictional sample · no customer data</p><h1 className="mt-3 text-4xl font-extrabold">See what a full report contains</h1><p className="mt-4 text-ink-2">This is an illustrative $29 Underpayment Report + Recovery Pack, not a real assessment. The $30 hourly rate and all amounts are made-up, mathematically consistent examples — not published award rates. No supported award coverage is implied.</p></header>
    <section className="rounded-lg border border-border bg-card p-5"><h2 className="font-semibold">Free preview versus paid detail</h2><p className="mt-2 text-sm text-ink-2">The free headline preview shows the preliminary verdict and possible issue categories. In this fictional example the estimated difference is $90. The $9 one-off Pay Check explains permitted reasons and the recorded base rate, without PDF. The $29 one-off Underpayment Report + Recovery Pack adds the detail below, the payroll review pack and PDF, where that data exists. $59 Pay Protection is optional yearly access to full reports and packs while active, not a single report.</p><p className="mt-2 text-sm text-ink-2">Older reports or hours-only checks may have aggregate detail only. This sample has no checkout, saving or sending. Copies and downloads contain fictional values only. Official Fair Work help is free; see the <Link to="/recover-unpaid-wages" className="underline">free recovery guide</Link>.</p></section>
    <FullReport result={sampleFixture.result} shiftDetails={sampleFixture.shiftDetails} />
    <div className="flex flex-wrap gap-4"><Button asChild><Link to="/check">See my free pay-check preview</Link></Button><Button asChild variant="outline"><Link to="/pricing">Compare paid options</Link></Button></div>
  </main>;
}
