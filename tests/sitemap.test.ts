import { expect, test } from "bun:test";
import { renderSitemap } from "../scripts/sitemap";

test("clean sitemap generation includes all twelve public canonical URLs", () => {
  const xml = renderSitemap();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(urls).toEqual([
    "https://www.awardpay.com.au/",
    "https://www.awardpay.com.au/why-awardpay",
    "https://www.awardpay.com.au/how-it-works",
    "https://www.awardpay.com.au/pricing",
    "https://www.awardpay.com.au/contact",
    "https://www.awardpay.com.au/employers",
    "https://www.awardpay.com.au/resources",
    "https://www.awardpay.com.au/check",
    "https://www.awardpay.com.au/penalty-rates-calculator",
    "https://www.awardpay.com.au/award-pay-rates",
    "https://www.awardpay.com.au/sample-report",
    "https://www.awardpay.com.au/recover-unpaid-wages",
  ]);
  expect(urls).toHaveLength(12);
});
