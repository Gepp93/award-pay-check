// Privacy-safe GA4 helpers. Every event goes through track(), which replaces the
// page URL, path and referrer with sanitised values. Never pass personal data,
// emails, report IDs, session IDs, payroll details or amounts.
type Params = Record<string, string | number | boolean>;
declare global { interface Window { gtag?: (...args: unknown[]) => void } }

const PRODUCTION_HOSTS = ["www.awardpay.com.au", "awardpay.com.au"];
/** Analytics is sent only from the live site, so preview and test visits never reach GA4. */
export const analyticsEnabled = (host: string) => PRODUCTION_HOSTS.includes(host);

// Indexable public pages: the only ones allowed to keep campaign attribution.
const LANDING_PATHS = new Set(["/", "/how-it-works", "/pricing", "/employers", "/resources", "/why-awardpay", "/contact", "/check"]);
const STATIC_PATHS = new Set([...LANDING_PATHS, "/auth", "/reset-password", "/onboarding", "/award-finder", "/award-overview",
  "/weekly-pay-check", "/calculator", "/dashboard", "/app-dashboard", "/subscription", "/profile", "/new-check-step-3", "/reports",
  "/payment-complete", "/thank-you", "/v2", "/v2/industry", "/v2/check", "/v2/upload", "/v2/questions", "/v2/results", "/v2/reports",
  "/v2/payment-return", "/v2/coverage", "/v2/pricing", "/v2/sign-in", "/v2/how-it-works"]);
const DYNAMIC_PATHS: [RegExp, string][] = [
  [/^\/report\/[^/]+$/, "/report/[id]"],
  [/^\/v2\/report\/[^/]+$/, "/v2/report/[id]"],
  [/^\/underpaid\/[^/]+$/, "/underpaid/[award]"],
];

/** Stable route label: known pages as-is, dynamic pages without their ID, anything else "/[other]". */
export function safePath(pathname: string): string {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (STATIC_PATHS.has(path)) return path;
  return DYNAMIC_PATHS.find(([pattern]) => pattern.test(path))?.[1] ?? "/[other]";
}

const CAMPAIGN_VALUES: Record<string, string[]> = {
  utm_source: ["google", "bing", "facebook", "instagram", "tiktok", "linkedin", "reddit", "youtube", "x", "twitter", "email", "newsletter"],
  utm_medium: ["cpc", "paid", "paid_social", "social", "email", "organic", "referral", "display", "video"],
};
/** Keeps only known campaign source/medium values; every other query parameter is dropped. */
export function safeCampaign(search: string): string {
  const input = new URLSearchParams(search), out = new URLSearchParams();
  for (const [key, allowed] of Object.entries(CAMPAIGN_VALUES)) {
    const value = (input.get(key) ?? "").toLowerCase();
    if (allowed.includes(value)) out.set(key, value);
  }
  const query = out.toString();
  return query ? `?${query}` : "";
}

/** Referrer reduced to its origin: no path, query or hash. */
export function safeReferrer(referrer: string): string {
  try { const { protocol, origin } = new URL(referrer); return /^https?:$/.test(protocol) ? `${origin}/` : ""; } catch { return ""; }
}

export function safeContext(loc: { origin: string; pathname: string; search: string }, referrer: string) {
  const page_path = safePath(loc.pathname);
  const query = LANDING_PATHS.has(page_path) ? safeCampaign(loc.search) : "";
  return { page_path, page_location: `${loc.origin}${page_path}${query}`, page_referrer: safeReferrer(referrer) };
}

// Last line of defence: drop any text value that looks like an email, ID, checkout session or URL.
const SENSITIVE = /@|https?:|[0-9a-f]{8}-[0-9a-f]{4}-|cs_(?:test|live)_|\d{6,}/i;
export function safeParams(params: Params): Params {
  return Object.fromEntries(Object.entries(params).filter(([key, value]) =>
    !key.startsWith("page_") && !(typeof value === "string" && (value.length > 80 || SENSITIVE.test(value)))));
}

function context() { return safeContext(window.location, document.referrer); }
function send(...args: unknown[]) {
  try { if (analyticsEnabled(window.location.hostname)) window.gtag?.(...args); } catch { /* Analytics must never break the app. */ }
}

export function track(event: string, params: Params = {}) {
  try { send("event", event, { ...safeParams(params), ...context() }); } catch { /* ignore */ }
}

/** Applies the sanitised page to GA4's own automatic events as soon as the route changes. */
export function setPageContext() {
  try { send("set", context()); } catch { /* ignore */ }
}

export function trackPageView() {
  setPageContext();
  try {
    const page = context();
    // Page titles are fixed text per page; unknown pages send none.
    send("event", "page_view", page.page_path === "/[other]" ? page : { ...page, page_title: document.title });
  } catch { /* ignore */ }
}

// Fires once per verified Stripe session; the session ID is only stored locally, never sent.
export function trackPurchaseOnce(sessionId: string, params: Params = {}) {
  const key = `ga_purchase_${sessionId}`;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch { return; }
  track("purchase_confirmed", params);
}
