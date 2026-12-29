import { Link } from "react-router-dom";
import { estimateDisplay } from "@/components/report/presentation";
import { funnel } from "@/lib/funnel";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { track } from "@/lib/analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LockedTeaser, ReportIncludes } from "@/components/report/LockedTeaser";
import PreliminaryNotice, { ESTIMATE_LABEL, MULTI_LEVEL_LABEL } from "@/components/report/PreliminaryNotice";
import { PublicNavBar } from "@/components/PublicNavBar";
import { NavBar } from "@/components/NavBar";
import { ProgressIndicator } from "@/components/wizard/ProgressIndicator";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";
import { useUserCredits } from "@/hooks/useUserCredits";
import { startSubscriptionCheckout } from "@/lib/paymentLinks";
import { useSubscription } from "@/hooks/useSubscription";

interface PotentialAllowance {
  id: string;
  name: string;
  amount: string;
  estimatedValue: number;
  reason: string;
  icon: string;
}

// Count-up hook for animating the headline owed figure.
function useCountUp(target: number, durationMs = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!isFinite(target) || target <= 0) {
      setValue(target || 0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return value;
}

export default function NewCheck_Step3_Result({ resultState }: { resultState?: any } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { result, shiftDetails, advancedPayslip } = resultState || location.state || {};
  const [user, setUser] = useState<User | null>(null);
  const fromDashboard = location.state?.fromDashboard;
  const [unlocking, setUnlocking] = useState(false);
  const { isPremium } = useSubscription();
  const { credits, refetch: refetchCredits } = useUserCredits();
  const sessionReportIdRef = useRef<string | null>(null);
  const [leadEmail, setLeadEmail] = useState("");
  const [leadSent, setLeadSent] = useState(false);
  const [sendingLead, setSendingLead] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
  }, []);

  // Save calculation for logged-in users (unchanged behaviour).
  useEffect(() => {
    if (fromDashboard || !result || !shiftDetails) return;
    const save = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        await supabase.from("calculations").insert({
          user_id: user.id,
          shift_data: shiftDetails,
          breakdown: result,
        });
      } catch (e) {
        console.error("Error saving calculation:", e);
      }
    };
    save();
  }, [shiftDetails, result, fromDashboard]);

  const isUnsureMode = result?.mode === "unsure";
  const maxUnsure = isUnsureMode ? (result?.overallMaxUnderpayment || 0) : 0;
  const underpayment = isUnsureMode ? maxUnsure : (result?.underpayment || 0);
  const isUnderpaid = underpayment > 0;
  const potentialAllowances: PotentialAllowance[] = result?.potentialAllowances || [];
  const issueCount =
    (Array.isArray(result?.reasons) ? result.reasons.length : 0) +
    (potentialAllowances?.length || 0);
  const owedAnimated = useCountUp(isUnderpaid ? underpayment : 0);

  // No account required to buy: save the report (owned if signed in, otherwise
  // anonymous) and send the buyer straight to Stripe with the report id.
  const handleUnlock = async () => {
    // Legacy label only — the database accepts "full_report"/"backpay_pack" here.
    // It grants nothing: paid access comes from payment_status, set server-side only.
    const product = "full_report";
    if (!result || !shiftDetails) return;
    if (unlocking) return;
    setUnlocking(true);
    try {
      // Reuse a row created earlier in this session for the same result.
      let reportId = sessionReportIdRef.current;
      if (!reportId) {
        const { data, error } = await (supabase as any)
          .from("reports")
          .insert({
            user_id: user?.id ?? null,
            email: leadEmail || user?.email || null,
            result,
            inputs: { shiftDetails, advancedPayslip },
            owed_amount: isUnderpaid ? underpayment : 0,
            product,
            payment_status: "free",
          })
          .select("id")
          .single();
        if (error || !data) throw error || new Error("No row returned");
        reportId = data.id as string;
        sessionReportIdRef.current = reportId;
        track("report_saved");
      } else {
        // Update product preference on the existing row.
        await (supabase as any)
          .from("reports")
          .update({ product })
          .eq("id", reportId);
      }

      localStorage.setItem("pendingReportId", reportId);

      // Signed-in users with credits get the report unlocked without paying.
      if (user && (credits > 0 || isPremium)) {
        navigate(`/report/${reportId}`);
        return;
      }

      // Tier choice and checkout happen on the saved report, which binds payment to an account.
      navigate(`/report/${reportId}`);
    } catch (e: any) {
      funnel("check_error", { stage: "report_save" });
      console.error("Error creating report:", e);
      toast.error("Couldn't start your report — please try again.");
      setUnlocking(false);
    }
  };

  const handleEmailResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = leadEmail.trim();
    if (!email || sendingLead) return;
    setSendingLead(true);
    const { error } = await supabase.from("leads").insert({
      email,
      calculation_data: result,
      shift_details: shiftDetails,
    });
    setSendingLead(false);
    if (error) {
      console.error("Error saving lead:", error);
      toast.error("Couldn't save your email — please try again.");
      return;
    }
    setLeadSent(true);
    toast.success("Saved — we'll email your result.");
  };

  if (!result || !shiftDetails) {
    return <Navigate to="/check" replace />;
  }

  return (
    <>
      {user ? <NavBar /> : <PublicNavBar />}
      <main className={`checker-page ${!user ? "checker-public" : ""}`}>
        <header className="checker-heading">
          <ProgressIndicator currentStep={3} />
          <h1>Your pay check</h1>
          <p>{result.comparisonScope === "typical-week" ? "One typical week, compared with 1/4.33 of your monthly gross pay." : "A preliminary estimate using official Fair Work rates and simplified pay rules."}</p>
        </header>
        <PreliminaryNotice className="mb-6" />
        {result?.leave?.hours > 0 && (
          <p className="text-sm text-muted-foreground mb-6">
            Your payslip shows {result.leave.hours} hours of paid leave{result.leave.amount > 0 ? ` ($${Number(result.leave.amount).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} paid)` : ""}. This check assesses worked hours only — leave pay and any leave loading are recognised but not assessed.
          </p>
        )}
        <div className="checker-result-layout">
          <article className="checker-sheet">
            <div className="checker-sheet-header">
              <span className="ledger-label">PAY CHECK</span>
              {shiftDetails?.date && <span className="font-mono text-[13px] text-muted-foreground">Pay period starting {new Date(`${shiftDetails.date}T12:00:00`).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</span>}
            </div>
            {isUnderpaid ? (
              <div className="checker-result-headline">
                <div className="ledger-label mb-3">
                  {isUnsureMode ? `${ESTIMATE_LABEL} · ${MULTI_LEVEL_LABEL}` : ESTIMATE_LABEL}
                </div>
                <div className={`checker-owed figure ${isUnsureMode && estimateDisplay(result).range ? "checker-owed-range" : ""}`}>
                  {isUnsureMode ? estimateDisplay(result).amount : `$${owedAnimated.toLocaleString("en-AU", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`}
                </div>
                {isUnsureMode ? (
                  <div className="mt-3 text-sm text-muted-foreground max-w-md mx-auto">
                    {MULTI_LEVEL_LABEL}. Confirm your classification and check again before relying on this figure.
                  </div>
                ) : (
                  <div className="mt-4 text-[17px] text-foreground">
                    We found {issueCount || 1} possible issue{(issueCount || 1) === 1 ? "" : "s"} with this pay period. Allowances are listed as possible issues and are not included in this figure.
                  </div>
                )}
              </div>
            ) : (
              <div className="checker-result-headline">
                <div className="mb-4">
                  <CheckCircle className="h-7 w-7 text-primary" />
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold">No shortfall found in this preliminary estimate</h2>
                <p className="text-muted-foreground mt-2">
                  Our simplified check didn't find an underpayment for this pay period.
                </p>
              </div>
            )}


            <dl className="checker-result-meta">
              <div><dt>Award</dt><dd>{result?.awardName || shiftDetails?.awardCode || "—"}</dd></div>
              <div><dt>Classification</dt><dd>{result?.classification || shiftDetails?.classificationId || "—"}</dd></div>
              <div><dt>Employment</dt><dd>{shiftDetails?.employmentType || "—"}</dd></div>
            </dl>
            {isUnderpaid && <LockedTeaser result={result} />}
          </article>
          {(
            <aside className="checker-unlock no-print">
              <h2>Get your full report</h2>
              {!isUnderpaid && <p className="text-sm text-ink-2 mb-4">Want to check every payslip? Pay Protection covers a full year.</p>}
              <p className="text-sm text-ink-2 mb-4">Pay Check $9 and Underpayment Report + Recovery Pack $29 are one-off paid options · Pay Protection $59/year is an optional yearly subscription</p>
              <p className="text-sm text-ink-2 mb-4">$9 includes the estimate and permitted reasons, without PDF. $29 includes detailed evidence where recorded, a payroll enquiry you edit and send yourself, and PDF. Pay with your email in Stripe; after server verification, use a secure sign-in link sent to the same email to access your report.</p>
              <Link to="/sample-report" className="block text-sm underline mb-4">View a fictional $29 sample report and recovery pack</Link>
              <div className="mb-4"><p className="text-sm text-ink-2">Free help in every outcome: read <Link to="/recover-unpaid-wages" className="underline">how to recover unpaid wages</Link>. The Fair Work Ombudsman's help is free (13 13 94) and doesn't need an AwardPay purchase.</p></div>
              <ReportIncludes />
                {user && credits > 0 && (
                  <div className="text-sm text-center text-muted-foreground">
                    You have <strong className="text-foreground">{credits}</strong> report
                    credit{credits === 1 ? "" : "s"} left from your Back-Pay Pack.
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => handleUnlock()}
                    disabled={unlocking}
                  >
                    {unlocking
                      ? "Preparing…"
                      : isPremium
                      ? "Open full report"
                      : credits > 0
                      ? `Unlock with 1 credit (${credits} left)`
                      : "See report options"}
                  </Button>
                </div>
                <p className="text-[13px] text-center text-muted-foreground">
                  Secure checkout by Stripe
                </p>

            </aside>
          )}
        </div>
        {(
          <section className="checker-email no-print">
            <h2>Not ready yet?</h2>
            {!leadSent ? (
              <form onSubmit={handleEmailResult}>
                <div className="flex-1 min-w-0">
                  <Label htmlFor="result-email">Email address</Label>
                  <Input id="result-email" type="email" required value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)} placeholder="Not ready? Email me my result" />
                </div>
                <Button type="submit" variant="secondary" disabled={sendingLead}>
                  {sendingLead ? "Sending…" : "Email it to me"}
                </Button>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">Thanks — we'll send your result to {leadEmail}.</p>
            )}
          </section>
        )}
        <div className="no-print mt-6">
          <Button variant="link" onClick={() => navigate("/check")} className="px-0">Check another payslip</Button>
        </div>
        <p className="text-[13px] text-muted-foreground mt-4">AwardPay is an interpretation tool, not legal advice.</p>
      </main>
    </>
  );
}