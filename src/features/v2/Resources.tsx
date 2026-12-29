import { Link } from "react-router-dom";
import { ArrowRight, Download, ExternalLink, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import { SearchToolCards } from "./SearchTools";

const PDF_URL = "/downloads/awardpay-shift-log.pdf";
const FAIR_WORK_CALCULATOR = "https://calculate.fairwork.gov.au/FindYourAward?redirect=true";
const FAIR_WORK_PAYSLIPS = "https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips";

const STEPS = [
  ["Record the hours you actually work", "Write down your real start and finish times for each shift, not the rostered ones, and the length of any unpaid breaks. Add the date for both days of an overnight shift."],
  ["Confirm your award, classification and employment type", "Check which award or agreement covered you during the pay period, your classification level, and whether you were full-time, part-time or casual. These decide which rates apply."],
  ["Compare your payslip line by line", "Match your ordinary hours first, then any penalties, overtime and allowances, against what your payslip shows for the same pay period."],
  ["Note anything that doesn't match", "Write down each difference with the date and shift it relates to. A clear list makes it easier to ask payroll for a breakdown."],
];

const ExternalA = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4">
    {children}<ExternalLink className="h-3.5 w-3.5" aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
  </a>
);

export default function Resources() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      <SEO title="Free Shift Log & Payslip Checklist | AwardPay" description="Download a free blank shift log and payslip checklist, and follow a short guide to checking your pay against an Australian award. No email or account needed." path="/resources" />
      <p className="text-sm font-bold uppercase tracking-wider text-primary">Free resource</p>
      <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">Free shift log and payslip checklist</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-2">A one-page worksheet for recording the hours you actually work and comparing them with your payslip. Print it, or fill it in on your device.</p>

      <section aria-labelledby="download-heading" className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-soft md:p-8">
        <h2 id="download-heading" className="text-xl font-bold">Shift log and payslip checklist (PDF)</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-2">
          <li>A shift table for dates, start and finish times, unpaid breaks and hours worked</li>
          <li>A short checklist for comparing your payslip with your own records</li>
          <li>Blank and fillable, one page</li>
        </ul>
        <Button asChild variant="gold" size="lg" className="mt-6 h-14 w-full px-8 text-base sm:w-auto">
          <a href={PDF_URL} download="awardpay-shift-log.pdf"><Download className="h-5 w-5" aria-hidden />Download the free PDF</a>
        </Button>
        <p className="mt-3 text-sm text-ink-3">No email, no account and nothing to submit. The file downloads straight to your device, so keep your completed copy private.</p>
      </section>

      <section aria-labelledby="guide-heading" className="mt-12">
        <h2 id="guide-heading" className="text-3xl font-extrabold">How to check your pay against an Australian award</h2>
        <ol className="mt-6 space-y-4">
          {STEPS.map(([title, detail], i) => (
            <li key={title} className="flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-lg font-extrabold text-primary" aria-hidden>{i + 1}</span>
              <div><h3 className="text-lg font-bold">{title}</h3><p className="mt-1 text-ink-2">{detail}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="official-heading" className="mt-10">
        <h2 id="official-heading" className="text-xl font-bold">Free official tools from Fair Work</h2>
        <ul className="mt-3 space-y-3 text-ink-2">
          <li><ExternalA href={FAIR_WORK_CALCULATOR}>Fair Work Pay and Conditions Tool</ExternalA> — the Fair Work Ombudsman's free tool for finding your award and its pay rates.</li>
          <li><ExternalA href={FAIR_WORK_PAYSLIPS}>Fair Work pay slip guidance</ExternalA> — what a pay slip has to include.</li>
        </ul>
      </section>

      <section aria-labelledby="tools-heading" className="mt-10"><h2 id="tools-heading" className="text-2xl font-extrabold">Explore your award pay and next steps</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><SearchToolCards /></div></section>

      <section className="mt-8 flex gap-4 rounded-2xl bg-primary-soft p-6">
        <ShieldCheck className="h-8 w-8 shrink-0 text-primary" aria-hidden />
        <div>
          <h2 className="font-bold">About AwardPay</h2>
          <p className="mt-2 text-sm text-ink-2">AwardPay is an independent general-information tool. It is not affiliated with or endorsed by the Fair Work Ombudsman or the Fair Work Commission. Any result depends on the correct award coverage and on the hours and pay you enter, and is not legal advice or a pay-rate determination.</p>
        </div>
      </section>

      <div className="mt-8 flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-center">
        <Button asChild variant="gold" size="lg" className="h-14 px-8 text-base"><Link to="/check">Check my pay <ArrowRight className="h-5 w-5" /></Link></Button>
        <Link to="/how-it-works" className="font-semibold text-primary underline underline-offset-4">How it works</Link>
      </div>
    </main>
  );
}
