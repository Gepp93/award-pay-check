import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { safeContext } from "../src/lib/analytics";
const pages = JSON.parse(readFileSync("scripts/public-pages.json", "utf8"));
const routes = [
  ["/penalty-rates-calculator", "Penalty Rates Calculator Australia | AwardPay", "Australian penalty rates calculator"],
  ["/award-pay-rates", "Australian Award Pay Rates: Retail, Hospitality & Fast Food | AwardPay", "Find your Australian award pay rates"],
];
test("new routes are public V2Layout children with unique SEO and matching visible snapshots", () => {
  const app = readFileSync("src/App.tsx", "utf8");
  const publicRoutes = app.slice(app.indexOf('<Route element={<V2Layout />}>'), app.indexOf('</Route>', app.indexOf('<Route element={<V2Layout />}>')));
  const descriptions: string[] = [];
  for (const [path, title, heading] of routes) {
    expect(publicRoutes).toContain(`path="${path}"`);
    const page = pages.find((page: any) => page.path === path);
    expect(page.title).toBe(title);
    expect(page.canonical).toBe(`https://www.awardpay.com.au${path}`);
    expect(page.html).toMatch(new RegExp(`<h1[^>]*>${heading}</h1>`));
    expect(page.html).toContain('Independent general information');
    expect(page.html).toContain('not legal advice');
    for (const target of ['/check', '/pricing', '/resources']) expect(page.html).toContain(`href="${target}"`);
    descriptions.push(page.description);
  }
  expect(new Set(descriptions).size).toBe(2);
});
test("snapshots keep the calculator blank and link distinct coverage guidance to official sources", () => {
  const calculator = pages.find((p: any) => p.path === routes[0][0]).html;
  expect([...calculator.matchAll(/<input[^>]+value=""/g)]).toHaveLength(3);
  expect(calculator).not.toContain('role="status"');
  expect(calculator).toContain('Fictional example');
  expect(calculator).toContain('https://calculate.fairwork.gov.au/');
  const guide = pages.find((p: any) => p.path === routes[1][0]).html;
  for (const award of ['ma000004', 'ma000009', 'ma000003']) expect(guide).toContain(`${award}-summary`);
  expect(guide).toContain('standalone restaurants');
  expect(guide).toContain('takeaway');
  expect(guide).toContain('historical');
});
test("calculator values and sensitive query/referrer details do not enter analytics context", () => {
  for (const [pathname] of routes) {
    const context = safeContext({ origin: 'https://www.awardpay.com.au', pathname, search: '?rate=30&hours=4&multiplier=1.5&email=worker%40example.com&tier_session=cs_test_synthetic' }, 'https://www.awardpay.com.au/report/synthetic-private-id?rate=30&email=worker@example.com');
    expect(context.page_location).not.toContain('?');
    expect(context.page_referrer).toBe('https://www.awardpay.com.au/');
    const sent = JSON.stringify(context);
    for (const value of ['worker', 'synthetic', 'multiplier', 'hours', 'rate=']) expect(sent).not.toContain(value);
  }
  const source = readFileSync('src/features/v2/PenaltyRatesCalculator.tsx', 'utf8');
  for (const forbidden of ['localStorage', 'sessionStorage', 'fetch(', 'track(', 'supabase', 'URLSearchParams']) expect(source).not.toContain(forbidden);
});
