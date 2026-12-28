import { afterEach, beforeEach, expect, test } from "bun:test";
import { analyticsEnabled, safeCampaign, safeContext, safePath, safeReferrer, track, trackPageView, trackPurchaseOnce } from "../src/lib/analytics";

const UUID = "550e8400-e29b-41d4-a716-446655440000";
const EMAIL = "worker@example.com";
const SESSION = "cs_live_a1B2c3D4e5F6synthetic";
const SECRETS = [UUID, EMAIL, "worker%40example.com", SESSION, "tier_session", "guest=1", "4321.50"];

let calls: unknown[][] = [];
const store = new Map<string, string>();
const originalGlobals = new Map(["window", "document", "localStorage"].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
afterEach(() => {
  for (const [key, descriptor] of originalGlobals) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete (globalThis as any)[key];
  }
});
function visit(hostname: string, pathname: string, search = "", referrer = "", title = "AwardPay") {
  calls = [];
  (globalThis as any).window = { location: { hostname, origin: `https://${hostname}`, pathname, search }, gtag: (...args: unknown[]) => { calls.push(args); } };
  (globalThis as any).document = { referrer, title };
  (globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); } };
}
const sent = () => JSON.stringify(calls);
const expectClean = () => { for (const secret of SECRETS) expect(sent()).not.toContain(secret); };
beforeEach(() => store.clear());

test("report routes are sent as stable labels, never IDs", () => {
  expect(safePath(`/report/${UUID}`)).toBe("/report/[id]");
  expect(safePath(`/v2/report/${UUID}/`)).toBe("/v2/report/[id]");
  expect(safePath("/underpaid/retail-award")).toBe("/underpaid/[award]");
  expect(safePath("/pricing/")).toBe("/pricing");
  expect(safePath(`/${EMAIL}`)).toBe("/[other]");
  expect(safePath(`/report/${UUID}/extra/${EMAIL}`)).toBe("/[other]");
});

test("referrers are reduced to their origin", () => {
  expect(safeReferrer(`https://www.awardpay.com.au/report/${UUID}?tier_session=${SESSION}&guest=1#x`)).toBe("https://www.awardpay.com.au/");
  expect(safeReferrer(`https://www.google.com/search?q=${EMAIL}`)).toBe("https://www.google.com/");
  expect(safeReferrer("")).toBe("");
  expect(safeReferrer("not a url")).toBe("");
});

test("only known campaign values survive, and only on public landing pages", () => {
  expect(safeCampaign(`?utm_source=Google&utm_medium=cpc&utm_campaign=${EMAIL}&email=${EMAIL}&tier_session=${SESSION}`)).toBe("?utm_source=google&utm_medium=cpc");
  expect(safeCampaign(`?utm_source=${UUID}&utm_medium=${EMAIL}`)).toBe("");
  const loc = (pathname: string) => ({ origin: "https://www.awardpay.com.au", pathname, search: "?utm_source=google&utm_medium=cpc" });
  expect(safeContext(loc("/pricing"), "").page_location).toBe("https://www.awardpay.com.au/pricing?utm_source=google&utm_medium=cpc");
  expect(safeContext(loc(`/report/${UUID}`), "").page_location).toBe("https://www.awardpay.com.au/report/[id]");
});

test("shift-log QR attribution survives while sensitive URL data is rejected", () => {
  const query = `?utm_source=shift_log&utm_medium=resource&utm_campaign=worker_toolkit&session_id=${SESSION}&id=${UUID}&email=${encodeURIComponent(EMAIL)}`;
  const expected = "?utm_source=shift_log&utm_medium=resource&utm_campaign=worker_toolkit";
  expect(safeCampaign(query)).toBe(expected);
  expect(safeCampaign(`?utm_source=shift_log&utm_medium=resource&utm_campaign=${encodeURIComponent(EMAIL)}`)).toBe("?utm_source=shift_log&utm_medium=resource");
  expect(safeCampaign(`?utm_source=shift_log&utm_medium=resource&utm_campaign=${encodeURIComponent(SESSION)}`)).toBe("?utm_source=shift_log&utm_medium=resource");
  expect(safeCampaign("?utm_source=shift_log&utm_medium=resource&utm_campaign=not-allowed")).toBe("?utm_source=shift_log&utm_medium=resource");
  expect(safeCampaign("?utm_source=google&utm_medium=cpc&utm_campaign=worker_toolkit")).toBe("?utm_source=google&utm_medium=cpc");
  expect(safeCampaign("?utm_source=shift_log&utm_medium=cpc&utm_campaign=worker_toolkit")).toBe("?utm_source=shift_log&utm_medium=cpc");

  visit("www.awardpay.com.au", "/resources", query, `https://www.awardpay.com.au/report/${UUID}?tier_session=${SESSION}&email=${encodeURIComponent(EMAIL)}`);
  trackPageView();
  track("resource_download", { session: "synthetic", email: EMAIL, note: "worker%40example.com" });
  expectClean();
  const events = calls.filter((c) => c[0] === "event");
  expect(events.map((c) => c[1])).toEqual(["page_view", "resource_download"]);
  expect(events[0][2]).toMatchObject({ page_path: "/resources", page_location: `https://www.awardpay.com.au/resources${expected}`, page_referrer: "https://www.awardpay.com.au/" });
  expect(events[1][2]).toMatchObject({ page_path: "/resources", page_location: `https://www.awardpay.com.au/resources${expected}` });
  expect(events[1][2]).not.toHaveProperty("session");
  expect(events[1][2]).not.toHaveProperty("email");
  expect(events[1][2]).not.toHaveProperty("note");
});

test("page views on a paid report return leak nothing sensitive", () => {
  visit("www.awardpay.com.au", `/report/${UUID}`, `?tier_session=${SESSION}&guest=1&email=${encodeURIComponent(EMAIL)}`, `https://checkout.stripe.com/c/pay/${SESSION}?prefilled_email=${EMAIL}`);
  trackPageView();
  expectClean();
  const event = calls.find((c) => c[0] === "event")!;
  expect(event[1]).toBe("page_view");
  expect(event[2]).toMatchObject({ page_path: "/report/[id]", page_location: "https://www.awardpay.com.au/report/[id]", page_referrer: "https://checkout.stripe.com/" });
  expect(calls.some((c) => c[0] === "set")).toBe(true);
});

test("every custom event carries the sanitised page and drops sensitive values", () => {
  visit("www.awardpay.com.au", `/report/${UUID}`, `?tier_session=${SESSION}&guest=1`, `https://www.awardpay.com.au/report/${UUID}?tier_session=${SESSION}`);
  track("checkout_started", { tier: "underpayment_report", page_location: `https://x/${UUID}`, email: EMAIL, report: UUID, session: SESSION, gross: "4321.50 paid to worker@example.com" });
  trackPurchaseOnce(SESSION, { tier: "pay_protection" });
  trackPurchaseOnce(SESSION, { tier: "pay_protection" });
  expectClean();
  expect(calls.map((c) => c[1])).toEqual(["checkout_started", "purchase_confirmed"]);
  expect(calls[0][2]).toEqual({ tier: "underpayment_report", page_path: "/report/[id]", page_location: "https://www.awardpay.com.au/report/[id]", page_referrer: "https://www.awardpay.com.au/" });
  expect(calls[1][2]).toMatchObject({ tier: "pay_protection" });
});

test("normal public events still work on the live site", () => {
  visit("www.awardpay.com.au", "/check", "?industry=Retail&utm_source=facebook&utm_medium=paid_social", "https://www.google.com/search?q=award+checker", "Check your pay | AwardPay");
  trackPageView();
  track("check_started");
  track("check_completed", { industry: "Retail" });
  track("pricing_viewed");
  const events = calls.filter((c) => c[0] === "event");
  expect(events.map((c) => c[1])).toEqual(["page_view", "check_started", "check_completed", "pricing_viewed"]);
  expect(events[0][2]).toEqual({ page_path: "/check", page_location: "https://www.awardpay.com.au/check?utm_source=facebook&utm_medium=paid_social", page_referrer: "https://www.google.com/", page_title: "Check your pay | AwardPay" });
  expect(events[2][2]).toMatchObject({ industry: "Retail", page_path: "/check" });
});

test("nothing is sent from preview, test or local addresses", () => {
  expect(analyticsEnabled("www.awardpay.com.au")).toBe(true);
  expect(analyticsEnabled("awardpay.com.au")).toBe(true);
  for (const host of ["localhost", "id-preview--abc.lovable.app", "award-pay-check.lovable.app", "evil-awardpay.com.au.example.com"]) {
    expect(analyticsEnabled(host)).toBe(false);
    visit(host, "/pricing");
    trackPageView(); track("pricing_viewed"); trackPurchaseOnce("cs_test_synthetic");
    expect(calls).toEqual([]);
  }
});
