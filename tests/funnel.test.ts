import { expect, test, afterEach } from "bun:test";
import { createStageTracker, funnel } from "../src/lib/funnel";
const originals = new Map(["window", "document"].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
afterEach(() => { for (const [k, d] of originals) { if (d) Object.defineProperty(globalThis, k, d); else delete (globalThis as any)[k]; } });
function visit(host: string) {
  const calls: any[] = [];
  (globalThis as any).window = { location: { hostname: host, origin: `https://${host}`, pathname: "/report/fictional-private", search: "?email=worker@example.com&tier_session=cs_test_secret" }, gtag: (...args: any[]) => calls.push(args) };
  (globalThis as any).document = { referrer: "https://www.awardpay.com.au/report/secret?gross=1234" }; return calls;
}
test("operational funnel accepts only exact enums and deduplicates stages", () => {
  const calls = visit("www.awardpay.com.au"), stage = createStageTracker();
  stage("check_step_viewed", "pay"); stage("check_step_viewed", "pay");
  stage("check_step_completed", "pay"); stage("check_step_completed", "pay");
  stage("check_step_viewed", "worker@example.com");
  funnel("check_entry_chosen", { entry: "manual" });
  funnel("check_entry_chosen", { entry: "worker@example.com" });
  funnel("check_error", { stage: "calculation", shortfall: "1234" });
  funnel("payslip_read_outcome", { status: "failed" }); funnel("guest_link_sent");
  expect(calls).toHaveLength(5);
  const payload = JSON.stringify(calls);
  for (const secret of ["worker@", "cs_test", "fictional-private", "gross=", "1234", "shortfall"]) expect(payload).not.toContain(secret);
});
test("preview funnel emits no analytics", () => {
  const calls = visit("localhost"); funnel("guest_claim_completed"); funnel("checkout_error", { stage: "checkout" }); createStageTracker()("check_step_viewed", "award"); expect(calls).toEqual([]);
});
