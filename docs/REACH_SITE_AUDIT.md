# The Reach Riverside — repository and live-site audit

Audit date: **14 October 2026, Europe/London**. Baseline: `main`, commit `0358c665e6d32123b50133f0e3f2786c19617ed6` (“Checkpoint before Reach SEO overhaul”). The working tree was clean before this audit. Only this report and `REACH_EXECUTION_PLAN.md` were created. No production files, CMS content, DNS, settings, submissions, commits or deployments were changed.

## 1. Findings at a glance

The website is a hand-coded static site in `site/`, with browser-side Wix CMS, Events and Forms integrations. It is **not an Astro/React application**. The customer-facing production domain is **https://www.thereachriverside.com**, served by Wix-managed hosting. A separate, active GitHub Pages copy is also public. There is no reason established by this audit to migrate frameworks or domains.

The baseline is stronger than a missing-metadata audit would suggest: all nine content pages have unique titles, descriptions, canonicals and Open Graph tags; all ten HTML files have exactly one H1; every static image has alt and dimension attributes; local file links resolve. Important defects exist outside those basics:

- **CRITICAL — A01:** A tracked debug log in the public repository contains an unredacted authorization value. Validity and scope were not tested. Treat it as exposed until the owner establishes otherwise.
- **HIGH — A02:** The production `/sitemap.xml` returns **404**. The local XML file exists and works on GitHub Pages, but is not what Wix serves at that URL.
- **HIGH — A03:** An indexed legacy `/about` URL redirects from the old domain to a **404**, instead of `/about.html`. Other tested extensionless routes also return 404.
- **HIGH — A05:** The substantial FAQ page is live and indexable but has no incoming links from other local pages and is absent from the local sitemap.
- **HIGH — A06:** Menu dishes and prices are absent from the initial HTML; they depend on JavaScript and live Wix reads. A cached menu can persist indefinitely during API failure.
- **HIGH — A08/A09:** Restaurant structured data is absent; the external booking page still identifies the business as **The Reach Brasserie**.

The issue register in section 12 is authoritative for severity. A confirmed observation is distinguished from a source-derived risk or an account-level verification gap. A missing sitemap is a serious discovery defect, **not proof that Google cannot index the website**.

## 2. Scope, evidence and limits

Read `AGENT.md` and `AGENTS.md`. Their descriptions differ in emphasis, but the files establish a static frontend backed by Wix. The user's audit-only instruction overrides any general instruction to release after changes. The root `node_modules/@wix/cli/agents/instructions.md` is absent; the installed cached CLI instructions were read at `/Users/zairachrista/.npm/_npx/75dcc8e0e5613276/node_modules/@wix/cli/agents/instructions.md`. No install, seed, upgrade, environment pull or release was run.

Work performed:

- Enumerated the repository, hidden configuration, tracked files, application asset files and installed skill/template directories. Appendix C lists every baseline tracked path. Vendor dependencies and generic unused templates were inventoried as tooling, not treated as live restaurant pages.
- Inspected all ten HTML documents, the shared CSS, all seven site-specific scripts, active Wix transports/stores/core code, module dependencies, configuration, workflows, seed plans and copy-sheet scripts.
- Parsed metadata, JSON-LD, headings, IDs, image attributes, local targets and fragment links. Checked syntax of all 33 production `.js` files and three copy-sheet `.mjs` files with `node --check`; all passed. This is not a formal HTML/CSS conformance certificate.
- Read image dimensions/formats with `sips`, and video properties with `ffprobe`. Inspected asset references and byte sizes.
- Read public HTTP responses, redirects, DNS and GitHub workflow history. All nine live content-page bodies match this checkout byte for byte; `/` matches `site/index.html`. The platform's robots and error responses differ.
- Called the existing deployed Wix public read functions, without changing them: paginated menus, Christmas menu, jobs, upcoming events and all three form schemas. Anonymous visitor credentials stayed in process memory; no token values were printed or saved.
- Inspected the live menu in Safari: the `#brunch` deep link opened the correct section, rendered items/prices, and scrolled into view. The accessibility tree also exposed content of visually collapsed menu sections.

Not established: private Wix dashboard SEO/indexability settings, release author/time for the active Wix build, authoritative email delivery, form submission/notification delivery, booking completion, Search Console indexing/canonical selection, Business Profile ownership/data, analytics account data, real-user Core Web Vitals, complete device/screen-reader coverage or every historical backlink. No test bookings, enquiries, applications or file uploads were submitted. Browser coverage was limited to the desktop menu; a shared-browser interruption prevented extending that session. Responsive findings below are source evidence and test requirements, not invented mobile screenshots or Lighthouse scores.

## 3. Architecture and directory structure

```text
Reach-Riverside-site/
├── AGENT.md, AGENTS.md, CLAUDE.md       Project/agent instructions
├── wix.config.json                    Wix site/app identity and ./site upload directory
├── .github/workflows/
│   ├── pages.yml                      Active GitHub Pages deployment
│   └── deploy                         Extensionless example; not an active workflow
├── .wix/
│   ├── topology.json                  Wix production host and release topology
│   └── debug.log                      Tracked operational log; A01
├── .env.local                         Ignored local Wix configuration; values not reproduced
├── .gitignore                         Ignores .env.local and .DS_Store
├── .gemini/settings.json              Points agents to AGENTS.md
├── .claude/                           Empty local directory
├── .agents/skills/
│   ├── wix-docs/                      Documentation lookup skill and references
│   ├── wix-manage/                    Business/site administration recipes
│   └── wix-headless-kit/              Installer, guides and versioned templates
├── skills-lock.json                   Skill source/version lock
├── plan.json, seed-result.json        Initial private-dining form plan/result
├── menu-plan.json, menu-flat-plan.json Historical and current-shape menu seed inputs
├── seasonal-plan.json                 Seasonal menu seed input
├── seasonal-split-plan.json           Per-season collection split input
├── careers-plan.json                  Earlier application-form seed input
├── careers-jobs-plan.json             Earlier three-job seed input
├── copy-sheet/
│   ├── lib.mjs, export.mjs, import.mjs Copy workbook tooling
│   ├── package.json, package-lock.json ExcelJS 4.4.0 tooling dependency
│   ├── The-Reach-website-copy.xlsx
│   ├── The-Reach-website-copy-SEO-v1.xlsx
│   ├── The-Reach-website-copy-SEO-v2.xlsx
│   └── node_modules/                  Installed authoring dependencies; not deployment output
├── Arrow.png, Star.png, logo.png       Source artwork
├── Christmas Sketch, Christmas Tree  Source artwork with extensionless filenames
├── NEW Christmas Message].png
├── REPLACE Christmas message.png
└── site/                              Entire static deployment output
    ├── index.html, menus.html, about.html, contact.html
    ├── private-dining.html, whats-on.html, christmas.html
    ├── careers.html, faq.html, 404.html
    ├── robots.txt, sitemap.xml
    ├── assets/
    │   ├── css/style.css              One shared 45,052-byte stylesheet
    │   ├── js/                        Seven custom scripts, described below
    │   ├── fonts/                     Seven WOFF2 files
    │   ├── img/                       53 raster images, listed in Appendix B
    │   ├── video/riverside.mp4         8-second H.264 source video
    │   └── .DS_Store                  Already tracked despite ignore rule
    └── js/wix/                        26 JS modules with 26 TS source twins
```

There is no root `package.json`, root lockfile, application bundler, server application, `src/`, framework router, test suite, or production compilation step. Copy-sheet dependencies are authoring utilities, not browser dependencies. Root artwork, XLSX workbooks, plans, skills and `.env.local` are outside the configured upload directory.

Baseline totals: **633 tracked files**, **134 files in `site/`**, approximately **12.05 MB decimal** of deployed-directory contents. The installed `.agents/skills` tree contains 929 files, including ignored/local template material; `copy-sheet/` contains 5,891 files including dependencies. These file counts do not represent browser downloads.

Template provenance is recorded in `.agents/skills/wix-headless-kit/templates/.source`: Wix skills commit `92b6b45e9f0ae31e8f83ea6ff0e7783e26172608`, fetched 2 October 2026. Generic templates for storefront, bookings, rentals, blog, CMS, forms, events, members, portfolio, pricing plans, restaurants, FAQ, donations and shared capabilities do **not** mean those services are all active here.

### Content ownership

| Content/function | Authoritative implementation | Publishing behaviour |
|---|---|---|
| Layout, navigation, SEO tags, general copy, hours/address, Christmas packages | `site/*.html`, `site/assets/css/style.css` | File change plus explicit Wix release; GitHub push separately publishes Pages |
| Everyday dishes, drinks, prices and dietary markers | Wix CMS `menu`, consumed by `site/assets/js/menu-cms.js:13` | Read live on page load; previous successful data cached locally |
| Christmas dishes and seasonal live switch | Wix CMS `christmasMenu`, `site/christmas.html:47` | Live read; at least one row's `live` flag enables its menu |
| Upcoming dated events | Wix Events, `site/assets/js/upcoming.js:3` | Live read; currently no upcoming/started events returned |
| Job listings | Wix CMS `jobs`, `site/assets/js/careers.js:64` | Live read; currently five roles |
| Enquiry/application fields and outcomes | Three Wix Forms; `site/assets/js/enquiry.js` and `site/js/wix/form-store.js` | Schemas and submission flow live in Wix |
| Table reservations | External Resos booking URL | Separate provider/account |
| Gallery | Local images plus Behold Instagram feed | Browser fetch; falls back to local images |

The JSON seed inputs are historical provisioning evidence, **not a safe snapshot to reseed from**. For example, `careers-jobs-plan.json` has three roles and fewer fields than the five live listings; `careers-plan.json` also predates the expanded form. Business content must be read from the live Wix site before future edits.

## 4. Exact deployment and domain findings

### Wix customer-facing production

`wix.config.json:1` declares `projectType: Site`, app `01764ee6-7792-42b4-b3f3-c0e9569e9596`, site `5406b592-edea-4243-8ac5-487a3fc4a1fe`, and `site.outputDirectory: ./site`. The browser public OAuth client in `site/js/wix/config.js:4` matches that app ID; it is a public identifier, not a secret.

`.wix/topology.json:2` records production topology `03f4b14b-0fb1-4b84-9646-ad0b059e5bf7` and:

`https://ysgqsj-instant-jmqpxxquacnn-blessingsholdings-1411.wix-site-host.com`

The installed static-stack guide documents `npx @wix/cli@latest release` from the root as the publication command, uploading `site/` with **no application build**. That is the documented release route for this checkout; no command was executed during the audit. No repository workflow releases to Wix. The exact last operator, invocation and release timestamp require Wix release-history access; a debug-log failure is not proof that the current deployment failed.

The custom domain's content matches the local pages and Wix topology host; responses contain Wix request headers. DNS independently confirms Wix routing. This establishes **Wix as production hosting**, not GitHub Pages behind the custom domain.

| DNS name | Observed public DNS on audit date |
|---|---|
| `www.thereachriverside.com` | CNAME `cdn3.wixdns.net`, then `cfd.wixdns.net`; addresses `162.159.143.12`, `172.66.3.8` |
| `thereachriverside.com` | A records `185.230.63.107`, `185.230.63.186`, `185.230.63.171`; nameservers `ns4.wixdns.net`, `ns5.wixdns.net` |
| `www.thereachbrasserie.com` | Same Wix CNAME chain |
| `thereachbrasserie.com` | Same Wix apex A records and nameservers |

No `CNAME` file exists anywhere in the repository. That is not itself a defect: Wix's live domain mapping is external configuration. No DNS migration is proposed.

### GitHub Pages secondary publication

Origin is `https://github.com/zaichrista/Reach-Riverside-site.git`; default branch is `main`. GitHub's repository connector reports **public** visibility. `.github/workflows/pages.yml:1` is the sole active workflow, confirmed by the public Actions API:

1. Every push to `main`, or a manual `workflow_dispatch`, starts it. There is no path filter, so even a documentation-only push triggers publication.
2. Checkout v4 → configure-pages v5 → upload-pages-artifact v3 with `path: site` → deploy-pages v4.
3. Permissions are `contents: read`, `pages: write`, `id-token: write`; environment `github-pages`; concurrency cancels an in-progress Pages run.
4. No build, validation or Wix release occurs in this workflow.

[Successful run 38631535731](https://github.com/zaichrista/Reach-Riverside-site/actions/runs/38631535731) started **14 October 2026 at 21:22:39 BST**, publishing baseline commit `0358c66`. Deployment ID: `7076324803`. The live secondary homepage at `https://zaichrista.github.io/Reach-Riverside-site/` returns 200 and matches `site/index.html` byte for byte.

`.github/workflows/deploy` has no `.yml`/`.yaml` extension, contains only an example echo job, and does not appear in the active workflow API response. It is obsolete configuration-looking material, not another working release pipeline.

The result is **two independent release paths**. A green GitHub Pages run does not prove that the restaurant's Wix domain has been updated. GitHub Pages settings were not available through an anonymous `/pages` API request; that 404 does not contradict the successful run and live public Pages site.

### Live route/response matrix

| Request | Observation | Meaning |
|---|---|---|
| Production `/` and all nine content `.html` routes | 200; body equals corresponding local file | Main page source is deployed |
| Production `/index.html` | 200, same body as `/`; canonical points to `/` | Duplicate homepage alias; canonical already mitigates it |
| `http://www.thereachriverside.com/` | One redirect to HTTPS www, then 200 | HTTPS consolidation works |
| `https://thereachriverside.com/` | One redirect to HTTPS www, then 200 | Apex consolidation works |
| `https://www.thereachbrasserie.com/` | 301 to Riverside www, then 200 | Old-domain homepage redirect works |
| Old-domain `/menus.html` | Redirect preserves path, ends at 200 | Existing `.html` URLs survive domain redirect |
| Old-domain `/about` (www and apex tested) | Redirect preserves `/about`, final 404 | Legacy clean URL is not mapped to `/about.html` |
| Production `/about`, `/contact`, `/menus` | 404 | Do not replace `.html` links with clean URLs without a verified routing plan |
| Production `/robots.txt` | 200, 499 bytes, Wix-generated policy | Local 79-byte file is not the live policy |
| Production `/sitemap.xml` | 404, HTML error body | Advertised sitemap unavailable |
| Production `/404.html` | 200, 1,870-byte Wix error document, `noindex, follow` | Does not serve local branded 404 file |
| Invented missing URL and nested missing URL | Real 404 with platform error document | No observed blanket 200/SPA soft-404 fallback |
| Wix topology host `/` | 200, same homepage | Public alternate host remains accessible |
| GitHub Pages homepage | 200, same homepage | Public alternate host remains accessible |
| GitHub Pages project `/robots.txt`, `/sitemap.xml`, `/404.html` | Repository versions served | Host behaviour differs from Wix; project-path robots is not origin-root robots |
| Both production OG images | 200, matching local files, JPEG | Share-image targets work |

A search result still exposed `https://www.thereachbrasserie.com/about`, providing evidence of at least one legacy URL worth preserving. Search excerpts showed old email content; fresh production responses have the new Riverside email. Cached search text is not evidence that the current HTML still uses Brasserie.

### Platform SEO path caveat

Current [Wix managed-hosting sitemap documentation](https://dev.wix.com/docs/go-headless/wix-managed-headless/full-integration-astro/feature-guides/seo/about-sitemaps-in-the-astro-integration) describes reserved sitemap paths and says disabled site indexability can cause sitemap 404s. Its examples concern Astro; this repository is static. The [non-Astro SEO guide](https://dev.wix.com/docs/go-headless/self-managed-headless/seo/about-seo-for-self-managed-headless-projects) assigns SEO output to the frontend. These do not establish the precise cause on this account. **The live mismatch is confirmed; the dashboard indexability/route cause is unresolved.** Phase 1 must verify the supported static-site solution. Renaming a local file or deploying the same XML again is not an established fix.

## 5. Pages, metadata and search intent

All pages use HTML5, `lang="en-GB"`, UTF-8 and a viewport meta tag. All nine content pages have one title, one description, one canonical and one H1. No duplicate content-page titles/descriptions were found. The deliberate error document has `noindex` and no description/canonical/OG tags; missing promotional metadata on a 404 is not a priority defect.

### Exact current titles and descriptions

Title is at line 6 and description at line 7 in each content document. Pipe characters below belong to the actual titles.

**`site/404.html:6`**

- Title (36 characters): Page not found | The Reach Riverside
- Description: absent; intentional noindex error page

**`site/about.html:6`**

- Title (53 characters): About Us | Family-Run Restaurant, The Reach Riverside
- Description (140 characters): A family-run Mediterranean restaurant by the river in Fulham Reach. Small plates made to share, British-sourced food and in-house cocktails.

**`site/careers.html:6`**

- Title (34 characters): Careers | Join The Reach Riverside
- Description (186 characters): Work at The Reach Riverside, a family-run restaurant, bar and lounge by the river in Fulham Reach. Apply for waiter, waitress, barista, bartender, social media and content creator roles.

**`site/christmas.html:6`**

- Title (59 characters): Christmas Party Venue in Fulham Reach | The Reach Riverside
- Description (154 characters): Christmas lunch and dinner packages from £45, a festive sharing feast and our Christmas menu by the river in Fulham Reach. 9 November to 28 December 2026.

**`site/contact.html:6`**

- Title (59 characters): Contact & Opening Hours | The Reach Riverside, Fulham Reach
- Description (99 characters): The Reach Riverside, Parr's Way, Fulham Reach, W6 9AN. Open daily 11am to 12am. Call 020 8167 7999.

**`site/faq.html:6`**

- Title (53 characters): FAQs | The Reach Riverside Restaurant in Fulham Reach
- Description (137 characters): Opening hours, brunch and a cocktail for £16, £25 express lunch, happy hour, gluten free bread and dogs welcome. Your questions answered.

**`site/index.html:6`**

- Title (59 characters): Mediterranean Restaurant Fulham Reach | The Reach Riverside
- Description (110 characters): Family-run Mediterranean restaurant by the river, Fulham Reach. Small plates, brunch, cocktails, Sunday roast.

**`site/menus.html:6`**

- Title (60 characters): Menus: Small Plates, Brunch, Cocktails | The Reach Riverside
- Description (155 characters): Mediterranean small plates, riverside classics, brunch, Sunday roast, cocktails and a curated international wine list at The Reach Riverside, Fulham Reach.

**`site/private-dining.html:6`**

- Title (53 characters): Private Dining & Group Bookings | The Reach Riverside
- Description (150 characters): Business dinners, company meals, birthdays and holiday celebrations by the river in Fulham Reach. Enquire about group bookings at The Reach Riverside.

**`site/whats-on.html:6`**

- Title (55 characters): What's On | Sunday Roast & Events | The Reach Riverside
- Description (150 characters): Sunday roast, Christmas parties, pre-show dinners near the Eventim Apollo and Riverside Studios, and group celebrations by the river. Book your table.

Character lengths are descriptive, not hard Google ranking rules. Careers has a comparatively long 186-character description and may be truncated. There is no reason to mechanically rewrite every title solely to hit a character count.

### Page purposes and content

| File/reference | Current content and role | Observations/issues |
|---|---|---|
| `site/index.html:37` | Seasonal illustrated hero; family-run Mediterranean positioning; hours/NAP; brunch, lunch, evening, roast, groups and Instagram gallery | H1 exists but is visually hidden. Strong core information; substantial motion/scroll scripting. A10/A16/A18 |
| `site/menus.html:37` | Menu shell, booking CTA, dietary/service-charge note; CMS-driven accordions | Visually hidden H1, empty initial `#menu-root`, no footer and no menu-specific noscript fallback. A06/A11/A14 |
| `site/about.html:38` | Family story, food positioning, welcome for families/dogs, location facts and interior image | Useful static copy; no distinct landmark/directions guide. Confirm assertions before expansion. A10 |
| `site/contact.html:38` | Address, hours, telephone, email, booking and Google Maps iframe | Map has title and lazy loading; directions use an address search rather than verified business Place ID. A09/A10 |
| `site/private-dining.html:38` | Group/event positioning, long-table image, mailto CTA and enquiry form | FAQ says there is no separate private room; main landing page does not make this distinction explicit. A10 |
| `site/whats-on.html:38` | Live upcoming band plus Sunday roast, Christmas and pre-theatre cards | Current Wix upcoming read returned zero events; static offers remain. Cards use H3 below H1. A07/A11 |
| `site/christmas.html:38` | 9 November–28 December 2026; live Christmas dishes; £45/£55/£65/£79 packages, £49 feast, extras/terms, separate enquiry form | Season is upcoming at audit date, not obsolete. CMS toggle hides dishes only; dates/packages/hero remain independent. A10/A24 |
| `site/careers.html:37` | Live roles, native details dialog, application with CV/other documents | Five live roles match dropdown; static seed plans lag. No dedicated job URLs or JobPosting schema. A07/A13/A25 |
| `site/faq.html:627` | 68 answers in 12 topic groups, page TOC, native details, open-all button | Live but orphaned; substantial repeated keyword-question phrasing and volatile facts. A05/A10/A11 |
| `site/404.html:7` | Branded noindex error page with home/menu recovery | Wix substitutes platform page; root-relative assets/navigation do not support GitHub project base. A04 |

### Canonicals and social metadata

In all nine content pages, `:12` points to `https://www.thereachriverside.com` plus the matching `.html` path, except homepage canonical `/`. Open Graph `og:url` at `:11` agrees. Current canonical targets return 200. No alternate Brasserie canonical was found in current production text.

Each content page also has `og:title`, `og:description`, `og:type=website`, `og:site_name=The Reach Riverside`, `og:locale=en_GB`, image URL, image width/height 1200×630, and `twitter:card=summary_large_image`. Christmas uses `assets/img/og-christmas.jpg`; all other content pages share `assets/img/og-share.jpg`. Both actual files are 1200×630. There is no `og:image:alt`; separate Twitter title/description are absent, but this is a low-priority enhancement rather than evidence of broken sharing. A23.

Internal home links use `index.html` while canonical is `/`. Public Wix and GitHub alternate copies use the production canonical, which is useful mitigation; no automatic duplicate-content penalty is asserted. Google recommends consistent canonical/internal-link signals, and treats canonicals as signals rather than absolute commands. [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## 6. Navigation, links and external dependencies

Main overlay on most pages: Home, Menus, About, Private Dining & Events, What's On, Christmas, Contact, booking CTA. FAQ alone includes a FAQs link to itself. Footers generally add Careers; Menus has no footer, so Careers/contact details beyond the overlay are less discoverable there. No breadcrumbs or active-page marker are implemented. These are small-site usability choices, not mandatory SEO features.

The parser found **no missing local href/src/poster targets** and no duplicate static IDs. Four menu fragment links are dynamic: `#brunch`, `#small-plates`, `#signature-cocktails`, `#sunday-roast`. Live CMS section names currently generate all four slugs; Safari confirmed brunch. These are not broken links today. Renaming CMS sections can break them because IDs derive from labels, and equal section names across menus can collide. A06/A14.

| External destination | Where used | Audit result / ownership |
|---|---|---|
| `https://restaurant-1779620176.resos.com/booking` | All page booking CTAs; `enquiry.js:121`, `upcoming.js:7` | 200 shell; title says “Book a table at The Reach Brasserie, London”. Completion/availability not tested. A09 |
| `https://www.instagram.com/thereachriverside/` | Overlay/footer/gallery | 200 profile response with Riverside branding; account edits require owner |
| `https://feeds.behold.so/HKJoF9LjWSR1jA9mZCdZ` | `main.js:128` | 200 JSON; contains six textual Brasserie occurrences in feed data. Historical captions/tags are not automatically obsolete website copy. Review context before changing. A09/A18 |
| Google Maps search for Goldhurst House, Parr's Way, W6 9AN | Home/About/Contact/FAQ/What's On | Address-based URL present; exact business listing/entrance not independently verified. A09/A10 |
| Google Maps `q=...&output=embed` | `site/contact.html:49` | Lazy iframe; no API key exposed |
| `mailto:info@thereachriverside.com` | Shared contact details, enquiries/applications | Consistent current source; delivery/mailbox ownership not tested |
| `tel:02081677999` | Shared contact details and API-failure fallback | Local-format tel; displayed number consistent. International normalization is optional after verification |
| `https://www.wixapis.com` | Wix client/modules | Public read functions succeeded; submissions not executed |

No external PDF menu links, Facebook, TikTok, TripAdvisor, delivery ordering links or additional booking providers were found in current page source. Menu is an on-site HTML shell backed by CMS, not a downloadable PDF. Social image links use absolute production URLs. Existing `target="_blank"` links generally include `rel="noopener"`.

## 7. Structured data, robots and sitemap

The only JSON-LD block is `site/faq.html:16`: a syntactically valid **FAQPage** with URL, language and 68 Questions/accepted Answers. There are also 68 native `<details>` answers. Their count agrees; all claims still need business review and a detailed parity check after edits. No Restaurant/LocalBusiness, Organization, WebSite, BreadcrumbList, Event, JobPosting or Menu structured data is present in application HTML, and no runtime script adds it.

**A08 HIGH:** Add a truthful Restaurant entity after the factual baseline is approved. Current address/phone/hours exist visibly; coordinates, price range, reservation facts, identity links and special hours must be verified rather than invented. Structured data should describe visible information and does not guarantee a rich result. [Google LocalBusiness guidance](https://developers.google.com/search/docs/appearance/structured-data/local-business).

**A11 MEDIUM:** Do not justify an expanded FAQ/schema programme by promised Google FAQ rich results. Google's current changelog says those results stopped appearing on **7 May 2026**, and the feature documentation was removed in June. The useful answer content can still serve visitors; retaining valid FAQPage markup is not itself a demonstrated problem. [Google Search documentation updates](https://developers.google.com/search/updates).

**A07 MEDIUM:** There is currently no upcoming event to mark up from the live feed. Do not fabricate Event schema for evergreen Sunday-roast offers or the entire Christmas dining season. Dated, confirmed events need appropriate detail content and matching booking information before any event markup. Likewise, JobPosting markup needs verified job details and an appropriate individual job page; current cards/dialogs are not enough evidence to add it indiscriminately.

`site/robots.txt:1` locally allows all agents and advertises the production sitemap. Live Wix robots allows general crawling, disallows lightbox URLs, has AdsBot-specific exclusions, blocks PetalBot, and assigns crawl delays to dotbot/AhrefsBot. It advertises the unavailable production sitemap. **There is no observed site-wide robots Disallow for Google**, and normal content responses did not expose an X-Robots-Tag noindex in sampled headers.

`site/sitemap.xml:1` is a valid XML urlset with eight production URLs: homepage, menus, about, private dining, What's On, Christmas, contact and careers. FAQ is missing; 404 is correctly excluded. No `lastmod` is present; it is optional and should only be added from meaningful content change dates. A02/A05.

## 8. JavaScript and live data behaviour

| File | Responsibility and observations |
|---|---|
| `site/assets/js/main.js` | Day/night preference and early theme coordination, London clock, sticky header, overlay focus/inert management, scroll reveals, custom wheel easing, viewport-hold wrappers, timeline, roast zoom, Behold/local gallery, reduced-motion checks, email clipboard toast, mobile tree placement. Broad shared responsibility; many event handlers. |
| `site/assets/js/menus.js` | Builds sections/buttons/panels, prices and dietary labels; one section open at a time; hashchange support; smooth scroll offset 84px. No semantic H2 for menu sections or accessible region names; collapsed content remains in accessibility tree. |
| `site/assets/js/menu-cms.js` | Reads `menu` or `data-collection`; pages 100 rows at a time up to 2,000; hides rows; groups sections; seasonal live switch; localStorage cache v5. No cache age or stale indicator; all-hidden/empty has telephone fallback. |
| `site/assets/js/enquiry.js` | Shared schema-driven form renderer, validation/store subscription, role preselection, file input controls, success outcome/redirect. Mostly nested labels and error alerts. Radio group lacks an accessible group name, required semantics are not passed to controls. |
| `site/assets/js/careers.js` | Reads up to 100 jobs, filters hidden rows, sorts, renders cards and a native modal. Allow-list-based rich-text DOM construction; role preselection. A read failure silently hides the roles section. |
| `site/assets/js/upcoming.js` | Reads six upcoming/started events, displays three/four, routes bookings to Resos. Empty data and errors both show the same “new dates” default. |
| `site/assets/js/christmas-menu.js` | Despite its name, now only positions the sticky enquiry window; no menu data. Important copy-tool mismatch. |

Active Wix layer: `client`, `config`, `media`, `items`, `items-core`, `events`, `events-core`, `forms`, `forms-core`, `form-store`, `submissions`, `submissions-core`. The client mints/refreshes anonymous visitor credentials, stores them in localStorage in the browser, and uses memory outside it. Shared stores handle validation, field rules, file uploads and success statuses. Public form IDs are configuration, not credentials. Do not rewrite these APIs from memory.

Fourteen other JS modules are not imported by current pages: `events-types`, `registration-core`, `collections-core`, `orders-core`, `orders`, `item-store`, `order-store`, `registration`, `collection-store`, `events-store`, `forms-types`, `cms-types`, `registration-store`, `collections`. Their presence adds upload/maintenance inventory, not automatic browser download or evidence that ticket checkout is in use. All 26 TS twins also ship as files but are not loaded by pages.

### Public Wix read snapshot

| Source | Read result on audit date |
|---|---|
| `menu` | 135 rows, zero hidden; seven named menus; 19 section names; pagination exercised |
| `christmasMenu` | 19 rows, zero hidden; four sections; one live flag enables Christmas Menu |
| `jobs` | Five visible roles: Waiter / Waitress, Barista, Bartender, Social Media Manager, Content Creator; all have rich details |
| Events | Zero UPCOMING/STARTED results from the same function used by the site |
| Private-dining form `f7951ef6-cde3-47a8-9789-737f9084dc3a` | Enabled, seven fields, one step, no conditional rules |
| Christmas form `71ec15d4-90ba-42c2-b3d1-c895e5370516` | Enabled, six fields, one step, no conditional rules |
| Careers form `6ade26bc-b494-40f5-bafb-458b17891a89` | Enabled, seven fields, one step, no conditional rules; role choices match all five jobs; required CV and optional other files |

The application therefore renders successfully today, but availability of public reads does not prove upload, submission, captcha, automation or email delivery. The UI supports only a subset of possible future schema control types, and doesn't implement multi-step navigation. Current single-step forms avoid that specific limitation. Dashboard edits need a regression check. A07/A13/A25.

**A06:** Initial menu HTML contains only its hidden H1, empty container and footer note. Google can render JavaScript, so this is not proof of unindexability; it creates an avoidable rendering/network dependency and a poor no-JS experience. Public reads can be used to generate verified initial content without introducing a framework, with an explicit freshness contract. [Google JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

**A10:** The live menu visibly marks Avocado on Toast `V · VG` while its description includes poached eggs, and the grill's lamb-shank Moorish Couscous carries a vegetarian marker while mentioning a vegetarian option. These may denote available variants, but the current presentation is ambiguous. Only the restaurant can approve dietary wording and variant meaning; no dish/tag correction was inferred during this audit.

## 9. Assets and performance

The deployed image inventory is **27 WebP, 19 JPEG and seven PNG files**. There are no AVIF assets or image `srcset`/`sizes` attributes in page HTML. Site images generally use WebP; JPEGs include two working share images and older source versions. Seven self-hosted WOFF2 fonts total 142,256 bytes. CSS uses `font-display: swap`, and pages preload the normal Tinos and Lato fonts. No remote font service is required.

All **70 static `<img>` elements** have alt, width and height attributes. Most below-fold photo elements use lazy loading; homepage `interior-library.webp` has `fetchpriority="high"`. Some declared dimensions reflect original, larger images (e.g. Christmas tree 1024×1535 versus file 720×1079, star 800×783 versus 400×392, poster 1600×2844 versus 800×1422). Their approximate aspect ratios agree; this is not evidence of major CLS, but accurate attributes should accompany future responsive variants.

A source-reference scan found **26 unreferenced image files totalling 7,369,200 bytes**, including most JPEG originals, PNG logo originals, unused arrow artwork and full-size seasonal images. Keep archival originals before pruning, and check external consumers. Unreferenced files inflate releases/repository size but are **not automatically downloaded by visitors**. The unreferenced `riverside.mp4` is 1,272,901 bytes, H.264, 960×1706, 24fps, eight seconds, no audio stream. There is currently **no `<video>` element** in page HTML; the video/autoplay code in `main.js` is dormant. Do not blame it for current page transfer size. A21.

**A18 MEDIUM — gallery:** `main.js:143` rebuilds image nodes without `loading="lazy"` or intrinsic width/height; `:155` makes three additional clones per original in each reel and removes lazy loading. The feed is requested on load even when the gallery is far below the viewport. Repeated URLs may be cached, so DOM clones are not equivalent to four network downloads, but image decode/layout/DOM work and eager unique feed requests remain material risks. Offscreen/page-hidden animation suspension is already partially implemented. Runtime dimensions and bounded feed count should be measured.

**A19 MEDIUM — large images without responsive choices:** a 1600px interior image and high-detail sketch backgrounds are served regardless of rendered size. Shared CSS is 45 KB uncompressed and defines all page styles; this is relatively modest, not a demonstrated bottleneck. Photo/background transfer, gallery behaviour, initial fonts, reveal work and sticky/blur paint should be profiled before minifying small scripts.

**A16/A17:** Fixed viewport heights, multiple scroll listeners, custom non-passive wheel handling and long sticky holds can affect mobile rendering, input responsiveness and browsing effort. No actual LCP/INP/CLS scores were measured. Record lab and field baselines before claiming performance gains. Served HTML includes revalidation caching (`max-age=0,must-revalidate`) and ETags; this alone is not proof of slow delivery.

## 10. Accessibility and responsive fundamentals

Existing strengths: skip links, one H1, meaningful landmarks, `en-GB`, image alt attributes, button labels, `aria-expanded`/`aria-controls`, semantic address/hour lists, labelled map iframe, native FAQ details and job dialog, form error alerts, 16px input text, focus-visible rules, reduced-motion overrides and overlay focus management. Decorative images frequently have intentional empty alt text. Logo alt text is verbose/repetitive but not missing.

Findings are tracked in section 12:

- **A14 MEDIUM:** Menu headings are buttons directly inside sections, without heading wrappers. Panels lack accessible names and are collapsed only through grid dimensions/overflow. Safari's tree exposes their contents while visually collapsed. `tags()` also turns `V GF` into `VGF` in its accessible label via `replace(/V G/,'VG')`. Synchronize visual/accessibility state and use readable dietary labels.
- **A13 MEDIUM:** `enquiry.js:37` creates an unnamed `radiogroup`; “Hours” is adjacent text, not a legend/labelledby. Required fields get text indicators but no programmatic `required`/`aria-required`; error association for a group belongs on its individual inputs as appropriate. Do not replace the existing store's validation/error-focus behaviour unnecessarily.
- **A15 MEDIUM:** Desktop gallery auto-drifts indefinitely. It pauses on hover/touch briefly, but has no persistent keyboard-operable pause control or focus-based pause. Star/tree loop animations also run until reduced motion is requested. OS reduced-motion support is valuable but is not the only pause mechanism to consider. [W3C Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).
- **A16 HIGH:** At `style.css:362`, widths ≤1100px and heights ≤560px explicitly hide `.part-copy p,.group p`. This hides substantive copy and can include the `.enq-note` email fallback in the group section. Layout uses fixed `100svh` sections plus minimum media heights. The overlay is fixed inset with no explicit scrolling container, and its large links can overflow a short viewport. Validate landscape and zoom before redesigning anything.
- **A17 MEDIUM:** Smooth scrolling in `menus.js` and careers apply flow does not consult reduced-motion settings, while `main.js` does. Sticky holds remain enabled under reduced motion. Fixed header offsets can cover anchors or focused content.
- **A20 MEDIUM:** Gold focus outlines on cream and the timeline's low-opacity text warrant measured contrast checks in both themes. Text over photos/transparent panels needs sample-by-sample testing. Do not report all colours as passing based only on token names. Home logo is opacity-zero but can remain keyboard focusable before scroll. Overlay/skip-link focus needs full manual verification.
- **A11 MEDIUM:** Home/Menu H1s are screen-reader-visible but visually clipped using `.vh` (`style.css:26`). This is not automatically deceptive hidden text or a penalty; a visible concise orientation heading would help sighted users. What's On cards and global footer headings skip levels; FAQ has repetitive near-equivalent questions rather than distinct needs.

Breakpoints include 1100, 860, 700, 640 and 560px, plus height-dependent rules. Grid/flex, clamp, max-width images, `svh/lvh`, object-fit and aspect-ratio support responsiveness. The main risks come from the later override rules that force content to fit a viewport, not from a complete absence of responsive design. Test 320/375/390/768/1024/1440px widths, short landscape, 200–400% zoom, both themes, keyboard and reduced motion. [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## 11. Branding, local search, tracking and maintainability

### Riverside versus Brasserie and factual integrity

Current `site/` text sources consistently say **The Reach Riverside**, use `info@thereachriverside.com`, and use Riverside canonical/OG URLs. No Brasserie string was found in current production HTML/CSS/JS. Historical Git content and authoring workbooks are not current rendered content. The live Resos title remains Brasserie, the old domain remains indexed in sampled search results, and feed data includes historical references. A09.

Address is consistently Goldhurst House, Parr's Way, London W6 9AN; number 020 8167 7999; visible regular hours generally daily 11am–midnight. FAQ additionally asserts 10pm kitchen close, happy hour 4–7pm, £16 brunch/cocktail, £25 two-course lunch Tuesday–Friday 12–3pm, two-minute Riverside Studios/five-minute Apollo walks, bread substitutions, dogs inside/out, private-room limitation and prices. These are repository claims, not independently verified operating facts. They should not be amplified into new SEO pages/schema until owner-approved. Christmas 2026 dates/packages are similarly live claims requiring seasonal ownership. A10/A24.

No verified Google Business Profile/Place ID, Business Profile export, Search Console data or citation inventory is stored in this repository. Ranking, listing correctness, review count, service areas and ownership cannot be inferred from a working address-search link. A09/A26. Google's local guidance emphasizes accurate business information, relevance, distance and prominence; website changes cannot control geographic distance or guarantee map rankings. [Google Business Profile guidance](https://support.google.com/business/answer/7091).

No dedicated brunch, Sunday roast, dog-friendly, pre-theatre, catering or Boat Race pages exist. Existing content covers several of these intents already. This is **not a requirement to create them all**. Only distinct, verified services with useful original information justify additional pages. Catering/Boat Race offerings were not established by this audit. Preserve the existing `.html` URL contract and avoid duplicate Hammersmith/Fulham location pages.

### Measurement and privacy information

No GA4, GTM, Meta Pixel, Clarity, Plausible or custom conversion-event instrumentation was found in the current application source. Matching live HTML did not add a tag manager. This does not rule out platform-side Wix reporting, Resos reporting or account-level analytics. No booking-click/form-success/telephone/directions event taxonomy or measurement baseline is documented. A12/A26.

Browser storage is used for theme preference, cached menus and Wix visitor identity. Google Maps, Instagram/Behold and Wix public API requests are external dependencies; live hosting also sends platform cookies. No privacy-policy page/link or consent-management UI is present in the site, and the form schemas read during this audit did not provide a privacy notice field. Collecting CVs and contact details makes a clear owner-approved data-use notice important. This is an implementation/information gap, **not a legal-compliance determination**, and absence of analytics alone does not imply a cookie banner is required. A12/A22.

### Obsolete/tooling material

`copy-sheet/lib.mjs` excludes FAQ and Careers from `PAGES`, references missing `assets/js/menu-data.js`, and expects `window.MENU` in `christmas-menu.js`, which now only positions a sticky window. `export.mjs` therefore cannot complete its expected legacy menu export unchanged. `import.mjs` can write HTML files before reaching a later failing menu operation; it lacks an all-files preflight/transaction. Old workbook content must not be imported casually. No export/import was executed. A25.

CSS is a single cascade with multiple later overrides; FAQ has inline page CSS. FAQ also incorrectly uses `font-family:var(--head)` for some headings, although `--head` is a colour token (`faq.html` inline styles). Hand-copied shared HTML has drifted: FAQ-only FAQ navigation, footer differences and missing Menus footer. A05/A11/A27.

`.gitignore` correctly excludes `.env.local`, whose secret values were not reproduced. It does not exclude `.wix/debug.log`, and an already-tracked `site/assets/.DS_Store` remains tracked despite the ignore pattern. The public browser client ID must not be confused with the unredacted authorization value in the tracked log. A01/A21.

## 12. Classified issue register

Severity: **CRITICAL** = immediate exposure/urgent containment; **HIGH** = material discovery, content reliability or conversion/access issue; **MEDIUM** = meaningful improvement or unmeasured risk requiring verification; **LOW** = bounded housekeeping/polish. “Risk” or “unverified” does not mean a failure was observed.

| ID | Severity | Issue and evidence | Status |
|---|---|---|---|
| A01 | CRITICAL | Unredacted authorization value in `.wix/debug.log:217`; file matches tracked HEAD, repository public; log/cookies should not be versioned | Exposure confirmed; validity/scope unknown, not tested |
| A02 | HIGH | Production sitemap 404 and live robots differs from `site/robots.txt`; platform SEO settings/routing must be resolved | HTTP confirmed; exact cause unverified |
| A03 | HIGH | Indexed legacy old-domain `/about` ends at 404; production clean `/contact` and `/menus` also 404 | HTTP confirmed; full historical URL inventory missing |
| A04 | MEDIUM | Local branded 404 not served by Wix; root-relative local 404 URLs fail GitHub project-base assumptions | Wix mismatch confirmed; Pages path risk source-derived |
| A05 | HIGH | FAQ has no external-to-it internal inbound links and no sitemap entry; shared navigation drift | Parser/source confirmed |
| A06 | HIGH | Menu initial HTML empty; no menu noscript fallback; untimed cached price/dietary data; label-based deep-link IDs | Source confirmed; current reads/deep link work |
| A07 | MEDIUM | Job errors hide content; event errors look like an honest empty calendar; event/job discovery only listing/dialog based | Source confirmed; no current API outage |
| A08 | HIGH | No Restaurant/LocalBusiness entity structured data | Source confirmed |
| A09 | HIGH | Resos still says Brasserie; legacy search/feed references; GBP/citation/Place ID consistency not verified | Provider title confirmed; broader listing state unverified |
| A10 | HIGH | Business-fact/offer ownership unclear; private-room promise ambiguity; dietary variant tags ambiguous | Source/live-menu examples confirmed; business correction requires owner |
| A11 | MEDIUM | Hidden visible-orientation H1s, skipped headings, repetitive FAQ content; FAQ rich-result assumptions obsolete | Source and current Google docs |
| A12 | HIGH | No observed site conversion instrumentation, documented measurement baseline or attribution strategy | Source confirmed; private platform analytics unknown |
| A13 | MEDIUM | Form radio-group naming and required semantics incomplete; future schema types/multi-step behaviour need safeguards | Source confirmed; current forms load |
| A14 | MEDIUM | Accordion semantics/state, dietary accessible labels and dynamic slug stability need correction | Source and Safari accessibility tree |
| A15 | MEDIUM | Persistent gallery/seasonal motion lacks a clear user pause mechanism | Source confirmed; reduced-motion support partly exists |
| A16 | HIGH | Short-view responsive rule hides substantive paragraphs; fixed-height sections/overlay can obstruct reflow | Hiding rule confirmed; complete device impact unmeasured |
| A17 | MEDIUM | Mixed reduced-motion behaviour, custom wheel easing, sticky holds and fixed scroll offsets | Source-derived interaction risks |
| A18 | MEDIUM | Gallery rebuild eagerly loads images and multiplies DOM nodes; third-party feed requested before near viewport | Source confirmed; quantitative cost unmeasured |
| A19 | MEDIUM | No responsive image candidates; large imagery/backgrounds and font/paint costs need measured optimization | Asset/source confirmed; CWV not measured |
| A20 | MEDIUM | Contrast/focus/keyboard coverage incomplete; gold focus on cream and hidden focus targets warrant checks | Source-derived concerns; no blanket WCAG result |
| A21 | LOW | 7.37 MB unreferenced images, unused MP4, TS twins/unused modules and tracked `.DS_Store` in output | Inventory confirmed; cleanup must preserve archive/provenance |
| A22 | HIGH | No visible privacy/data-use notice for enquiry/CV collection and external integrations | Source/schema confirmed; owner policy required |
| A23 | LOW | Generic share imagery across most pages, missing social-image alt; some verbose alt/meta copy | Source confirmed; share-image URLs work |
| A24 | MEDIUM | Christmas toggle controls menu rows only, leaving static packages, dates and homepage treatment live | Source confirmed; current season valid |
| A25 | MEDIUM | Copy workbook tooling stale; seed plans lag live data; import can partially apply before failure | Source/live-data confirmed; utilities not executed |
| A26 | HIGH | Two independent public deployment routes, no validation gate, incomplete release/rollback/SEO baseline record | Workflow/API/HTTP confirmed |
| A27 | LOW | CSS/shared markup duplication, invalid FAQ font token and inert workflow-looking file | Source/API confirmed |

No fixes were implemented. For each issue, the companion execution plan names tasks, dependencies, likely files, risk, verification and human involvement.

## Appendix A. Snapshot sizes and source inventory

All figures are local uncompressed bytes, not a measured network waterfall.

| Type | Files | Bytes |
|---|---:|---:|
| HTML | 10 | 136,032 |
| CSS | 1 | 45,052 |
| Custom + Wix JavaScript | 33 | 238,158 |
| Wix TypeScript source twins | 26 | 242,707 |
| WebP | 27 | 3,175,638 |
| JPEG | 19 | 5,923,469 |
| PNG | 7 | 868,046 |
| WOFF2 | 7 | 142,256 |
| MP4 | 1 | 1,272,901 |
| robots.txt / sitemap.xml | 2 | 751 |
| `.DS_Store` | 1 | 6,148 |

## Appendix B. Complete image inventory

“Referenced” means the filename occurs in application HTML/CSS/JS (including social tags), not that it loads on every page. All images live under `site/assets/img/`.

| File | Dimensions | Format | Bytes | Referenced |
|---|---|---|---:|---|
| `arrow.png` | 600×141 | png | 46,975 | No |
| `arrow.webp` | 600×141 | webp | 18,880 | No |
| `bar-guests.jpg` | 1275×1700 | jpeg | 329,598 | No |
| `bar-guests.webp` | 900×1200 | webp | 81,464 | Yes |
| `bar-lamp-cocktail.jpg` | 923×1500 | jpeg | 104,006 | No |
| `bar-lamp-cocktail.webp` | 900×1463 | webp | 35,602 | Yes |
| `christmas-message.png` | 1100×175 | png | 137,888 | No |
| `christmas-message.webp` | 1100×175 | webp | 59,550 | Yes |
| `christmas-sketch.jpg` | 1675×939 | jpeg | 685,789 | No |
| `christmas-sketch.webp` | 1600×897 | webp | 228,260 | Yes |
| `christmas-tree-sm.webp` | 720×1079 | webp | 281,280 | Yes |
| `christmas-tree.webp` | 1024×1535 | webp | 733,418 | No |
| `cocktail-clover.jpg` | 1275×1700 | jpeg | 184,440 | No |
| `cocktail-clover.webp` | 900×1200 | webp | 31,672 | Yes |
| `coffee.jpg` | 1275×1700 | jpeg | 239,835 | No |
| `coffee.webp` | 900×1200 | webp | 50,046 | Yes |
| `dessert-berry.jpg` | 756×1024 | jpeg | 180,108 | No |
| `dessert-berry.webp` | 756×1024 | webp | 107,684 | Yes |
| `dessert-caramel.jpg` | 1275×1700 | jpeg | 436,891 | No |
| `dessert-caramel.webp` | 900×1200 | webp | 144,110 | Yes |
| `dessert-cheesecake.jpg` | 1275×1700 | jpeg | 413,849 | No |
| `dessert-cheesecake.webp` | 900×1200 | webp | 131,030 | Yes |
| `dessert-tiramisu.jpg` | 1275×1700 | jpeg | 352,441 | No |
| `dessert-tiramisu.webp` | 900×1200 | webp | 101,400 | Yes |
| `favicon.png` | 128×128 | png | 11,130 | Yes |
| `interior-barrel.jpg` | 1700×1275 | jpeg | 284,097 | No |
| `interior-barrel.webp` | 1000×750 | webp | 52,612 | Yes |
| `interior-library.jpg` | 1700×1275 | jpeg | 382,708 | No |
| `interior-library.webp` | 1600×1200 | webp | 196,788 | Yes |
| `interior-long-table.jpg` | 1700×1275 | jpeg | 281,683 | No |
| `interior-long-table.webp` | 1600×1200 | webp | 104,846 | Yes |
| `logo-cream.png` | 1200×1195 | png | 165,634 | No |
| `logo-cream.webp` | 560×558 | webp | 39,540 | Yes |
| `logo-light.png` | 1200×1195 | png | 168,703 | No |
| `logo-light.webp` | 400×398 | webp | 34,018 | Yes |
| `logo-red.png` | 1200×1195 | png | 169,050 | No |
| `logo-red.webp` | 400×398 | webp | 33,968 | Yes |
| `logo.png` | 1200×1195 | png | 168,666 | No |
| `logo.webp` | 400×398 | webp | 32,998 | Yes |
| `martini-river.jpg` | 1275×1700 | jpeg | 217,129 | No |
| `martini-river.webp` | 900×1200 | webp | 48,706 | Yes |
| `mojito-lamp.jpg` | 1275×1700 | jpeg | 249,333 | No |
| `mojito-lamp.webp` | 900×1200 | webp | 54,396 | Yes |
| `og-christmas.jpg` | 1200×630 | jpeg | 189,952 | Yes |
| `og-share.jpg` | 1200×630 | jpeg | 140,575 | Yes |
| `pasta.jpg` | 1275×1700 | jpeg | 357,748 | No |
| `pasta.webp` | 900×1200 | webp | 110,588 | Yes |
| `sketch-dining-room.jpg` | 1675×939 | jpeg | 447,699 | No |
| `sketch-dining-room.webp` | 1600×897 | webp | 164,036 | Yes |
| `star-sm.webp` | 400×392 | webp | 39,302 | Yes |
| `star.webp` | 800×783 | webp | 167,044 | No |
| `video-poster.jpg` | 1600×2844 | jpeg | 445,588 | No |
| `video-poster.webp` | 800×1422 | webp | 92,400 | Yes |

## Appendix C. Complete baseline tracked-file manifest

This is the complete `git ls-files` inventory before these two reports. Paths retain directory hierarchy. It includes vendored skill files but excludes ignored dependencies, `.env.local`, Git internals and other ignored local files. Directory roles and ignored local trees are described in section 3. File presence does not imply runtime use.

<details>
<summary>633 tracked paths</summary>

```text
.agents/skills/wix-docs/SKILL.md
.agents/skills/wix-docs/references/API_SPEC_SEARCH.md
.agents/skills/wix-docs/references/CALLING.md
.agents/skills/wix-docs/references/EXTRACTING.md
.agents/skills/wix-headless-kit/SKILL.md
.agents/skills/wix-headless-kit/cold-start/bootstrap.mjs
.agents/skills/wix-headless-kit/cold-start/cold-start.md
.agents/skills/wix-headless-kit/guides/capabilities.md
.agents/skills/wix-headless-kit/guides/existing-site.md
.agents/skills/wix-headless-kit/guides/feedback.md
.agents/skills/wix-headless-kit/guides/migration.md
.agents/skills/wix-headless-kit/guides/reference-mode.md
.agents/skills/wix-headless-kit/install/AGENTS.md
.agents/skills/wix-headless-kit/install/agents-md.mjs
.agents/skills/wix-headless-kit/install/attach.mjs
.agents/skills/wix-headless-kit/install/bootstrap.mjs
.agents/skills/wix-headless-kit/install/check.mjs
.agents/skills/wix-headless-kit/install/context.mjs
.agents/skills/wix-headless-kit/install/deploy.mjs
.agents/skills/wix-headless-kit/install/lock.mjs
.agents/skills/wix-headless-kit/install/setup.mjs
.agents/skills/wix-headless-kit/install/templates.mjs
.agents/skills/wix-headless-kit/templates/.gitignore
.agents/skills/wix-headless-kit/templates/.source
.agents/skills/wix-headless-kit/templates/blog/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/blog/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/blog/app-astro/pages/blog.astro
.agents/skills/wix-headless-kit/templates/blog/app-astro/pages/blog/[...slug].astro
.agents/skills/wix-headless-kit/templates/blog/app-astro/pages/blog/category/[slug].astro
.agents/skills/wix-headless-kit/templates/blog/app-astro/pages/blog/tag/[slug].astro
.agents/skills/wix-headless-kit/templates/blog/app/components/blog/BlogFeedView.tsx
.agents/skills/wix-headless-kit/templates/blog/app/components/blog/CommentsView.tsx
.agents/skills/wix-headless-kit/templates/blog/app/components/blog/PostLikeButton.tsx
.agents/skills/wix-headless-kit/templates/blog/app/components/blog/PostView.tsx
.agents/skills/wix-headless-kit/templates/blog/app/components/blog/RichContent.tsx
.agents/skills/wix-headless-kit/templates/blog/app/hooks/blog/useBlogFeed.ts
.agents/skills/wix-headless-kit/templates/blog/app/hooks/blog/useComments.ts
.agents/skills/wix-headless-kit/templates/blog/app/hooks/blog/usePost.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/authors-core.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/authors.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/blog-feed-store.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/comments-core.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/comments-store.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/comments.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/post-likes.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/post-store.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/posts-core.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/posts.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/taxonomy-core.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/taxonomy.ts
.agents/skills/wix-headless-kit/templates/blog/app/wix/blog/types.ts
.agents/skills/wix-headless-kit/templates/blog/rest/authors.ts
.agents/skills/wix-headless-kit/templates/blog/rest/comments.ts
.agents/skills/wix-headless-kit/templates/blog/rest/post-likes.ts
.agents/skills/wix-headless-kit/templates/blog/rest/posts.ts
.agents/skills/wix-headless-kit/templates/blog/rest/taxonomy.ts
.agents/skills/wix-headless-kit/templates/blog/seed/SEED.md
.agents/skills/wix-headless-kit/templates/blog/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/blog/seed/seed-blog.mjs
.agents/skills/wix-headless-kit/templates/bookings/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/bookings/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/bookings/app-astro/pages/services.astro
.agents/skills/wix-headless-kit/templates/bookings/app-astro/pages/services/[slug].astro
.agents/skills/wix-headless-kit/templates/bookings/app/components/bookings/ServiceBookingView.tsx
.agents/skills/wix-headless-kit/templates/bookings/app/components/bookings/ServicesView.tsx
.agents/skills/wix-headless-kit/templates/bookings/app/hooks/bookings/useBookingFlow.ts
.agents/skills/wix-headless-kit/templates/bookings/app/hooks/bookings/useServices.ts
.agents/skills/wix-headless-kit/templates/bookings/app/wix/bookings/booking-core.ts
.agents/skills/wix-headless-kit/templates/bookings/app/wix/bookings/booking-flow-store.ts
.agents/skills/wix-headless-kit/templates/bookings/app/wix/bookings/booking.ts
.agents/skills/wix-headless-kit/templates/bookings/app/wix/bookings/services-core.ts
.agents/skills/wix-headless-kit/templates/bookings/app/wix/bookings/services-store.ts
.agents/skills/wix-headless-kit/templates/bookings/app/wix/bookings/services.ts
.agents/skills/wix-headless-kit/templates/bookings/app/wix/bookings/types.ts
.agents/skills/wix-headless-kit/templates/bookings/rest/booking.ts
.agents/skills/wix-headless-kit/templates/bookings/rest/services.ts
.agents/skills/wix-headless-kit/templates/bookings/seed/SEED.md
.agents/skills/wix-headless-kit/templates/bookings/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/bookings/seed/seed-bookings.mjs
.agents/skills/wix-headless-kit/templates/cms/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/cms/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/cms/app/hooks/cms/useCollection.ts
.agents/skills/wix-headless-kit/templates/cms/app/hooks/cms/useItem.ts
.agents/skills/wix-headless-kit/templates/cms/app/wix/cms/collection-store.ts
.agents/skills/wix-headless-kit/templates/cms/app/wix/cms/collections-core.ts
.agents/skills/wix-headless-kit/templates/cms/app/wix/cms/collections.ts
.agents/skills/wix-headless-kit/templates/cms/app/wix/cms/item-store.ts
.agents/skills/wix-headless-kit/templates/cms/app/wix/cms/items-core.ts
.agents/skills/wix-headless-kit/templates/cms/app/wix/cms/items.ts
.agents/skills/wix-headless-kit/templates/cms/app/wix/cms/types.ts
.agents/skills/wix-headless-kit/templates/cms/rest/collections.ts
.agents/skills/wix-headless-kit/templates/cms/rest/items.ts
.agents/skills/wix-headless-kit/templates/cms/seed/SEED.md
.agents/skills/wix-headless-kit/templates/cms/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/cms/seed/seed-cms.mjs
.agents/skills/wix-headless-kit/templates/donations/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/donations/app-astro/components/donations/CampaignPage.astro
.agents/skills/wix-headless-kit/templates/donations/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/donations/app-astro/pages/donate/[id].astro
.agents/skills/wix-headless-kit/templates/donations/app-astro/pages/donate/index.astro
.agents/skills/wix-headless-kit/templates/donations/app-astro/pages/donate/thank-you.astro
.agents/skills/wix-headless-kit/templates/donations/app/components/donations/DonateForm.tsx
.agents/skills/wix-headless-kit/templates/donations/app/components/donations/DonationReceipt.tsx
.agents/skills/wix-headless-kit/templates/donations/app/components/donations/GoalProgress.tsx
.agents/skills/wix-headless-kit/templates/donations/app/hooks/donations/useCampaigns.ts
.agents/skills/wix-headless-kit/templates/donations/app/hooks/donations/useDonation.ts
.agents/skills/wix-headless-kit/templates/donations/app/hooks/donations/useDonationReceipt.ts
.agents/skills/wix-headless-kit/templates/donations/app/wix/donations/campaigns-store.ts
.agents/skills/wix-headless-kit/templates/donations/app/wix/donations/campaigns.ts
.agents/skills/wix-headless-kit/templates/donations/app/wix/donations/donate.ts
.agents/skills/wix-headless-kit/templates/donations/app/wix/donations/donation-store.ts
.agents/skills/wix-headless-kit/templates/donations/app/wix/donations/donations-core.ts
.agents/skills/wix-headless-kit/templates/donations/app/wix/donations/receipt-store.ts
.agents/skills/wix-headless-kit/templates/donations/app/wix/donations/types.ts
.agents/skills/wix-headless-kit/templates/donations/rest/campaigns.ts
.agents/skills/wix-headless-kit/templates/donations/rest/donate.ts
.agents/skills/wix-headless-kit/templates/donations/seed/SEED.md
.agents/skills/wix-headless-kit/templates/donations/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/donations/seed/seed-donations.mjs
.agents/skills/wix-headless-kit/templates/events/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/events/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/events/app-astro/pages/event-confirmation.astro
.agents/skills/wix-headless-kit/templates/events/app-astro/pages/events.astro
.agents/skills/wix-headless-kit/templates/events/app-astro/pages/events/[slug].astro
.agents/skills/wix-headless-kit/templates/events/app/components/events/EventConfirmationView.tsx
.agents/skills/wix-headless-kit/templates/events/app/components/events/EventRegistrationView.tsx
.agents/skills/wix-headless-kit/templates/events/app/components/events/EventsView.tsx
.agents/skills/wix-headless-kit/templates/events/app/hooks/events/useEventConfirmation.ts
.agents/skills/wix-headless-kit/templates/events/app/hooks/events/useEventRegistration.ts
.agents/skills/wix-headless-kit/templates/events/app/hooks/events/useEvents.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/events-core.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/events-store.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/events.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/order-store.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/orders-core.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/orders.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/registration-core.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/registration-store.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/registration.ts
.agents/skills/wix-headless-kit/templates/events/app/wix/events/types.ts
.agents/skills/wix-headless-kit/templates/events/rest/events.ts
.agents/skills/wix-headless-kit/templates/events/rest/orders.ts
.agents/skills/wix-headless-kit/templates/events/rest/registration.ts
.agents/skills/wix-headless-kit/templates/events/seed/SEED.md
.agents/skills/wix-headless-kit/templates/events/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/events/seed/seed-events.mjs
.agents/skills/wix-headless-kit/templates/faq/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/faq/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/faq/app-astro/pages/faq.astro
.agents/skills/wix-headless-kit/templates/faq/app/components/faq/FaqAccordion.tsx
.agents/skills/wix-headless-kit/templates/faq/app/components/faq/FaqCategoryNav.tsx
.agents/skills/wix-headless-kit/templates/faq/app/components/faq/FaqSearch.tsx
.agents/skills/wix-headless-kit/templates/faq/app/hooks/faq/useFaq.ts
.agents/skills/wix-headless-kit/templates/faq/app/wix/faq/faq-core.ts
.agents/skills/wix-headless-kit/templates/faq/app/wix/faq/faq-store.ts
.agents/skills/wix-headless-kit/templates/faq/app/wix/faq/faq.ts
.agents/skills/wix-headless-kit/templates/faq/app/wix/faq/types.ts
.agents/skills/wix-headless-kit/templates/faq/rest/faq.ts
.agents/skills/wix-headless-kit/templates/faq/seed/SEED.md
.agents/skills/wix-headless-kit/templates/faq/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/faq/seed/seed-faq.mjs
.agents/skills/wix-headless-kit/templates/forms/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/forms/app/hooks/forms/useWixForm.ts
.agents/skills/wix-headless-kit/templates/forms/app/wix/forms/form-store.ts
.agents/skills/wix-headless-kit/templates/forms/app/wix/forms/forms-core.ts
.agents/skills/wix-headless-kit/templates/forms/app/wix/forms/forms.ts
.agents/skills/wix-headless-kit/templates/forms/app/wix/forms/submissions-core.ts
.agents/skills/wix-headless-kit/templates/forms/app/wix/forms/submissions.ts
.agents/skills/wix-headless-kit/templates/forms/app/wix/forms/types.ts
.agents/skills/wix-headless-kit/templates/forms/rest/forms.ts
.agents/skills/wix-headless-kit/templates/forms/rest/submissions.ts
.agents/skills/wix-headless-kit/templates/forms/seed/SEED.md
.agents/skills/wix-headless-kit/templates/forms/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/forms/seed/seed-forms.mjs
.agents/skills/wix-headless-kit/templates/members/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/members/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/members/app-astro/pages/account.astro
.agents/skills/wix-headless-kit/templates/members/app-astro/pages/login.astro
.agents/skills/wix-headless-kit/templates/members/app/components/members/AccountView.tsx
.agents/skills/wix-headless-kit/templates/members/app/components/members/LoginForm.tsx
.agents/skills/wix-headless-kit/templates/members/app/components/members/MemberMenu.tsx
.agents/skills/wix-headless-kit/templates/members/app/components/members/RequireAuth.tsx
.agents/skills/wix-headless-kit/templates/members/app/hooks/members/useMember.ts
.agents/skills/wix-headless-kit/templates/members/app/wix/members/auth-core.ts
.agents/skills/wix-headless-kit/templates/members/app/wix/members/auth.ts
.agents/skills/wix-headless-kit/templates/members/app/wix/members/client.ts
.agents/skills/wix-headless-kit/templates/members/app/wix/members/member-store.ts
.agents/skills/wix-headless-kit/templates/members/app/wix/members/members-core.ts
.agents/skills/wix-headless-kit/templates/members/app/wix/members/members.ts
.agents/skills/wix-headless-kit/templates/members/app/wix/members/types.ts
.agents/skills/wix-headless-kit/templates/members/rest/auth.ts
.agents/skills/wix-headless-kit/templates/members/rest/members.ts
.agents/skills/wix-headless-kit/templates/members/seed/SEED.md
.agents/skills/wix-headless-kit/templates/members/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/members/seed/seed-members.mjs
.agents/skills/wix-headless-kit/templates/portfolio/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/portfolio/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/portfolio/app-astro/pages/portfolio.astro
.agents/skills/wix-headless-kit/templates/portfolio/app-astro/pages/portfolio/[slug].astro
.agents/skills/wix-headless-kit/templates/portfolio/app-astro/pages/projects/[slug].astro
.agents/skills/wix-headless-kit/templates/portfolio/app/components/portfolio/CollectionProjectsView.tsx
.agents/skills/wix-headless-kit/templates/portfolio/app/components/portfolio/CollectionsView.tsx
.agents/skills/wix-headless-kit/templates/portfolio/app/components/portfolio/GalleryMedia.tsx
.agents/skills/wix-headless-kit/templates/portfolio/app/components/portfolio/ProjectDetailView.tsx
.agents/skills/wix-headless-kit/templates/portfolio/app/hooks/portfolio/useCollectionProjects.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/hooks/portfolio/useCollections.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/hooks/portfolio/useProjectDetail.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/wix/portfolio/collection-projects-store.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/wix/portfolio/collections-store.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/wix/portfolio/portfolio-core.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/wix/portfolio/portfolio.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/wix/portfolio/project-detail-store.ts
.agents/skills/wix-headless-kit/templates/portfolio/app/wix/portfolio/types.ts
.agents/skills/wix-headless-kit/templates/portfolio/rest/portfolio.ts
.agents/skills/wix-headless-kit/templates/portfolio/seed/SEED.md
.agents/skills/wix-headless-kit/templates/portfolio/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/portfolio/seed/seed-portfolio.mjs
.agents/skills/wix-headless-kit/templates/pricing-plans/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/pricing-plans/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/pricing-plans/app-astro/pages/plans.astro
.agents/skills/wix-headless-kit/templates/pricing-plans/app-astro/pages/plans/[slug].astro
.agents/skills/wix-headless-kit/templates/pricing-plans/app/components/pricing-plans/PlanDetailView.tsx
.agents/skills/wix-headless-kit/templates/pricing-plans/app/components/pricing-plans/PlansView.tsx
.agents/skills/wix-headless-kit/templates/pricing-plans/app/components/pricing-plans/RequirePlan.tsx
.agents/skills/wix-headless-kit/templates/pricing-plans/app/components/pricing-plans/SubscribeButton.tsx
.agents/skills/wix-headless-kit/templates/pricing-plans/app/hooks/pricing-plans/usePlanAccess.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/hooks/pricing-plans/usePlanPurchase.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/hooks/pricing-plans/usePlans.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/plan-access-core.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/plan-access-store.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/plan-access.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/plan-purchase-store.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/plans-core.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/plans-store.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/plans.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/purchase-core.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/purchase.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/app/wix/pricing-plans/types.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/rest/plan-access.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/rest/plans.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/rest/purchase.ts
.agents/skills/wix-headless-kit/templates/pricing-plans/seed/SEED.md
.agents/skills/wix-headless-kit/templates/pricing-plans/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/pricing-plans/seed/seed-pricing-plans.mjs
.agents/skills/wix-headless-kit/templates/rentals/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/rentals/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/rentals/app-astro/pages/rentals.astro
.agents/skills/wix-headless-kit/templates/rentals/app-astro/pages/rentals/[slug].astro
.agents/skills/wix-headless-kit/templates/rentals/app/components/rentals/RentalBookingView.tsx
.agents/skills/wix-headless-kit/templates/rentals/app/components/rentals/RentalsView.tsx
.agents/skills/wix-headless-kit/templates/rentals/app/hooks/rentals/useRentalFlow.ts
.agents/skills/wix-headless-kit/templates/rentals/app/hooks/rentals/useRentals.ts
.agents/skills/wix-headless-kit/templates/rentals/app/wix/rentals/rental-flow-store.ts
.agents/skills/wix-headless-kit/templates/rentals/app/wix/rentals/rentals-core.ts
.agents/skills/wix-headless-kit/templates/rentals/app/wix/rentals/rentals-store.ts
.agents/skills/wix-headless-kit/templates/rentals/app/wix/rentals/rentals.ts
.agents/skills/wix-headless-kit/templates/rentals/app/wix/rentals/types.ts
.agents/skills/wix-headless-kit/templates/rentals/rest/rentals.ts
.agents/skills/wix-headless-kit/templates/rentals/seed/SEED.md
.agents/skills/wix-headless-kit/templates/rentals/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/rentals/seed/seed-rentals.mjs
.agents/skills/wix-headless-kit/templates/restaurants/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/restaurants/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/restaurants/app-astro/pages/menu.astro
.agents/skills/wix-headless-kit/templates/restaurants/app-astro/pages/reservations.astro
.agents/skills/wix-headless-kit/templates/restaurants/app/components/restaurants/MenuView.tsx
.agents/skills/wix-headless-kit/templates/restaurants/app/components/restaurants/OrderCartButton.tsx
.agents/skills/wix-headless-kit/templates/restaurants/app/components/restaurants/OrderCartDrawer.tsx
.agents/skills/wix-headless-kit/templates/restaurants/app/components/restaurants/ReservationView.tsx
.agents/skills/wix-headless-kit/templates/restaurants/app/hooks/restaurants/useMenus.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/hooks/restaurants/useOrderCart.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/hooks/restaurants/useReservation.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/menu-core.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/menu-store.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/menu.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/order-store.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/ordering-core.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/ordering.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/reservation-store.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/reservations-core.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/reservations.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/time-core.ts
.agents/skills/wix-headless-kit/templates/restaurants/app/wix/restaurants/types.ts
.agents/skills/wix-headless-kit/templates/restaurants/rest/menu.ts
.agents/skills/wix-headless-kit/templates/restaurants/rest/ordering.ts
.agents/skills/wix-headless-kit/templates/restaurants/rest/reservations.ts
.agents/skills/wix-headless-kit/templates/restaurants/seed/SEED.md
.agents/skills/wix-headless-kit/templates/restaurants/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/restaurants/seed/seed-restaurants.mjs
.agents/skills/wix-headless-kit/templates/shared/CONTENT.md
.agents/skills/wix-headless-kit/templates/shared/CUSTOM_OPERATIONS.md
.agents/skills/wix-headless-kit/templates/shared/DESIGN.md
.agents/skills/wix-headless-kit/templates/shared/SUPPLIED-CONTENT.md
.agents/skills/wix-headless-kit/templates/shared/app/styles/global.css
.agents/skills/wix-headless-kit/templates/shared/app/wix/config.ts
.agents/skills/wix-headless-kit/templates/shared/app/wix/media.ts
.agents/skills/wix-headless-kit/templates/shared/app/wix/money.ts
.agents/skills/wix-headless-kit/templates/shared/app/wix/sdk.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/media-upload/app-astro/pages/api/wix/media-upload.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/media-upload/app/wix/media-upload/client.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app-astro/pages/search.astro
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/components/site-search/SearchBox.tsx
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/components/site-search/SearchHit.tsx
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/components/site-search/SearchResults.tsx
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/hooks/site-search/useSearch.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/hooks/site-search/useSuggest.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/wix/site-search/search-core.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/wix/site-search/search-store.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/wix/site-search/search.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/wix/site-search/suggest-store.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/app/wix/site-search/types.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/rest/search.ts
.agents/skills/wix-headless-kit/templates/shared/capabilities/site-search/seed/install.mjs
.agents/skills/wix-headless-kit/templates/shared/rest/client.ts
.agents/skills/wix-headless-kit/templates/shared/rest/config.ts
.agents/skills/wix-headless-kit/templates/shared/rest/media.ts
.agents/skills/wix-headless-kit/templates/shared/seed/images.mjs
.agents/skills/wix-headless-kit/templates/shared/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/shared/seed/site-context.mjs
.agents/skills/wix-headless-kit/templates/shared/seed/site.mjs
.agents/skills/wix-headless-kit/templates/shared/seed/wix-cli.mjs
.agents/skills/wix-headless-kit/templates/storefront/INSTRUCTIONS.md
.agents/skills/wix-headless-kit/templates/storefront/app-astro/layouts/SiteLayout.astro
.agents/skills/wix-headless-kit/templates/storefront/app/components/storefront/CartButton.tsx
.agents/skills/wix-headless-kit/templates/storefront/app/components/storefront/CartDrawer.tsx
.agents/skills/wix-headless-kit/templates/storefront/app/components/storefront/FilterPanel.tsx
.agents/skills/wix-headless-kit/templates/storefront/app/components/storefront/OptionPicker.tsx
.agents/skills/wix-headless-kit/templates/storefront/app/components/storefront/QuickAdd.tsx
.agents/skills/wix-headless-kit/templates/storefront/app/hooks/storefront/useCart.ts
.agents/skills/wix-headless-kit/templates/storefront/app/hooks/storefront/useProductDetail.ts
.agents/skills/wix-headless-kit/templates/storefront/app/hooks/storefront/useShop.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/cart-core.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/cart-store.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/cart.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/catalog-core.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/catalog.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/product-detail-store.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/shop-store.ts
.agents/skills/wix-headless-kit/templates/storefront/app/wix/storefront/types.ts
.agents/skills/wix-headless-kit/templates/storefront/rest/cart.ts
.agents/skills/wix-headless-kit/templates/storefront/rest/catalog.ts
.agents/skills/wix-headless-kit/templates/storefront/seed/SEED.md
.agents/skills/wix-headless-kit/templates/storefront/seed/read-site.mjs
.agents/skills/wix-headless-kit/templates/storefront/seed/seed-store.mjs
.agents/skills/wix-manage/SKILL.md
.agents/skills/wix-manage/references/accessibility/scan-site-accessibility.md
.agents/skills/wix-manage/references/analytics/analytics-dashboard-navigation.md
.agents/skills/wix-manage/references/analytics/query-site-analytics.md
.agents/skills/wix-manage/references/app-installation/app-installation-dashboard-navigation.md
.agents/skills/wix-manage/references/app-installation/install-wix-apps.md
.agents/skills/wix-manage/references/app-installation/list-installed-apps.md
.agents/skills/wix-manage/references/blog/blog-dashboard-navigation.md
.agents/skills/wix-manage/references/blog/how-to-create-blog-posts.md
.agents/skills/wix-manage/references/bookings/booking-service-policy-setup.md
.agents/skills/wix-manage/references/bookings/bookings-dashboard-navigation.md
.agents/skills/wix-manage/references/bookings/bookings-staff-setup.md
.agents/skills/wix-manage/references/bookings/create-and-update-booking-services.md
.agents/skills/wix-manage/references/bookings/create-appointment-service.md
.agents/skills/wix-manage/references/bookings/create-booking-service-from-prompt.md
.agents/skills/wix-manage/references/bookings/create-class-service.md
.agents/skills/wix-manage/references/bookings/create-course-service.md
.agents/skills/wix-manage/references/bookings/diagnose-availability-issues.md
.agents/skills/wix-manage/references/bookings/end-to-end-booking-flow.md
.agents/skills/wix-manage/references/bookings/external-calendar-integration.md
.agents/skills/wix-manage/references/bookings/multi-resource-service-creation.md
.agents/skills/wix-manage/references/calendar/configure-default-business-hours.md
.agents/skills/wix-manage/references/cms/cms-dashboard-navigation.md
.agents/skills/wix-manage/references/cms/cms-data-items-crud.md
.agents/skills/wix-manage/references/cms/cms-ecommerce-catalog-integration.md
.agents/skills/wix-manage/references/cms/cms-publishing-flow.md
.agents/skills/wix-manage/references/cms/cms-schema-management.md
.agents/skills/wix-manage/references/contacts/bulk-delete-contacts.md
.agents/skills/wix-manage/references/contacts/bulk-label-and-unlabel-contacts.md
.agents/skills/wix-manage/references/contacts/contacts-dashboard-navigation.md
.agents/skills/wix-manage/references/contacts/create-a-contact.md
.agents/skills/wix-manage/references/contacts/update-a-contact.md
.agents/skills/wix-manage/references/dashboard-navigation/dashboard-navigation.md
.agents/skills/wix-manage/references/dashboard-navigation/routes.json
.agents/skills/wix-manage/references/domains/domain-search-purchase-and-connect.md
.agents/skills/wix-manage/references/domains/domains-dashboard-navigation.md
.agents/skills/wix-manage/references/ecommerce/api-recommendation-tracking.md
.agents/skills/wix-manage/references/ecommerce/ecom-load-context.md
.agents/skills/wix-manage/references/ecommerce/ecom-pricing.md
.agents/skills/wix-manage/references/ecommerce/ecom-shipping.md
.agents/skills/wix-manage/references/ecommerce/gift-cards/ecom-gift-cards-goal-sell-gift-cards.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-create-coupon.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-create-discount-rule.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-flow-bundle-and-save.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-flow-seasonal-promotion.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-flow-stock-mover.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-flow-upsell-boost.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-goal-clear-inventory.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-goal-drive-cross-sells.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-goal-increase-aov.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-goal-seasonal-revenue.md
.agents/skills/wix-manage/references/ecommerce/pricing-promotions/ecom-pricing-troubleshoot-not-applying.md
.agents/skills/wix-manage/references/ecommerce/recommend-ecommerce-strategy.md
.agents/skills/wix-manage/references/ecommerce/shipping/ecom-shipping-api.md
.agents/skills/wix-manage/references/ecommerce/shipping/ecom-shipping-fix-coverage.md
.agents/skills/wix-manage/references/ecommerce/shipping/ecom-shipping-free-shipping.md
.agents/skills/wix-manage/references/ecommerce/shipping/ecom-shipping-optimize-rates.md
.agents/skills/wix-manage/references/ecommerce/shipping/ecom-shipping-setup-pickup.md
.agents/skills/wix-manage/references/ecommerce/shipping/ecom-shipping-setup-rates.md
.agents/skills/wix-manage/references/ecommerce/shipping/ecom-shipping-setup-regions.md
.agents/skills/wix-manage/references/events/create-wix-event.md
.agents/skills/wix-manage/references/events/manage-wix-events.md
.agents/skills/wix-manage/references/forms/create-form.md
.agents/skills/wix-manage/references/forms/forms-dashboard-navigation.md
.agents/skills/wix-manage/references/forms/update-form.md
.agents/skills/wix-manage/references/get-paid/create-payment-links.md
.agents/skills/wix-manage/references/get-paid/get-paid-dashboard-navigation.md
.agents/skills/wix-manage/references/get-paid/how-to-setup-wix-payments.md
.agents/skills/wix-manage/references/get-paid/payment-links-for-bookings.md
.agents/skills/wix-manage/references/google-ads/billing-and-payment.md
.agents/skills/wix-manage/references/google-ads/create-performance-max-campaign.md
.agents/skills/wix-manage/references/google-ads/get-campaign-suggestions.md
.agents/skills/wix-manage/references/google-ads/google-ads-dashboard-navigation.md
.agents/skills/wix-manage/references/google-ads/install-and-create-account.md
.agents/skills/wix-manage/references/google-ads/manage-campaign-lifecycle.md
.agents/skills/wix-manage/references/google-ads/manage-campaign-success-guide.md
.agents/skills/wix-manage/references/google-ads/query-campaign-analytics.md
.agents/skills/wix-manage/references/google-business-profile/connect-google-business-profile.md
.agents/skills/wix-manage/references/google-business-profile/manage-google-business-profile-locations.md
.agents/skills/wix-manage/references/marketing/create-and-publish-social-post.md
.agents/skills/wix-manage/references/marketing/generate-and-publish-marketing-plan.md
.agents/skills/wix-manage/references/marketing/marketing-dashboard-navigation.md
.agents/skills/wix-manage/references/media/generate-image-with-ai.md
.agents/skills/wix-manage/references/media/upload-media-to-wix.md
.agents/skills/wix-manage/references/pricing-plans/create-and-update-pricing-plans.md
.agents/skills/wix-manage/references/pricing-plans/pricing-plans-bookings-integration.md
.agents/skills/wix-manage/references/pricing-plans/pricing-plans-dashboard-navigation.md
.agents/skills/wix-manage/references/restaurants/restaurants-dashboard-navigation.md
.agents/skills/wix-manage/references/restaurants/wix-restaurants-setup.md
.agents/skills/wix-manage/references/rich-content/author-ricos-rich-content.md
.agents/skills/wix-manage/references/rich-content/ricos-converter-service.md
.agents/skills/wix-manage/references/seo/manage-content-plan.md
.agents/skills/wix-manage/references/seo/manage-google-search-console.md
.agents/skills/wix-manage/references/seo/manage-seo-suggestions.md
.agents/skills/wix-manage/references/seo/manage-seo-tags.md
.agents/skills/wix-manage/references/seo/manage-url-redirects.md
.agents/skills/wix-manage/references/site-properties/change-payment-currency-site-properties.md
.agents/skills/wix-manage/references/site-properties/site-properties-dashboard-navigation.md
.agents/skills/wix-manage/references/sites/create-headless-site.md
.agents/skills/wix-manage/references/sites/create-site-from-template.md
.agents/skills/wix-manage/references/sites/manage-oauth-apps.md
.agents/skills/wix-manage/references/sites/query-sites.md
.agents/skills/wix-manage/references/sites/read-site-context.md
.agents/skills/wix-manage/references/sites/site-import.md
.agents/skills/wix-manage/references/sites/sites-dashboard-navigation.md
.agents/skills/wix-manage/references/sites/upload-static-site.md
.agents/skills/wix-manage/references/stores/add-store-pages-to-site.md
.agents/skills/wix-manage/references/stores/bulk-create-products-with-options.md
.agents/skills/wix-manage/references/stores/change-store-currency.md
.agents/skills/wix-manage/references/stores/create-product-catalog-v1.md
.agents/skills/wix-manage/references/stores/create-product-catalog-v3.md
.agents/skills/wix-manage/references/stores/find-products-query-and-search-catalog-v3.md
.agents/skills/wix-manage/references/stores/query-products-catalog-v1.md
.agents/skills/wix-manage/references/stores/stores-dashboard-navigation.md
.agents/skills/wix-manage/references/stores/update-product-pre-order.md
.agents/skills/wix-manage/references/stores/update-product-with-options.md
.claude/skills/wix-docs
.claude/skills/wix-headless-kit
.claude/skills/wix-manage
.gemini/settings.json
.github/workflows/deploy
.github/workflows/pages.yml
.gitignore
.wix/debug.log
.wix/topology.json
AGENT.md
AGENTS.md
Arrow.png
CLAUDE.md
Christmas Sketch
Christmas Tree
NEW Christmas Message].png
REPLACE Christmas message.png
Star.png
careers-jobs-plan.json
careers-plan.json
copy-sheet/.gitignore
copy-sheet/The-Reach-website-copy-SEO-v1.xlsx
copy-sheet/The-Reach-website-copy-SEO-v2.xlsx
copy-sheet/The-Reach-website-copy.xlsx
copy-sheet/export.mjs
copy-sheet/import.mjs
copy-sheet/lib.mjs
copy-sheet/package-lock.json
copy-sheet/package.json
logo.png
menu-flat-plan.json
menu-plan.json
plan.json
seasonal-plan.json
seasonal-split-plan.json
seed-result.json
site/404.html
site/about.html
site/assets/.DS_Store
site/assets/css/style.css
site/assets/fonts/belleza-latin-400-normal.woff2
site/assets/fonts/lato-latin-300-normal.woff2
site/assets/fonts/lato-latin-400-normal.woff2
site/assets/fonts/lato-latin-700-normal.woff2
site/assets/fonts/tinos-latin-400-italic.woff2
site/assets/fonts/tinos-latin-400-normal.woff2
site/assets/fonts/tinos-latin-700-normal.woff2
site/assets/img/arrow.png
site/assets/img/arrow.webp
site/assets/img/bar-guests.jpg
site/assets/img/bar-guests.webp
site/assets/img/bar-lamp-cocktail.jpg
site/assets/img/bar-lamp-cocktail.webp
site/assets/img/christmas-message.png
site/assets/img/christmas-message.webp
site/assets/img/christmas-sketch.jpg
site/assets/img/christmas-sketch.webp
site/assets/img/christmas-tree-sm.webp
site/assets/img/christmas-tree.webp
site/assets/img/cocktail-clover.jpg
site/assets/img/cocktail-clover.webp
site/assets/img/coffee.jpg
site/assets/img/coffee.webp
site/assets/img/dessert-berry.jpg
site/assets/img/dessert-berry.webp
site/assets/img/dessert-caramel.jpg
site/assets/img/dessert-caramel.webp
site/assets/img/dessert-cheesecake.jpg
site/assets/img/dessert-cheesecake.webp
site/assets/img/dessert-tiramisu.jpg
site/assets/img/dessert-tiramisu.webp
site/assets/img/favicon.png
site/assets/img/interior-barrel.jpg
site/assets/img/interior-barrel.webp
site/assets/img/interior-library.jpg
site/assets/img/interior-library.webp
site/assets/img/interior-long-table.jpg
site/assets/img/interior-long-table.webp
site/assets/img/logo-cream.png
site/assets/img/logo-cream.webp
site/assets/img/logo-light.png
site/assets/img/logo-light.webp
site/assets/img/logo-red.png
site/assets/img/logo-red.webp
site/assets/img/logo.png
site/assets/img/logo.webp
site/assets/img/martini-river.jpg
site/assets/img/martini-river.webp
site/assets/img/mojito-lamp.jpg
site/assets/img/mojito-lamp.webp
site/assets/img/og-christmas.jpg
site/assets/img/og-share.jpg
site/assets/img/pasta.jpg
site/assets/img/pasta.webp
site/assets/img/sketch-dining-room.jpg
site/assets/img/sketch-dining-room.webp
site/assets/img/star-sm.webp
site/assets/img/star.webp
site/assets/img/video-poster.jpg
site/assets/img/video-poster.webp
site/assets/js/careers.js
site/assets/js/christmas-menu.js
site/assets/js/enquiry.js
site/assets/js/main.js
site/assets/js/menu-cms.js
site/assets/js/menus.js
site/assets/js/upcoming.js
site/assets/video/riverside.mp4
site/careers.html
site/christmas.html
site/contact.html
site/faq.html
site/index.html
site/js/wix/client.js
site/js/wix/client.ts
site/js/wix/cms-types.js
site/js/wix/cms-types.ts
site/js/wix/collection-store.js
site/js/wix/collection-store.ts
site/js/wix/collections-core.js
site/js/wix/collections-core.ts
site/js/wix/collections.js
site/js/wix/collections.ts
site/js/wix/config.js
site/js/wix/config.ts
site/js/wix/events-core.js
site/js/wix/events-core.ts
site/js/wix/events-store.js
site/js/wix/events-store.ts
site/js/wix/events-types.js
site/js/wix/events-types.ts
site/js/wix/events.js
site/js/wix/events.ts
site/js/wix/form-store.js
site/js/wix/form-store.ts
site/js/wix/forms-core.js
site/js/wix/forms-core.ts
site/js/wix/forms-types.js
site/js/wix/forms-types.ts
site/js/wix/forms.js
site/js/wix/forms.ts
site/js/wix/item-store.js
site/js/wix/item-store.ts
site/js/wix/items-core.js
site/js/wix/items-core.ts
site/js/wix/items.js
site/js/wix/items.ts
site/js/wix/media.js
site/js/wix/media.ts
site/js/wix/order-store.js
site/js/wix/order-store.ts
site/js/wix/orders-core.js
site/js/wix/orders-core.ts
site/js/wix/orders.js
site/js/wix/orders.ts
site/js/wix/registration-core.js
site/js/wix/registration-core.ts
site/js/wix/registration-store.js
site/js/wix/registration-store.ts
site/js/wix/registration.js
site/js/wix/registration.ts
site/js/wix/submissions-core.js
site/js/wix/submissions-core.ts
site/js/wix/submissions.js
site/js/wix/submissions.ts
site/menus.html
site/private-dining.html
site/robots.txt
site/sitemap.xml
site/whats-on.html
skills-lock.json
wix.config.json
```

</details>
