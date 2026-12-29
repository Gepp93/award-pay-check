// Privacy-safe GA4 helpers. Every event goes through track(), which replaces the
// page URL, path and referrer with sanitised values. Never pass personal data,
// emails, report IDs, session IDs, payroll details or amounts.
type Params = Record<string, string | number | boolean>;
declare global { interface Window { gtag?: (...args: unknown[]) => void } }

const PRODUCTION_HOSTS = ["www.awardpay.com.au", "awardpay.com.au"];
/** Analytics is sent only from the live site, so preview and test visits never reach GA4. */
export const analyticsEnabled = (host: string) => PRODUCTION_HOSTS.includes(host);

// Indexable public pages: the only ones allowed to keep campaign attribution.
const LANDING_PATHS = new Set(["/", "/how-it-works", "/pricing", "/employers", "/resources", "/recover-unpaid-wages", "/sample-report", "/why-awardpay", "/contact", "/check"]);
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

// Last line of defence: drop any text value that looks like an email, ID, checkout session or URL.
const SENSITIVE = /@|https?:|[0-9a-f]{8}-[0-9a-f]{4}-|cs_(?:test|live)_|\d{6,}/i;
const PRIVATE_PARAM_KEY = /session|email|(?:^|[_-])id(?:$|[_-])|(?:report|user|customer|payer|purchase)id$/i;

/** Decode for screening as well as allowlisting, so encoded secrets cannot slip through. */
function decodedValue(value: string): string | null {
  let decoded = value;
  try {
    for (let i = 0; i < 2; i += 1) {
      if (SENSITIVE.test(decoded)) return null;
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
  } catch { return null; }
  return SENSITIVE.test(decoded) ? null : decoded;
}

const CAMPAIGN_VALUES: Record<string, string[]> = {
  utm_source: ["google", "bing", "facebook", "instagram", "tiktok", "linkedin", "reddit", "youtube", "x", "twitter", "email", "newsletter", "shift_log"],
  utm_medium: ["cpc", "paid", "paid_social", "social", "email", "organic", "referral", "display", "video", "resource"],
};
const TRUSTED_RESOURCE_CAMPAIGN = "worker_toolkit";
function campaignValue(input: URLSearchParams, key: string): string {
  const value = input.get(key);
  return value ? decodedValue(value)?.toLowerCase() ?? "" : "";
}
/** Keeps only known source/medium values; worker_toolkit is allowed only for the shift-log QR link. */
export function safeCampaign(search: string): string {
  const input = new URLSearchParams(search), out = new URLSearchParams();
  const source = campaignValue(input, "utm_source");
  const medium = campaignValue(input, "utm_medium");
  if (CAMPAIGN_VALUES.utm_source.includes(source)) out.set("utm_source", source);
  if (CAMPAIGN_VALUES.utm_medium.includes(medium)) out.set("utm_medium", medium);
  if (source === "shift_log" && medium === "resource" && campaignValue(input, "utm_campaign") === TRUSTED_RESOURCE_CAMPAIGN) {
    out.set("utm_campaign", TRUSTED_RESOURCE_CAMPAIGN);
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

export function safeParams(params: Params): Params {
  return Object.fromEntries(Object.entries(params).filter(([key, value]) =>
    !key.startsWith("page_") && !PRIVATE_PARAM_KEY.test(key) &&
    !(typeof value === "string" && (value.length > 80 || decodedValue(value) === null))));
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
