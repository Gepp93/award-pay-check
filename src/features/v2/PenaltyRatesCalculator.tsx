import { useState } from "react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { estimateSegment, type SegmentInput } from "./penaltyArithmetic";
import { IndependentNotice, OfficialLink, PayCheckLinks } from "./SearchTools";

const money = (cents: number) => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(cents / 100);
export default function PenaltyRatesCalculator() {
  const [input, setInput] = useState<SegmentInput>({ rate: "", hours: "", multiplier: "" });
  const [submitted, setSubmitted] = useState(false);
  const { result, errors } = estimateSegment(input);
  return <main className="mx-auto max-w-3xl px-4 py-10 md:py-14">
    <SEO title="Penalty Rates Calculator Australia | AwardPay" description="Estimate gross pay for one ordinary-time segment using your confirmed hourly rate, paid hours and total multiplier. Local-only arithmetic, not award-rate advice." path="/penalty-rates-calculator" />
    <p className="text-sm font-bold uppercase tracking-wider text-primary">Free local calculator · AUD</p>
    <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">Australian penalty rates calculator</h1>
    <p className="mt-4 text-lg text-ink-2">Estimate one ordinary-time segment using a rate and multiplier you have already confirmed. This simple tool does not decide which award or rate applies.</p>
    <IndependentNotice />
    <section aria-labelledby="estimate-heading" className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-soft md:p-8">
      <h2 id="estimate-heading" className="text-2xl font-bold">Estimate your segment pay</h2>
      <p className="mt-3 text-ink-2">Use the ordinary base rate before penalties or casual loading. Enter the applicable <strong>total</strong> multiplier: 1.5 means 150% of that base, not an extra 150%. Do not add casual loading again if it is already included in your confirmed multiplier.</p>
      <form className="mt-6 space-y-5" autoComplete="off" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
        {([
          ["rate", "Confirmed ordinary hourly rate (AUD)", "0–1,000 AUD per hour"],
          ["hours", "Paid hours in this ordinary-time segment", "0–24 hours, excluding unpaid breaks"],
          ["multiplier", "Confirmed total pay multiplier", "1–5; confirm from your award or agreement"],
        ] as const).map(([key, label, hint]) => <div key={key}>
          <label htmlFor={`segment-${key}`} className="block font-semibold">{label}</label>
          <input id={`segment-${key}`} type="text" inputMode="decimal" value={input[key]} onChange={(e) => { setInput({ ...input, [key]: e.target.value }); setSubmitted(false); }} aria-describedby={`hint-${key}`} aria-invalid={submitted && !!errors[key]} className="mt-2 h-12 w-full rounded-lg border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <p id={`hint-${key}`} className="mt-1 text-sm text-ink-3">{submitted && errors[key] ? errors[key] : hint}</p>
        </div>)}
        <Button type="submit" variant="gold" size="lg" className="w-full sm:w-auto">Calculate estimate</Button>
        {submitted && !result && <p role="alert" className="text-destructive">Check the three inputs. Use plain numbers within the stated limits.</p>}
      </form>
      {submitted && result && <div role="status" className="mt-6 rounded-xl bg-primary-soft p-5"><h3 className="text-lg font-bold">Estimated gross segment pay</h3><dl className="mt-4 space-y-3">{[["Gross segment pay", result.grossCents], ["Ordinary base amount", result.baseCents], ["Extra difference", result.extraCents]].map(([label, cents]) => <div key={label} className="flex flex-wrap justify-between gap-2"><dt>{label}</dt><dd className="font-bold tabular-nums">{money(cents as number)}</dd></div>)}</dl><p className="mt-4 text-sm text-ink-2">Rounded to cents. The extra difference is gross minus the displayed base amount. Not take-home pay: no tax, super, allowances or overtime interpretation.</p></div>}
      <p className="mt-5 text-sm text-ink-2">Inputs stay in this browser tab. Nothing is stored or submitted, and calculator values are not captured by analytics.</p>
    </section>
    <section className="mt-8 rounded-2xl border border-border p-6"><h2 className="text-xl font-bold">Fictional example — not an award rate</h2><p className="mt-3 text-ink-2">$30 × 1.5 × 4 hours = $180 gross segment pay ($120 ordinary base, $60 extra). These are made-up numbers to explain the arithmetic, not advice about your rate.</p></section>
    <section className="mt-10 space-y-4"><h2 className="text-2xl font-extrabold">Confirm the rate before calculating</h2><p className="text-ink-2">Weekend, evening and early-morning penalties can increase pay for particular ordinary hours. Public holiday rules can provide extra pay or other entitlements. Overtime rules apply in different circumstances, such as work beyond an award's ordinary-hour limits; this tool cannot identify overtime or split a shift into rate bands.</p><p className="text-ink-2">Award coverage, classification, employment type, casual loading, dates and enterprise agreements matter. Use the rate for the actual pay period, and calculate separate ordinary-time segments when the confirmed rate changes.</p><p><OfficialLink href="https://www.fairwork.gov.au/pay-and-wages/penalty-rates-allowances-and-other-payments/penalty-rates">Fair Work penalty rates guidance</OfficialLink></p><p><OfficialLink href="https://calculate.fairwork.gov.au/">Free Fair Work Pay and Conditions Tool (PACT)</OfficialLink></p><Link className="inline-block font-semibold text-primary underline underline-offset-4" to="/award-pay-rates">Find your Australian award pay rates</Link></section>
    <PayCheckLinks />
  </main>;
}
