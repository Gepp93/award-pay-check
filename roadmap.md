## Recovery-pack offer (29 Dec 2026) — preview only, awaiting owner review
- [x] Free guide /recover-unpaid-wages with five verified official links, sitemap (12 URLs), prerender snapshot, links from Resources, home Check tools, footer and result pages.
- [x] "Your payroll review pack" inside the paid detailed report only: local editable enquiry and follow-up, review tick before copy/download, text and separate PDF downloads, fictional example on /sample-report.
- [x] $29 shown as "Underpayment Report + Recovery Pack" (official checkout name unchanged); $9 and $59 copy updated.
- [x] 341 tests, clean build, desktop/mobile preview checks with fictional data. No real checkout, email or customer report exercised.
- [ ] Publish only after separate owner approval.
- Limits: no amount in the draft for unsure-classification ranges or records that don't reconcile; reports record no official rate link, so the enquiry asks payroll to confirm rates.

## Approved report conversion — preview only
- [x] Factual report/PDF detail and range handling; correct tier copy.
- [x] Fictional sample page, links, sitemap (all prior 10 plus sample) and affected snapshots.
- [x] Checker lookup retry, scanner nonoverwrite, answers-only resume/discard and fixed-enum funnel events.
- [x] 332 tests; clean build; mocked desktop/mobile sample/PDF, lookup/calculation retry, refresh/resume/discard and delayed/unreadable scanner checks.
- Existing server projections may omit historical range bounds/provenance; no access widening. Real Stripe, claim/email delivery and live customer paths were deliberately not exercised.
- No live service calls, data changes or publication.

## Focused organic-search update — preview only
- [x] Two public pages, local-only segment arithmetic, official coverage guidance and contextual cards.
- [x] Refreshed four affected snapshots; actual clean dist/sitemap.xml has ten URLs. 322 tests and build pass; desktop/tablet/mobile layouts, synthetic $30 × 1.5 × 4, invalid inputs and links checked. No preview analytics requests.
- No publication or backend/payment/engine/auth/analytics-settings changes.

# Roadmap — AwardPay 2.0 Full Industry and Award Engine Expansion

## Growth update (Dec 2026) — preview only, awaiting review
- [x] Homepage search title/description; unique descriptions on all public pages; snapshots refreshed.
- [x] /resources page with the original shift-log PDF, guide, nav/footer/homepage links, sitemap and prerender (seven routes).
- [x] Clearer primary CTA and /check opening copy; no flow changes.
- [x] Analytics privacy: route labels, origin-only referrer, live-domain only; 7 mocked tests.
- [ ] Owner: review GA4 Enhanced measurement settings (history-based page changes, outbound clicks, forms, site search).
- [ ] Publish only after owner approval. Guest payment and sign-in-link email path remain untested with a real payment.

## Checker entry design — current scope
- [x] Replace only the /check entry presentation with two equally prominent upload/manual cards and compact trust messages using the supplied reference.
- [x] Verify existing upload/manual connections, resume and four viewport sizes; 299 tests pass, automatic build OK, no runtime errors. Scanner confirmation used a synthetic response; fresh real scan-to-result journeys not retested. No backend, payment or v2 routing changes and no publication.

## Final launch SEO — current scope
- [x] Generate initial HTML for only /, /how-it-works, /pricing, /why-awardpay, /contact and /employers using existing page content.
- [x] Add /employers to existing sitemap; remove both temporary hosting probes.
- [x] Verify generated HTML and public client mounting/navigation/checker; automatic build reports OK. Actual deployed output remains to verify after publication approval.
- No publication, redesign, award expansion, calculator or Stripe changes. Older payment tasks remain paused pending separate approval.

Preview-only. Engine v2 stays admin-only. No changes to Engine v1, Stripe, auth, DB records or saved reports. No publishing without explicit approval.

## Batch 1 — Construction (MA000020) + Electrical (MA000025) [in progress]
- [x] Verify award names/status/coverage via Fair Work API (both current, consolidated to 1 Jul 2026)
- [x] Download official pay rates, penalties, wage allowances (2023–2026)
- [x] Read award texts: MA000020 cl 12/16/18/29/30; MA000025 cl 11/13/14/20
- [x] Cross-check API rates against award text rate tables (CW1a $26.67, EW5 $29.45 verified)
- [x] Extend snapshot builder: award args + inline penalties (MA000020 has no penalty records in the Fair Work pay database — percentages sourced from award text, dated and cited)
- [x] Engine: weekend-is-overtime awards (null ordinary Sat/Sun), Saturday-noon rule (MA000020 cl 30.1(b)), RDO accrual handling (cl 16.2), inline penalty lookup
- [x] Rule packs: CONSTRUCTION + ELECTRICAL with clause citations
- [x] Hand-worked test cases C1–C14, E1–E11; X1 moved to MA000010 (MA000020 now supported)
- [x] Coverage registry (supported/partial/unsupported per award and scenario) + admin-only /v2/coverage page
- [x] Frontend: both awards added to the v2 award step (model.ts AWARDS)
- [x] Full test suite green (189 tests) + REPORT.md regenerated
- [x] AGENTS.md updated (inline-penalties exception)

## Batch 2 — Restaurant (MA000119), Clubs (MA000058), Pharmacy (MA000012), Hair and Beauty (MA000005) [done]
- [x] Official data verified and snapshotted (2023–2026 rates, penalties, allowances; all four have pay-database penalty records — no inline transcription needed)
- [x] Award texts read and cited (ordinary hours, penalty tables, overtime, breaks, minimum engagements)
- [x] Engine extensions: Saturday/Sunday time-of-day bands, per-day overtime tier rates
- [x] Four rule packs with clause citations; registered and selectable in the admin preview
- [x] 40 hand-worked cases (R1–R11, K1–K9, P1–P10, H1–H10) incl. historical rates, boundary and negative tests
- [x] Coverage registry updated; admin-only /v2/coverage shows all nine awards
- [x] End-to-end: deployed function returns exact hand-worked amounts for Construction, Electrical and Pharmacy cases (validator fixed to pass rdoAccrual through)
- [x] Full suite green (229 tests), typecheck clean, build OK; Engine v1, Stripe, auth, customer data untouched; nothing published

## Batch 3 (revised, cost-efficient) — one award per uncovered homepage industry [done]
- [x] MA000018 Aged Care (Healthcare) — award-text inline penalties (no DB records); Sat/Sun ordinary, OT tiers, casual OT, PH 250%/275%, ADO accrual via RDO mechanism
- [x] MA000120 Children's Services (Education) — inline penalties; weekend = overtime; casual weekend/PH Not assessed (no casual rates in award text)
- [x] MA000010 Manufacturing — DB penalties; day workers Mon–Fri 6am–6pm; weekend = overtime; OT 150%/200% (3h tiers); casual OT supported
- [x] MA000038 Road Transport — DB penalties; transport + distribution facility streams (penaltyGroup overrides); Sat/Sun ordinary penalties; Good Friday/Christmas Day distinct PH rates; oil distribution + shiftworkers excluded
- [x] MA000028 Horticulture — DB penalties; casuals any day 125%; FT/PT weekend = overtime; flat 150% OT (tierMinutes 0); Sunday OT Not assessed (harvest season)
- [x] Engine extensions: publicHolidayGfcd, nullable publicHoliday refs, penaltyGroup overrides, flat-OT label, generalized unpriced-day message
- [x] 20 hand-worked cases (AC1–4, CS1–4, MF1–4, RT1–5, HO1–4); full suite 250 green; typecheck clean
- [x] Coverage registry + award discovery + model.ts AWARDS updated; all 8 homepage industries now have a supported award
- [x] Temporary fwc-fetch-raw function deleted after snapshot download

## Later batches (not started)
- Further award batches paused by owner; no expansion during launch audit.

## Customer launch-readiness audit
- [x] Audit homepage → confirmed award/classification → scanner/manual → Engine v2 → itemised results → paid report (v2 paid reports absent; launch blocker documented).
- [x] Real owner/admin browser tests with six synthetic payslips; desktop/mobile, Partial/Unsupported, live signed-out gate and anonymous function rejection. Signed-in non-admin remains unverified without an authorised account.
- [x] Audit existing Stripe and proposed $9/$29/$59 products without changing checkout or entitlements; new Price IDs and product semantics require future approval/configuration.
- [x] Full suite 250 passing; latest preview build OK. Ranked NO-GO report: tests/v2/LAUNCH-READINESS-AUDIT.md. No publication or application changes.

## Three-tier pricing and payment safeguards — preview only
- [ ] Owner's new brief: server-only detailed report/PDF, per-transaction fulfillment, recoverable lifecycle, safe return/billing controls, isolated Stripe test infrastructure and honest end-to-end matrix. Preserve legacy webhook and formulas; no live payments/publication.
- [x] Exact $9/$29/$59 Payment Links and 2.0 preview offers; public $30 flow preserved until publication approval.
- [x] Additive protected purchases, recurring entitlements and authoritative v2 saved reports; legacy records untouched.
- [ ] Complete server verification, idempotent isolated webhook, renewal/cancellation/refund handling and owner access.
- [x] Explicit eligibility, RDO/ADO questions and Complete-only report sales; keep engine formulas/private access.
- [x] Automated security/entitlement tests (298 pass) and authenticated desktop/mobile locked-report checks; tests/TIER-PAYMENT-READINESS.md records PASS/FAIL and remaining limitations.
- [ ] Paid report/PDF access and real database concurrency verification (approved isolated paid fixture required).
- [x] Stripe destination includes all 10 owner-selected events; configured secret signature/no-op and deployed readiness verified.
- [ ] Real paid checkout → webhook → report/PDF and renewal/refund delivery verification (separate payment approval required).
- [ ] Confirm partial-refund/dispute restoration policy and signed-out customer launch journey; implement recovery/return flow after decisions. No publication.
- [ ] Fix duplicate-session false fulfillment handling and enforce tier-specific paid report/PDF delivery (current PDF boundary is UI-only).
- [ ] Set up isolated Stripe sandbox mode/keys/links/data and run actual delivery/lifecycle matrix; production remains strict live-only.
- [ ] At publish time: re-apply `REVOKE SELECT ON public.reports FROM anon, authenticated` + column grants (migration 0009) — temporarily re-granted (0010) so the currently published site keeps working.
- [ ] Owner-approved live purchase per tier (declined for now).
- [ ] AwardPay For Employers page (plan pending).

## Mobile carousel + For Employers [done except email]
- [x] Mobile-only swipe carousel for homepage industry cards
- [x] /employers page, nav links, sitemap
- [x] Secure enquiry storage + spam protection
- [x] Connect support notifications with Reply-To and stored-ID deduplication; preview submission/retry, four tests and build checks pass; only test enquiry deleted.
- [ ] Confirm support inbox receipt (blocked: support@awardpay.com.au hard-bounced; managed sending suppresses this address until 29 Nov 2026). Secure enquiry storage remains active.
