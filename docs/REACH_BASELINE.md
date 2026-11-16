# The Reach Riverside — SEO, conversion and performance baseline (T03)

Captured **14 October 2026** (Phase 0), against commit `0358c66`. This records only what could be **observed without account access**. Everything that needs Search Console, Business Profile, Resos, Wix analytics or real-user data is listed as **NOT AVAILABLE** with the person who can provide it. No scores, rankings or traffic figures have been estimated or invented. Do not commit exports containing private analytics or customer data to this repository.

## 1. Observed without account access

### Live responses (single read-only request each, 14 Oct 2026 ~21:52 BST, UK broadband; one sample, not a benchmark)

| URL | Result | Notes |
|---|---|---|
| `https://www.thereachriverside.com/` | 200, 18,698 B, TTFB ≈ 0.22 s | Byte-identical to `site/index.html` |
| `/menus.html`, `/about.html`, `/faq.html` | 200 | Byte-identical to local files |
| `/sitemap.xml` | **404** (2,205 B error body) | Audit A02, unchanged |
| `/robots.txt` | 200, 499 B | Wix-generated, not the 79-byte local file |
| `/about` (no extension) | 404 | Audit A03, unchanged |
| `https://www.thereachbrasserie.com/about` | 1 redirect → `https://www.thereachriverside.com/about` → **404** | Audit A03, unchanged |
| `https://zaichrista.github.io/Reach-Riverside-site/` (+ `/sitemap.xml`) | **404 "Site not found"** | **Changed since the audit** (was 200). See `RELEASE_PROCESS.md` §2 |

### Page weight (local, deterministic; 12,045,010 B across 133 files in `site/`, `.DS_Store` excluded)

| Asset class | Files | Bytes |
|---|---|---|
| Images (`assets/img`) | 53 | 9,967,153 (26 files / 7,369,200 B are unreferenced, audit A21) |
| Video (`assets/video`) — unreferenced, no `<video>` in HTML | 1 | 1,272,901 |
| Wix JS modules (`js/wix`, 26 `.js` + 26 `.ts` twins; only 12 modules imported) | 52 | 196,408 `.js` / 242,707 `.ts` |
| Fonts (self-hosted WOFF2) | 7 | 142,256 |
| CSS (one shared file) | 1 | 45,052 (≈ 10,980 gzip) |
| Custom JS (`assets/js`) | 7 | 41,750 (`main.js` ≈ 5,903 gzip) |

Directly referenced subresources per page (HTML `src`/`href`/`poster` only; **excludes** CSS background images, scripts' dynamic requests, the Behold feed and Google Maps, so this is a floor, not total transfer):

| Page | HTML | Direct subresources | KiB |
|---|---|---|---|
| index | 18,698 B | 27 files | 1,902 |
| about | 8,093 B | 8 | 257 |
| careers | 8,810 B | 10 | 269 |
| christmas | 13,051 B | 11 | 196 |
| contact | 7,433 B | 7 | 178 |
| faq | 51,773 B | 7 | 178 |
| menus | 5,224 B | 9 | 187 |
| private-dining | 8,437 B | 10 | 378 |
| whats-on | 8,680 B | 8 | 180 |

All 13 local URLs (10 pages, `robots.txt`, `sitemap.xml`, `/`) return 200 from a local static server, and every directly referenced asset resolves.

### Current on-site conversion points (from source; none are instrumented)

Resos booking link `https://restaurant-1779620176.resos.com/booking` (every page), `tel:02081677999`, `mailto:info@thereachriverside.com`, Google Maps directions link, private-dining / Christmas / careers form submissions (Wix Forms), Instagram link. No GA4/GTM/pixel/analytics code exists in `site/` (audit §11), so **there is no site-side event baseline**.

## 2. NOT AVAILABLE — needs owner access

| Metric | Source | Who | Status |
|---|---|---|---|
| Indexed pages, Google-selected canonicals, sitemap status, 404s | Google Search Console (property for `www.thereachriverside.com`, and for the old Brasserie domain) | Owner grants read access or exports | **NOT AVAILABLE** |
| Queries, impressions, clicks, CTR, position by page/device/country, last 16 months | Search Console Performance | Owner | **NOT AVAILABLE** (domain changed recently; little data is possible) |
| Business Profile views, direction requests, calls, website/booking clicks, listing name/category/hours | Google Business Profile insights/export | Owner | **NOT AVAILABLE** |
| Bookings by source, covers, cancellations, confirmation branding | Resos reporting | Owner | **NOT AVAILABLE** |
| Sessions, traffic sources, top pages, device split | Wix dashboard analytics (if enabled) or any existing analytics account | Owner | **NOT AVAILABLE** (whether any exists is unknown) |
| Core Web Vitals field data (LCP/INP/CLS), CrUX | Search Console CWV report / PageSpeed Insights field section | Owner or public CrUX if traffic is sufficient | **NOT AVAILABLE** (not queried; low traffic may mean no data) |
| Enquiry/application counts and delivery confirmation | Wix Forms submissions / notification mailbox | Owner | **NOT AVAILABLE** |
| Referring domains/backlinks to old and new domains | Search Console Links report | Owner | **NOT AVAILABLE** |
| Lab performance (LCP, TBT, CLS, Speed Index) | Lighthouse/PageSpeed under fixed settings | — | **NOT CAPTURED**: running it on this machine would give a noisy single sample and no scores were fabricated. Capture with the protocol in §4 |

## 3. Proposed conversion definitions (for the owner to approve or change)

These are definitions, not instrumentation. Nothing was added to the site (T12 is Phase 2).

| Event | Definition | Notes |
|---|---|---|
| `booking_click` | Click on any Resos "Book a table" link | **A click is not a booking.** Completed bookings only come from Resos |
| `phone_click` / `email_click` | `tel:` / `mailto:` activation | |
| `directions_click` | Google Maps directions link | |
| `enquiry_success` | Wix Form submission success state (private dining, Christmas) | Counts only confirmed success |
| `application_success` | Careers form success state | No CV/personal data in any payload |
| `menu_view` | Menus page with ≥ 1 menu section opened | Optional |

The owner must confirm which of these count as a "conversion" and whether Resos can report completed bookings by referral source.

## 4. Repeatable lab-measurement protocol (to run once access/permission is agreed)

Use free tools only (Chrome DevTools Lighthouse or PageSpeed Insights): mobile emulation, "Slow 4G" throttling, cleared cache, the same Chrome version, three runs per URL with the median recorded, in both day and night themes for `/`. URLs: `/`, `/menus.html`, `/christmas.html`, `/contact.html`. Record: date/time, tool+version, metric values, and the **production** URL (not a Pages or local copy). Record any run where the Behold feed or Maps embed failed. Repeat unchanged after each coherent release.

## 5. Annotations and comparison periods

- **Domain/brand change** (Brasserie → Riverside): the date is **not recorded in the repository** — owner to supply. Compare only periods fully after it, or segment around it; do not compare the new domain against the old one as if equal.
- **Christmas season:** the site advertises **9 November to 28 December 2026**. Treat late Oct–Dec changes in bookings/enquiries as seasonal before attributing them to code. Compare against last year only if comparable data exists for the old domain.
- **Release markers:** annotate every Wix release date (see `RELEASE_PROCESS.md` §7) on any chart/report.
- **Recommended comparison windows:** 28 days before vs 28 days after a release, same weekdays, excluding the Christmas ramp unless comparing like-for-like with the previous season.
- **Known measurement gap:** the Resos booking funnel currently has no connection to the website, so website-attributed bookings cannot be proven today.
