# Vercel measurement for the static portfolio

The HTML loads [`src/vercel-observability.js`](../src/vercel-observability.js), which initializes the official queues and defers the same-origin scripts `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`. No packages or build step are added. Existing collectors are not inserted twice. Only HTTPS on `www.ticonsky.dev` loads them; localhost, file URLs, previews and GitHub Pages do not send measurements.

Both beforeSend hooks reduce measurement URLs to the canonical origin and `/`: query strings, hashes, unknown paths and Friendly/CLI state are excluded. Custom analytics events are rejected. No form fields, terminal commands, user identifiers or custom properties are added. The 404 document is unchanged and does not load measurement scripts. Vercel still processes ordinary network metadata and aggregate device, location and referral information; this is not zero data collection. Web Analytics uses a request-derived hash instead of third-party cookies and discards visitor session identification after 24 hours.

## Enable and verify

In Vercel, open the `portafolio` project under `sembr-alas`. Open Analytics and Speed Insights separately. If either shows Enable, enable only the free Hobby/free tier; do not select Pro, Plus or a trial. A Get Started integration screen may already mean the feature is enabled. After enabling, redeploy the latest main commit if the collection routes are unavailable.

Open https://www.ticonsky.dev/ without a blocker. In browser Network, distinguish JavaScript GET 200 responses from successful POSTs to `/_vercel/insights/view` and `/_vercel/speed-insights/vitals` (or Vercel's configured intake paths). Interact with the page and then switch tabs to flush performance metrics. A headless automated browser can be intentionally ignored by the official collectors. Confirm actual processing separately in each dashboard, filtering Production and the current period. HTTP acceptance alone does not prove dashboard aggregation.

## Free limits checked 2026-12-06

- Web Analytics Hobby: 50,000 events/month across the team, unlimited projects, one-month reporting window, no custom events; collection pauses at the limit without event overage charges.
- Speed Insights free: 10,000 events over a rolling 30 days shared across the team, RES only, 24-hour and 7-day date ranges. Collection pauses for at least 14 days at the limit and while rolling usage remains above half the allowance. No event overage charge. Full Core Web Vitals breakdowns require Plus, which is not enabled here.
- The script requests also consume ordinary hosting request/transfer allowances. This integration does not change the account plan.

Official sources:
- https://vercel.com/docs/analytics/quickstart
- https://vercel.com/docs/speed-insights/quickstart
- https://vercel.com/docs/analytics/privacy-policy
- https://vercel.com/docs/analytics/limits-and-pricing
- https://vercel.com/docs/speed-insights/limits-and-pricing
