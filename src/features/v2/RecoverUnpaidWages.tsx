import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import { funnel } from "@/lib/funnel";
import { OFFICIAL_HELP } from "@/components/report/payrollPack";
import { IndependentNotice, OfficialLink } from "./SearchTools";

const [PAY, STEPS, HELP, SMALL_CLAIMS, PROTECTIONS] = OFFICIAL_HELP.map(l => l.url);

const CHECKS = [
  ["Your award or enterprise agreement", "Find out which award or registered agreement covered your job in the pay period. If an enterprise agreement applies, its rates apply instead of the award's."],
  ["Your classification and employment type", "Your level, and whether you were full-time, part-time or casual, decide which rates apply."],
  ["Dates, hours and breaks", "Compare the hours you actually worked, including start and finish times and unpaid breaks, with the hours on your payslip."],
  ["Rates and payslips", "Check the hourly rate, penalties, overtime and allowances on each payslip against the published rates for the same dates."],
];

const H2 = "mt-12 text-2xl font-extrabold md:text-3xl";

export default function RecoverUnpaidWages() {
  useEffect(() => { funnel("recovery_guide_viewed"); }, []);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      <SEO title="How to recover unpaid wages in Australia | AwardPay" description="A plain-English guide to checking your pay, raising it with payroll, and getting free help from the Fair Work Ombudsman if you think you've been underpaid in Australia." path="/recover-unpaid-wages" />
      <p className="text-sm font-bold uppercase tracking-wider text-primary">Free guide</p>
      <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">How to recover unpaid wages in Australia</h1>
      <p className="mt-4 text-lg text-ink-2">If your pay doesn't look right, most problems are sorted out by checking the facts, keeping records and asking payroll a clear question. This guide walks through those steps and where to get free official help. No email or account needed.</p>
      <p className="mt-4 rounded-2xl bg-primary-soft p-5 text-sm text-ink-2"><strong className="text-foreground">Official help is free.</strong> The Fair Work Ombudsman's help costs nothing and you don't need to buy anything from AwardPay to use it. Fair Work Infoline: <a href="tel:131394" className="font-semibold underline">13 13 94</a>.</p>

      <h2 className={H2}>1. Check what you should have been paid</h2>
      <p className="mt-3 text-ink-2">Start with the facts. The Fair Work Ombudsman's page <OfficialLink href={PAY}>My pay doesn't seem right</OfficialLink> explains how to check what you're getting and what you should get.</p>
      <ul className="mt-5 space-y-3">
        {CHECKS.map(([title, detail]) => <li key={title} className="rounded-2xl border border-border bg-card p-5 shadow-soft"><h3 className="font-bold">{title}</h3><p className="mt-1 text-ink-2">{detail}</p></li>)}
      </ul>

      <h2 className={H2}>2. Keep your records</h2>
      <p className="mt-3 text-ink-2">Keep your payslips, rosters, your own record of the hours you worked, bank statements showing what you were paid, and any messages or emails about your pay. Save copies somewhere your employer doesn't control. Our <Link to="/resources" className="font-semibold text-primary underline underline-offset-4">free shift log and payslip checklist</Link> can help.</p>

      <h2 className={H2}>3. If it's safe, ask payroll first</h2>
      <p className="mt-3 text-ink-2">Many pay problems are honest mistakes. If you feel safe doing so, start with a calm, written question to your manager or payroll:</p>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-ink-2">
        <li>Say which pay period you're asking about and what you'd like checked.</li>
        <li>Ask which award or agreement and classification they've applied, and how the hours and rates were worked out.</li>
        <li>Give a reasonable date to reply by, and ask for the answer in writing.</li>
        <li>If you're back paid, check the amount against your own records.</li>
      </ul>
      <p className="mt-3 text-ink-2">The Fair Work Ombudsman's guide <OfficialLink href={STEPS}>Taking steps to fix a problem</OfficialLink> covers this conversation and includes its own free template.</p>

      <h2 className={H2}>4. If it's unsafe or unresolved, get help</h2>
      <p className="mt-3 text-ink-2">If raising it at work doesn't feel safe, or you don't get an answer, you can ask for help that fits your situation:</p>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-ink-2">
        <li>The Fair Work Ombudsman on 13 13 94, or online through <OfficialLink href={HELP}>Get our help with a workplace problem</OfficialLink>. Its dispute assistance is free.</li>
        <li>Your union, if you're a member.</li>
        <li>A community legal centre or legal aid service, for advice about your own circumstances.</li>
      </ul>

      <h2 className={H2}>5. Small claims in court</h2>
      <p className="mt-3 text-ink-2">If it still isn't resolved, eligible Fair Work claims for unpaid wages and entitlements of generally up to $100,000 can be dealt with through a court's small claims process, which is designed to be simpler and less formal. See the Federal Circuit and Family Court's page on <OfficialLink href={SMALL_CLAIMS}>Fair work small claims</OfficialLink> for who can use it and how.</p>

      <h2 className={H2}>Time limits</h2>
      <p className="mt-3 text-ink-2">A claim for unpaid wages generally has to be started within six years of the underpayment. Exceptions and other, shorter deadlines can apply to some kinds of claims, so get advice early rather than waiting.</p>

      <h2 className={H2}>Your protections</h2>
      <p className="mt-3 text-ink-2">Asking about your pay is a workplace right. It may be unlawful for an employer to take adverse action against you, such as dismissing you or cutting your shifts, because you used a workplace right. Read <OfficialLink href={PROTECTIONS}>Protections at work</OfficialLink>, and seek help promptly if you're treated badly for asking, especially if you've been dismissed.</p>

      <IndependentNotice />
      <p className="mt-4 text-sm text-ink-3">This guide is general information only, not legal advice. It doesn't promise that money is owed or will be recovered, and AwardPay doesn't contact employers or act for anyone.</p>

      <section className="mt-10 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl font-bold">Want a head start on the numbers?</h2>
        <p className="mt-2 text-ink-2">See a free headline preview of your pay against a supported award, or look at a fictional sample of the paid report and payroll review pack.</p>
        <div className="mt-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Button asChild variant="gold" size="lg" className="h-14 px-8 text-base"><Link to="/check">See my free pay-check preview <ArrowRight className="h-5 w-5" /></Link></Button>
          <Link to="/sample-report" className="font-semibold text-primary underline underline-offset-4">View a fictional sample report</Link>
        </div>
      </section>
    </main>
  );
}
