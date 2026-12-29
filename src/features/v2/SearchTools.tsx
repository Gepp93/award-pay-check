import { Link } from "react-router-dom";
import { ArrowRight, Calculator, BookOpen, LifeBuoy } from "lucide-react";

export function SearchToolCards() {
  return <>{[
    ["/penalty-rates-calculator", "Penalty rates calculator", "Estimate one segment of gross pay using your confirmed rate, hours and total multiplier.", Calculator],
    ["/award-pay-rates", "Find your award pay rates", "Coverage pointers and official rate tools for retail, hospitality and fast food.", BookOpen],
    ["/recover-unpaid-wages", "How to recover unpaid wages", "A free guide to checking your pay, asking payroll and getting free Fair Work help.", LifeBuoy],
  ].map(([path, title, text, Icon]) => { const Mark = Icon as typeof Calculator; return <Link key={path as string} to={path as string} className="flex items-start gap-4 rounded-lg border border-border bg-card p-5 shadow-soft hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
    <Mark className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden /><span className="min-w-0 flex-1"><span className="block font-bold">{title as string}</span><span className="mt-1 block text-sm text-ink-2">{text as string}</span></span><ArrowRight className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
  </Link>; })}</>;
}
export function IndependentNotice() {
  return <aside className="mt-6 rounded-2xl bg-primary-soft p-5 text-sm text-ink-2"><strong className="text-foreground">Independent general information — not legal advice.</strong> AwardPay is not affiliated with or endorsed by the Fair Work Ombudsman or Fair Work Commission. Supported pay-check coverage varies by award, classification and date. Confirm eligibility before using the checker.</aside>;
}
export function OfficialLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">{children}<span className="sr-only"> (opens in a new tab)</span></a>;
}
export function PayCheckLinks() {
  return <div className="mt-8 space-y-3 rounded-2xl border border-border bg-card p-6"><h2 className="text-xl font-bold">Want to check a supported payslip?</h2><p className="text-ink-2">Your headline pay-check preview is free. Paid options are only if you want them: $9 and $29 are one-off paid options; $59 Pay Protection is an optional yearly subscription, not a single report.</p><div className="flex flex-wrap gap-x-6 gap-y-3 font-semibold text-primary underline underline-offset-4"><Link to="/check">See my free pay-check preview</Link><Link to="/pricing">Pricing</Link><Link to="/resources">Free shift log and checklist</Link></div></div>;
}
