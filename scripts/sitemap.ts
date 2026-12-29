export const BASE_URL = "https://www.awardpay.com.au";

export const staticPaths = [
  { path: "/", priority: "1.0" },
  { path: "/why-awardpay", priority: "0.8" },
  { path: "/how-it-works", priority: "0.8" },
  { path: "/pricing", priority: "0.8" },
  { path: "/contact", priority: "0.6" },
  { path: "/employers", priority: "0.8" },
  { path: "/resources", priority: "0.8" },
  { path: "/check", priority: "0.9" },
  { path: "/penalty-rates-calculator", priority: "0.8" },
  { path: "/award-pay-rates", priority: "0.8" },
  { path: "/sample-report", priority: "0.6" },
  { path: "/recover-unpaid-wages", priority: "0.8" },
];

export function renderSitemap(awardSlugs: string[] = []): string {
  const urls = [
    ...staticPaths.map((p) => ({ loc: `${BASE_URL}${p.path}`, priority: p.priority })),
    ...awardSlugs.map((slug) => ({ loc: `${BASE_URL}/underpaid/${slug}`, priority: "0.7" })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
}
