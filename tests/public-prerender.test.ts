import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { PUBLIC_ROUTES, publicPrerender } from "../scripts/public-prerender";

test("prerender emits only the eleven approved informational routes", () => {
  expect([...PUBLIC_ROUTES]).toEqual(["/", "/how-it-works", "/pricing", "/why-awardpay", "/contact", "/employers", "/resources", "/penalty-rates-calculator", "/award-pay-rates", "/sample-report", "/recover-unpaid-wages"]);
  const bundle: any = { "index.html": { type: "asset", source: readFileSync("index.html", "utf8") } };
  for (const name of ["construction", "hospitality", "retail", "healthcare", "manufacturing", "transport", "agriculture", "education"]) {
    bundle[name] = { type: "asset", name: `${name}.jpg`, fileName: `assets/${name}-test.jpg` };
  }
  bundle["logo"] = { type: "asset", name: "golden-a-swoosh-logo.png", fileName: "assets/logo-test.png" };
  const emitted: string[] = [];
  const hook = publicPrerender().generateBundle;
  if (typeof hook !== "function") throw new Error("Missing prerender hook");
  hook.call({ emitFile: (asset: any) => { emitted.push(asset.fileName); return asset.fileName; } } as any, {} as any, bundle, false);
  expect(emitted).toEqual(["how-it-works/index.html", "pricing/index.html", "why-awardpay/index.html", "contact/index.html", "employers/index.html", "resources/index.html", "penalty-rates-calculator/index.html", "award-pay-rates/index.html", "sample-report/index.html", "recover-unpaid-wages/index.html"]);
});