# The Reach Riverside — phased execution plan

Prepared **14 October 2026**, against commit `0358c665e6d32123b50133f0e3f2786c19617ed6`. Read with [REACH_SITE_AUDIT.md](REACH_SITE_AUDIT.md), whose issue IDs are used below.

**Status (updated 15 October 2026): Phases 0 and 1 implemented and uncommitted; the Phase 1 sitemap change and five redirects are live on Wix; Phases 2–6 remain proposed only.** Work is recorded in the [Phase 0](#phase-0-implementation-record-14-october-2026) and [Phase 1](#phase-1-implementation-record-15-october-2026) implementation records below. On 15 October, on the owner's instruction, five URL redirects were created on Wix, a preview was run and one production release was made (sitemap path change); no CMS edits, Wix settings changes, commits or pushes have been made. Every later phase needs a subsequent instruction to proceed; every production release needs explicit authorization. “Human action” below describes additional business decisions, credentials or external work needed once implementation is authorized, not a request to approve everything now.

## 1. Operating constraints and success criteria

Preserve the site's static HTML/CSS/JavaScript architecture, visual identity, day/night themes and working booking/enquiry flows. The verified production origin is **https://www.thereachriverside.com** on Wix. The old Brasserie domain already redirects there. No domain migration, DNS change, paid service, framework migration or mass location-page programme is part of this plan.

Wix remains the authority for live menus, seasonal menu data, jobs, events and form schemas. Never reseed from old JSON plans or treat an old copy workbook as authoritative. Confirm every new Wix call against the installed recipes/deployed code or current official docs before writing it.

Completion requires evidence from the **customer-facing domain**, not merely a local preview or a green GitHub Pages workflow. That workflow independently publishes `site/` whenever `main` is pushed, including documentation-only pushes. Changes should be developed on an isolated branch, reviewed and tested before any merge/push that can publish.

Priorities are classified as **CRITICAL**, **HIGH**, **MEDIUM** or **LOW**. Risk below is the change risk, distinct from issue priority. A high-priority task may be safe to implement; a small URL change may carry substantial release risk.

Success means:

- Credential exposure has been assessed and contained without disclosing the value again.
- Production serves a valid, discoverable sitemap and a verified crawler policy; retained pages have consistent indexability and canonicals.
- Verified legacy URLs reach appropriate replacements without redirect loops or irrelevant homepage redirects.
- Important restaurant information and menus remain available without depending solely on a successful client-side API request.
- Business facts, Restaurant structured data, booking branding and verified listings agree.
- Forms, navigation, menus and booking routes work by keyboard, on narrow/short screens and under API failure.
- Performance and conversions have an agreed baseline and comparable verification, rather than unsupported ranking/speed promises.

## 2. Dependency order

```text
Phase 0: contain exposure, establish release controls and baseline
   ↓
Phase 1: repair live crawl/legacy-route behaviour
   ↓
Phase 2: repair discovery, menu reliability and conversion foundations
   ↓
Phase 3: verified local identity, content and structured data
   ↓
Phase 4: accessibility and responsive corrections
   ↓
Phase 5: measured performance and authoring cleanup
   ↓
Phase 6: approved release, live verification and monitoring
```

Owner fact/listing/policy collection can begin during Phase 0. Measurement should be established before broad content changes. A02/A03 crawl repairs need not wait for a complete editorial overhaul. Each coherent phase can be released separately after its own checks and explicit release authorization; Phase 6 defines the gate for **every** such release, not an instruction to hold all fixes until one large launch.

## Phase 0 implementation record (14 October 2026)

Scope implemented: **T01–T04 only.** `site/` (the deployed directory) was **not modified**. Nothing was committed, pushed, released or deployed. Phase 1 and later were not started.

### Changes in the working tree

| Path | Change | Task |
|---|---|---|
| `.gitignore` | Added `.wix/*.log`, `.wix/debug.log*`, `*.log`, `.env`, `.env.*` (keeps `.env.example`) beside existing `.env.local`, `.DS_Store`. `.wix/topology.json` stays tracked | T01 |
| `.wix/debug.log` | **Removed from the Git index** (`git rm --cached`, staged, uncommitted). File left on disk for the owner's assessment | T01 |
| `scripts/check-site.mjs` (new) | Dependency-free pre-release validator: secrets, metadata consistency, JSON-LD, internal links/fragments/alt, sitemap + robots, JS syntax, brand | T01/T02 |
| `.github/workflows/pages.yml` | Added a `validate` job; `deploy` now `needs: validate`. Triggers, publish target and permissions of `deploy` unchanged | T02 |
| `.github/workflows/validate.yml` (new) | Same checks on pull requests and manual runs; publishes nothing | T02 |
| `docs/SECURITY_A01_CONTAINMENT.md` (new) | Redacted containment record and owner actions | T01 |
| `docs/RELEASE_PROCESS.md` (new) | IDs, two publishing paths, release/rollback runbook, validation description, release log | T02 |
| `docs/REACH_BASELINE.md` (new) | Observed baseline; list of unavailable metrics and who can supply them; proposed conversion definitions; lab protocol | T03 |
| `docs/REACH_FACT_REGISTER.md` (new) | 42 site claims with sources, conflicts and decisions; all **UNCONFIRMED** | T04 |
| `docs/REACH_EXECUTION_PLAN.md` | This update | — |

### Task outcomes

- **T01 — contained in the working tree, exposure NOT yet resolved.** Redacted scanning found **three** credential values in `.wix/debug.log` (one authorization header at line 217, two refresh tokens at lines 41 and 99), not one as the audit recorded; they sit in two commits (`cbf3f35`, `0358c66`) and nowhere else in tracked files or history. `.env.local` was never tracked. The log is now ignored/unindexed and the validator fails the build if one reappears (proven with synthetic fake tokens and a scratch copy of the real log; the scratch copy was deleted). The values were never sent anywhere. **Revocation and history decision remain the owner's** — see `docs/SECURITY_A01_CONTAINMENT.md`. Removing the file from the index does not remove it from Git history.
- **T02 — documentation and validation done; policy decisions open.** Production identity, IDs, release command (`npx wix release`, with `wix preview` for a unique preview URL), rollback procedure (marked UNVERIFIED — Wix documents no rollback command) and a release log template are in `docs/RELEASE_PROCESS.md`. The Pages workflow now cannot publish if validation fails; verified by fault injection (broken link, bad canonical, `Disallow: /`, sitemap URL with no page, fake token, JS syntax error, missing H1 — each fails with exit 1; clean tree passes). **New observation:** GitHub Pages and the anonymous repository view now return 404 (the audit saw 200), consistent with the repo being made private/Pages unpublished; the cause is unverified. The last logged `wix release` attempt (14 Oct 19:52 UTC) failed with `NOT_FOUND` on a component-override entity — needs owner/dashboard review. Triggers were deliberately not changed, and the inert `.github/workflows/deploy` stub was left for T24.
- **T03 — partial by design.** Public-observable baseline captured (live response matrix, byte weights, per-page direct-subresource weight, source-level conversion points). All account-dependent metrics are listed as **NOT AVAILABLE** with owners; no scores or traffic were fabricated; no lab Lighthouse sample was recorded because a single local run is not a defensible baseline (protocol provided instead).
- **T04 — register created; every fact UNCONFIRMED.** Includes conflicts the audit raised (private-room wording, avocado/lamb dietary markers, "12am" vs "midnight", Christmas dates repeated in six places, Resos still saying Brasserie) plus unknowns not previously listed (no accessibility, capacity, deposit, special-hours, legal-name or privacy information anywhere in the repository).

### Verification performed

| Check | Result |
|---|---|
| `node scripts/check-site.mjs` on the working tree | **Pass.** 632 tracked files scanned, 10 HTML pages, 1 JSON-LD block (68 FAQ questions = 68 visible), 307 internal references, 8 sitemap URLs, 33 JS files, no Brasserie in served source |
| Warnings (not failures; known gaps) | `faq.html` has no inbound links from other pages; `faq.html` is not in `sitemap.xml` (audit A05 — Phase 1/2 decision) |
| Fault injection against a scratch copy | 8/8 faults detected; baseline and restored copy pass; scratch deleted |
| Internal links / metadata consistency | Covered by the validator: canonical = production origin + path on all 9 content pages; `og:url` = canonical; OG image files exist; titles and descriptions unique; no stray `noindex`; 404 page keeps `noindex` |
| Local serve (`python3 -m http.server`) | 13/13 URLs return 200; every directly referenced asset resolves |
| Headless Chrome render of index, menus, careers, christmas, contact, faq | No JS errors on any page (only a Google Maps embed info log on contact); the homepage renders correctly; the menu populates live items from Wix |
| Git diff review | Only the files listed above; `site/` diff is empty; no credential material added; `.wix/topology.json` still tracked |
| YAML | Both workflow files parse; `deploy.needs = validate` |

**Not verified / limits:** the workflows were not run on GitHub (that requires a push, which would publish Pages); `actions/setup-node@v4` and Node 22 are assumed available there. The validator is syntax/structure level, not a formal W3C HTML validation, and does not test Wix runtime routing, forms or booking. Mobile/responsive and accessibility behaviour were not assessed (Phase 4).

### Manual actions required from the owner (Phase 0)

1. **Revoke the exposed Wix credentials now** (access token + two refresh tokens in `.wix/debug.log`): end the CLI session (`wix logout` / `wix login`), review active sessions, connected apps and API keys in the Wix account, and review Wix activity since 2 Oct. Do not test the tokens. Then delete the local `.wix/debug.log`.
2. **Decide on Git history cleanup** (options and costs in `SECURITY_A01_CONTAINMENT.md`). No force-push will happen without an explicit instruction.
3. **Confirm the repository was deliberately made private** and review collaborators, forks and the Pages setting.
4. **Decide the role of the GitHub Pages copy** (obsolete / private preview / public mirror); confirm release permissions and rollback responsibility.
5. **Check Wix release/version history** for what is live and why the last logged release attempt returned `NOT_FOUND`; confirm whether Wix offers restore.
6. **Grant read access or supply exports** for Search Console (new and old domain), Business Profile, Resos reporting and any Wix analytics; give the date of the Brasserie → Riverside switch; approve the conversion definitions in `REACH_BASELINE.md` §3.
7. **Review and fill `REACH_FACT_REGISTER.md`**, starting with the §8 decisions; supply the legal name and a privacy notice written for the business.
8. **When ready**, review and commit the Phase 0 changes yourself or instruct me to. Note that pushing to `main` fires the Pages workflow (now gated by validation).

## Phase 1 implementation record (15 October 2026)

Scope implemented: **T05–T07 only.** The deployed `site/` changed in exactly two places (the sitemap file name and `robots.txt`); no HTML, CSS or JS changed. Nothing was committed, pushed, previewed, released or deployed, and **nothing was written to Wix** (no redirects, robots, SEO settings or Search Console actions). Phase 2 and later were not started. Detail: [REACH_ROUTING_AND_CRAWL.md](REACH_ROUTING_AND_CRAWL.md), [REACH_REDIRECT_MAP.md](REACH_REDIRECT_MAP.md).

### Changes in the working tree (on top of Phase 0)

| Path | Change | Task |
|---|---|---|
| `site/sitemap.xml` → `site/sitemap-pages.xml` | Renamed (same 8 URLs, no invented `lastmod`). Wix answers every path ending in `sitemap.xml` itself, so the old name can never be served | T05 |
| `site/robots.txt` | `Sitemap:` line now names `sitemap-pages.xml` (Wix does not serve this file; it matters only for hosts that do) | T05 |
| `scripts/check-site.mjs` | Fails on any `site/` file ending in `sitemap.xml`; validates the new sitemap and robots reference; new "redirect map" section | T05/T06 |
| `scripts/redirects.mjs` (new) | `check` / `plan` / `verify`; read-only; contains no write code and mints no tokens | T06 |
| `docs/redirect-map.json`, `docs/REACH_REDIRECT_MAP.md` (new) | Evidence-ranked legacy URL map: 5 propose, 4 hold, 5 left as 404 | T06 |
| `docs/REACH_ROUTING_AND_CRAWL.md` (new) | Sitemap/robots/error-page/alternate-host findings, owner actions, acceptance tests | T05/T07 |
| `docs/RELEASE_PROCESS.md` | Verification step and validator description updated | T02 follow-up |
| `docs/REACH_EXECUTION_PLAN.md` | This update | — |

### Task outcomes

- **T05 — repaired locally, unproven on Wix, three owner/authorized steps outstanding.** Production `/sitemap.xml` is still 404 and cannot be fixed by uploading a file: the platform claims any path ending in `sitemap.xml` (observed on four variants; broader than the documented `*-sitemap.xml`), and the live `robots.txt` is the dashboard-managed default, not `site/robots.txt`. The sitemap now lives at the unclaimed `/sitemap-pages.xml`. **Not yet proven:** that Wix serves an uploaded XML file there (documented, never observed; needs a preview/release). **Outstanding:** add that URL to the live robots via the dashboard/API, connect Search Console (currently not connected) and submit it there. **Cause of Wix's own sitemap 404 is unverified** (static project has no page registry versus the dashboard indexability switch); no noindex tag exists. FAQ left out pending the owner's retention decision.
- **T06 — map built and tooling proven; no rule created.** The old site was a Wix Editor site; archive evidence produced 14 mapped legacy URLs. `/about`, the only URL the audit had evidence for, is not in the archive and could not be re-verified. Wix has **no redirects configured**. Live baseline reproduced A03 for every proposed path. Creating redirects is a live production change, so it waits for explicit authorization; the exact requests are printed by `redirects.mjs plan`.
- **T07 — assessed; deliberately small.** Wix never serves `site/404.html` and no custom-error mechanism exists in the docs; missing URLs correctly return 404. The alternate Wix host is crawlable but canonicalises to production; no safe host-specific noindex exists. Home-link normalisation (`index.html`, 2 per page) was **deferred to T08**, which edits the same lines. 404-page base-awareness left unchanged pending the owner's Pages decision. A redacted Wix feedback note is drafted and **not sent**.

### Verification performed

| Check | Result |
|---|---|
| `node scripts/check-site.mjs` on the working tree | **Pass.** 8 sections ok: 632 tracked files, 10 HTML, 1 JSON-LD, 307 internal refs, 8 sitemap URLs, redirect map (5/4/5), 33 JS files, brand clean. 3 warnings (FAQ orphan, FAQ not in sitemap, held `/privacy.html` target) |
| Fault injection against a scratch copy | **18/18** as expected: clean copy passes; `foo-sitemap.xml`, re-added `sitemap.xml`, deleted sitemap, robots naming `/sitemap.xml`, `Disallow: /`, sitemap URL with no page, off-origin sitemap URL, and nine redirect-map faults each fail with the intended message (the replace-not-chain rule was additionally confirmed in isolation); restored copy passes |
| Redirect verifier against a local mock server | **9/9**: correct rollout and before-state pass; loop, 302-instead-of-301, wrong target, homepage catch-all and a held path wrongly redirected each fail |
| Live read-only baseline (`redirects.mjs verify --mode before`) | Pass: 13 mapped paths (the wildcard entry is skipped) + 2 control URLs are true 404s; 10 old-domain checks end `301 > 404` |
| Live read-only Wix reads | Redirects `[]`; dashboard robots default; no site-wide noindex tag; Search Console `NOT_CONNECTED` |
| Local serve (`python3 -m http.server`) | 13/13 URLs 200 (`sitemap-pages.xml` as `application/xml`, old `sitemap.xml` 404); sitemap parses; 8/8 sitemap URLs map to served pages; 303 direct references resolve |
| Headless Chrome render of index, menus, contact, faq, careers, christmas | No console errors on any page; one `<h1>` each; menus page populated 156 live prices from Wix |
| Production liveness of the 8 sitemap URLs | All HTTP 200, no `X-Robots-Tag` |
| Git diff review | `site/` differs only by the sitemap rename and `robots.txt`; no credential material added |

**Not verified / limits:** that a Wix preview/release serves `/sitemap-pages.xml` as XML; that creating the proposed redirects behaves as documented (query-string handling in particular); the cause of Wix's sitemap 404; any Search Console or traffic data; workflows were not run on GitHub; the validator is structural, not a W3C HTML check. Archive evidence shows what existed, not what Google indexed or what people link to.

### Owner responses (15 October 2026)

- **Redirect map:** approved; the five proposed rules were **created on the live site** (see `REACH_REDIRECT_MAP.md`; ids recorded for rollback) and verified. Still open: the four held entries.
- **GitHub Pages:** storage only; treat the Pages copy as obsolete (action deferred to T24).
- **FAQ:** keep it, as a small footer link, not in the main navigation. Added to `sitemap-pages.xml` (owner: yes). The footer link is Phase 2/T08 work and has not been started.
- **Wix feedback relay:** declined; nothing sent.
- **Release:** authorized and run on 15 Oct 2026. `https://www.thereachriverside.com/sitemap-pages.xml` is live (200, XML, 9 URLs, all 200). Logged in `RELEASE_PROCESS.md` §7.
- **Preview:** authorized and run. `/sitemap-pages.xml` is proven on the preview URL. **Production release not authorized yet**, so production still returns 404 for it and its live `robots.txt` is unchanged. The CLI added a `preview` entry to the tracked `.wix/topology.json` (public host and ids only).
- **Credential revocation:** owner reports logging out of all sessions and having no API keys or connected apps, but a Wix CLI token could still be minted afterwards, including just before the release (15 Oct), so what is still authorizing the CLI is unidentified. **robots/Search Console steps:** owner will do them after the sitemap is live.

### Manual actions required from the owner (Phase 1)

1. **Finish Phase 0 action 1.** A Wix CLI read token could still be minted on 15 Oct, so the CLI session or the exposed credentials may not have been revoked. Run `wix logout` / end sessions and revoke as described in `SECURITY_A01_CONTAINMENT.md`. Note: this phase's read-only Wix calls used that session.
2. **Authorize a Wix preview, then release,** to prove `/sitemap-pages.xml` (preview first; `RELEASE_PROCESS.md` §3).
3. **Authorize the live `robots.txt` change** (add one `Sitemap:` line) or make it in the dashboard (SEO Tools → Robots.txt Editor).
4. **Connect Google Search Console** (dashboard, owner's browser) and submit `sitemap-pages.xml` in Search Console; confirm the dashboard indexability switch is on.
5. **Approve the redirect map** (`REACH_REDIRECT_MAP.md` §7), especially `/reservations → /contact.html`, decide the four held entries, then authorize creation. Supply Search Console exports for both domains to rank the map by real traffic.
6. **Decide FAQ retention** (sitemap inclusion) and the **GitHub Pages role** (still open from Phase 0).
7. Say whether to **relay the Wix feedback** note (`REACH_ROUTING_AND_CRAWL.md` §5).

## Phase 0 — urgent containment and trustworthy baseline

### T01 — Contain the tracked credential exposure

**Phase 0 outcome: contained in the working tree; owner revocation outstanding.** See the implementation record and `SECURITY_A01_CONTAINMENT.md`.

**Priority: CRITICAL. Issues: A01. Dependencies: none.**

- **Why it matters:** `.wix/debug.log:217` contains an unredacted authorization value in a tracked file in a public repository. Its age does not prove that it is harmless, and removing the current file alone does not remove Git history.
- **Proposed work:** Have the account owner/security administrator identify the credential's type and scope without posting it into chat or a ticket; revoke/expire affected access as appropriate. Prepare removal of the operational log from tracking and an ignore rule for future debug logs. Inspect tracked files/history with redacted reporting for related exposure. Preserve useful non-secret topology configuration. Decide separately whether repository history cleanup is required.
- **Files likely affected:** `.gitignore`, `.wix/debug.log`; potentially documentation and a narrowly scoped secret-check workflow. `.env.local` values must remain private; the public OAuth ID in `site/js/wix/config.js` is not the secret to rotate.
- **Risk:** High for credential revocation if it disrupts owner automation; low for ignoring/removing the current log. History rewriting is disruptive and outside routine remediation authorization.
- **Verification method:** Redacted scan finds no retained credential values in active tracked files; new CLI logs remain ignored; owner confirms invalidation/expiry and intended CLI access still works. Confirm any chosen history procedure separately; no force-push by default.
- **Human action required:** **Yes.** Account owner must assess/revoke access and approve any history cleanup. Never test the exposed token against an API to see whether it still works.

### T02 — Establish one documented production release process

**Phase 0 outcome: runbook + pre-release validation implemented; Pages-role decision and rollback verification outstanding.** See `RELEASE_PROCESS.md`.

**Priority: HIGH. Issues: A26, A04. Dependencies: T01 containment assessment before sharing additional operational material.**

- **Why it matters:** Wix serves the real domain; GitHub Pages publishes a second copy automatically. Without an explicit process, a successful Pages release can be mistaken for a production update.
- **Proposed work:** Record the Wix site/app IDs, production domain, upload directory, verified release command, current release history and a rollback procedure. Decide whether Pages is a deliberately public mirror, restricted preview, or obsolete host. Record how the Wix alternate host is treated. Add pre-release validation that runs before any publishing job, with a manual production gate if automation is introduced. Document that `main` pushes currently publish Pages even for docs changes.
- **Files likely affected:** `.github/workflows/pages.yml`, `.github/workflows/deploy`, `wix.config.json` only if a verified change is necessary, future release/runbook documentation. External Wix/GitHub settings may be involved; no DNS change.
- **Risk:** Medium–high if publication is disabled or rerouted. Begin with documentation and validation; do not silently remove a mirror or change hosting.
- **Verification method:** Trace a non-production validation run; deliberately invalid fixtures fail before upload; identify the exact artifact/commit and Wix release to restore. Verify both hosting URLs after an authorized test release. A rollback must restore the previous known files and use the correct host's release mechanism.
- **Human action required:** **Yes.** Owner confirms the intended role of GitHub Pages, account-level release access and rollback responsibilities. Production publishing remains separately authorized.

### T03 — Capture SEO, conversion and performance baselines

**Phase 0 outcome: public baseline captured; account-dependent metrics outstanding.** See `REACH_BASELINE.md`.

**Priority: HIGH. Issues: A12, A26, A19. Dependencies: T02 identity of production.**

- **Why it matters:** We need to distinguish improved reliability from actual search/conversion movement and avoid attributing a seasonal change to code.
- **Proposed work:** Obtain read-only Search Console and Business Profile evidence where available, Resos reporting and any existing Wix analytics. Record indexed URLs, Google-selected canonicals, sitemap status, query/page/device trends, booking/enquiry funnel definitions and current field/lab performance. Capture comparison periods and annotate the domain/brand change and Christmas season. Use a free tool path; no new paid subscription.
- **Files likely affected:** Audit/baseline documentation and optional non-production measurement scripts; no website edit required to collect existing data.
- **Risk:** Low; keep analytics exports/access-controlled data outside publicly committed documents. Search Console may have little data for a recently changed domain.
- **Verification method:** Date-stamped, clearly sourced baseline; separate observed data from unavailable metrics. Use repeatable page/device/network settings for lab comparisons. Record missing access without manufacturing scores or rankings.
- **Human action required:** **Yes if access is unavailable.** Owner grants appropriate read access or supplies verified exports and defines what counts as a real conversion.

### T04 — Approve a factual business/content register

**Phase 0 outcome: register drafted, all facts UNCONFIRMED; owner approval outstanding.** See `REACH_FACT_REGISTER.md`.

**Priority: HIGH. Issues: A09, A10, A24, A22. Dependencies: none; can run alongside T02–T03.**

- **Why it matters:** Existing source includes volatile offers, dietary tags, venue/privacy promises and walking times that must not become stronger SEO claims without confirmation.
- **Proposed work:** Confirm public brand, contact mailbox, regular/kitchen/special hours, address/entrance/map pin, bookings and group arrangements, private-room limitation, dietary option meanings, prices/offers, Christmas dates/packages and current jobs. Resolve the eggs/vegan-option and lamb/vegetarian-option display ambiguities. Identify an owner and review date for each volatile fact. Collect a business-approved enquiry/application privacy notice and data-handling details.
- **Files likely affected:** Initially an internal fact register; subsequently relevant `site/*.html`, Wix `menu`/`christmasMenu`/`jobs`, Wix Forms and listing settings. Existing seed plans remain historical unless deliberately refreshed.
- **Risk:** Low during verification; high trust impact if unverified claims are published. Do not infer allergens, facilities, capacities or event availability from photographs.
- **Verification method:** Owner confirms each fact and its source; compare the register against live CMS, visible pages, FAQ answers and planned schema. Confirm mailbox operation with an owner-managed check, not an unsolicited email.
- **Human action required:** **Yes.** Restaurant management approves operational facts, dietary wording and policy content. Unverified items remain pending or are omitted from proposed new copy.

## Phase 1 — live crawling and URL continuity

### T05 — Resolve the production sitemap and robots mismatch

**Phase 1 outcome: sitemap moved to the unclaimed path `/sitemap-pages.xml` locally and validated; unproven on Wix; robots/Search Console steps outstanding.** See `REACH_ROUTING_AND_CRAWL.md`.

**Priority: HIGH. Issues: A02, A05. Dependencies: T02; T04 before adding changed business content.**

- **Why it matters:** The advertised production sitemap returns 404 while the file exists locally. Editing local XML alone cannot be assumed to fix a platform-reserved route.
- **Proposed work:** Read Wix dashboard indexability and SEO routing settings using documented access. Confirm whether site-level indexability, managed-route ownership or another static-hosting limitation causes the response. Establish a supported way to serve all approved canonical page URLs on the current static architecture. If a separate non-reserved sitemap path is required, prove it works on this host and update the actual live robots/dashboard and Search Console references accordingly. Include FAQ once its retention/content is approved; exclude errors, duplicate hosts, fragments and non-indexable pages. Do not invent `lastmod` values.
- **Files likely affected:** `site/sitemap.xml`, `site/robots.txt`, possibly a new sitemap filename or small generation utility; external Wix SEO settings and Search Console. No framework migration is assumed.
- **Risk:** Medium–high: accidental noindex/Disallow can affect the entire site. A dashboard switch may affect routes beyond the local frontend. Inspect before modifying.
- **Verification method:** On the production domain, GET the intended sitemap URL and require 200 with parseable XML, correct content type and only 200 canonical/indexable URLs. Read the actual live robots policy and verify its sitemap reference. Check representative rendered pages and response headers for unintended noindex. Submit/recheck through Search Console after authorized publication.
- **Human action required:** **Yes where account access or Wix support is needed**, and for Search Console submission/access. Explicit approval is required for settings/publication changes outside the authorized implementation scope.

The official documentation has a static/non-Astro versus managed-path ambiguity relevant to this failure. If needed, I can relay a redacted reproduction to Wix following [the installed feedback guide](../.agents/skills/wix-headless-kit/guides/feedback.md), **only after an explicit yes**. No feedback was sent during the audit. Do not include the tracked authorization value in a reproduction.

### T06 — Build and implement a verified legacy redirect map

**Phase 1 outcome: evidence-based map and read-only tooling complete; no redirect created (needs explicit authorization).** See `REACH_REDIRECT_MAP.md`.

**Priority: HIGH. Issues: A03, A09. Dependencies: T02; official Wix redirect recipe/docs read before implementation.**

- **Why it matters:** The old-domain `/about` search result currently reaches a 404. A domain redirect preserving the path does not bridge old clean routes to new `.html` routes.
- **Proposed work:** Inventory historical URLs from Search Console, backlinks, old sitemap/search evidence and repository history. Map each relevant old page to its equivalent current page; start with `/about` → `/about.html` once ownership/routing capability is confirmed. Investigate `/contact`, `/menus` and other evidence-backed paths individually. Preserve query strings where appropriate. Keep unknown URLs as genuine 404/410 responses rather than redirecting everything to the homepage.
- **Files likely affected:** A reviewable redirect map/runbook; Wix redirect configuration. `site/*.html` only for links that actually need normalization. Do not invent a local redirect file that Wix does not support.
- **Risk:** High if broad rules loop, shadow real pages or divert booking links. Roll out a small verified mapping first.
- **Verification method:** Test each source on old/new domains, HTTP/HTTPS and relevant www/apex variants; require a permanent redirect to the intended 200 canonical page without loops. Test unrelated URLs still fail correctly. Monitor Search Console 404 trends after crawl time.
- **Human action required:** **Yes** for historical/account evidence if unavailable and any platform-level change authorization. No domain purchase or DNS update is required by this plan.

### T07 — Align error pages and duplicate-home/alternate-host policy

**Phase 1 outcome: assessed; no safe supported change found for error pages or alternate hosts; home-link normalisation deferred to T08.** See `REACH_ROUTING_AND_CRAWL.md` §4.

**Priority: MEDIUM. Issues: A04, A26. Dependencies: T02, T05, T06.**

- **Why it matters:** Wix does not serve the local branded 404. `/` and `/index.html` both work, and the Pages/Wix-host copies remain public. Existing canonicals help, but behaviour should be deliberate.
- **Proposed work:** Verify supported Wix custom-error handling before changing the file. Preserve genuine 404 status for missing URLs. If retaining GitHub project hosting, make its error-page asset and recovery paths base-aware. Normalize home links toward the chosen canonical while respecting the approved mirror strategy. Redirect/decommission or separately control previews only through supported host-specific methods; do not add a shared noindex that would reach production.
- **Files likely affected:** `site/404.html`, home links in `site/*.html`, `.github/workflows/pages.yml`, external host settings if supported and approved.
- **Risk:** Medium; root-relative paths can break project-host previews, and shared crawler directives can harm production.
- **Verification method:** Test real missing and nested URLs, error-page styles, recovery links, `/`, `/index.html`, production canonicals and alternate hosts. Verify a fetchable canonical, not a claim that duplicate URLs incur an automatic penalty.
- **Human action required:** **Yes** for mirror/error-page policy and external settings; no additional business facts required for basic recovery links.

## Phase 2 — discoverability, data reliability and measurement foundations

### T08 — Repair FAQ discovery and shared navigation drift

**Priority: HIGH. Issues: A05, A11, A27. Dependencies: T04 decision to retain/review FAQ; coordinate with T05.**

- **Why it matters:** The live FAQ is undiscoverable through other pages' local links, and shared navigation has already diverged.
- **Proposed work:** Add a consistent, useful FAQ link to approved navigation/footer positions. Decide the Menus page's contact/footer treatment without disrupting its visual presentation. Keep Careers reachable, make current-page indication consistent where useful, and preserve every existing booking CTA. Prefer a small shared editing convention or validation check before introducing a templating dependency.
- **Files likely affected:** All `site/*.html` shared navigation/footer fragments, `site/sitemap.xml` or the verified replacement; `site/assets/css/style.css` for minor layout needs.
- **Risk:** Low–medium; extra overlay links can worsen short-viewport overflow, so include the T17 layout check before publication.
- **Verification method:** Crawl from homepage and reach every retained content page; no orphaned FAQ, no missing targets, sensible link text, booking links unchanged, keyboard/mobile overlay fits. Sitemap agrees with retained pages.
- **Human action required:** **Yes** to confirm FAQ retention/factual content; routine link placement can be handled within approved design scope.

### T09 — Make menus available on first response with explicit freshness

**Priority: HIGH. Issues: A06, A10. Dependencies: T04, T02.**

- **Why it matters:** Menu content is critical to both dining decisions and search, and cached prices/dietary labels must not silently outlive their validity.
- **Proposed work:** Choose the smallest static-compatible progressive-enhancement approach, preferably an owner-approved generated initial HTML snapshot using the existing public read modules. Keep Wix authoritative. Define when dashboard edits update the snapshot, acceptable freshness, and failure behaviour; live browser refresh may enhance it without replacing useful HTML with an empty state. Add a clear no-JS/network-failure route to current information. Version/expire cached data and distinguish stale content from confirmed current content. Preserve stable menu fragment IDs even if display labels change, with collision checks. Do not hand-copy menu prices from seed files.
- **Files likely affected:** `site/menus.html`, `site/christmas.html`, `site/assets/js/menu-cms.js`, `site/assets/js/menus.js`, a small generation script and validation/release configuration. Use shipped `site/js/wix/items.js` rather than rewriting API contracts.
- **Risk:** Medium–high: a build snapshot can itself become stale; hiding a seasonal menu must not be defeated by cache or fallback. A partial CMS fetch must not replace a valid menu.
- **Verification method:** Compare every rendered row/price/tag against paginated live data; test first load, JS off, offline, storage blocked, stale cache, API error, empty menu, seasonal off/on, renamed sections and duplicate headings. Direct-load all four existing hashes. Verify menu snapshot refresh SLA and live rollback.
- **Human action required:** **Yes.** Owner approves dietary/price accuracy, freshness expectations and seasonal fallback policy. No new paid service or framework required.

### T10 — Expose useful jobs/events/form failure states

**Priority: MEDIUM. Issues: A07, A13, A25. Dependencies: T04; retain existing Wix stores.**

- **Why it matters:** A failed request should not imply that no jobs/events exist or leave an enquiry stuck at loading. A schema read is not an end-to-end delivery test.
- **Proposed work:** Distinguish legitimate empty states from failed reads; add retry/contact recovery that remains visible when scripts fail. Keep current role choices in sync with jobs. Document supported form controls and guard against unsupported new field types, unexpected multi-step changes and captcha requirements. Preserve store validation/upload/success logic. Plan a single controlled test submission per relevant flow only when approved, using clearly identified test data and an owner-confirmed destination.
- **Files likely affected:** `site/assets/js/careers.js`, `upcoming.js`, `enquiry.js`; `site/careers.html`, `private-dining.html`, `christmas.html`, `whats-on.html`; Wix form/notification settings where verified necessary.
- **Risk:** Medium; careless error changes can cause duplicate submissions or suppress a valid success. Testing submits external data and sends notifications.
- **Verification method:** Simulate failures locally without changing live content; check loading/empty/error/success state transitions. After explicit approval, owner confirms the controlled submission, attachment and expected notification; no real booking/application is created accidentally.
- **Human action required:** **Yes** for controlled live submissions, notification verification and dashboard schema changes. No submissions are authorized by this audit plan itself.

### T11 — Publish an approved data-use notice and dependency inventory

**Priority: HIGH. Issues: A22, A12. Dependencies: T04 policy content; before T12 tracking activation.**

- **Why it matters:** Enquiry and careers forms collect personal details/CVs, while maps, feeds and Wix introduce external data flows. Visitors need understandable information.
- **Proposed work:** Add the owner's approved privacy/data-use information and visible links at forms/footer; inventory actual platform/browser storage and third-party requests. Decide with the owner which optional embeds/tracking need user controls. Do not install a generic banner merely because cookies exist, and do not invent retention periods or a legal basis.
- **Files likely affected:** A proposed `site/privacy.html`, shared footers, `site/careers.html`, `private-dining.html`, `christmas.html`, `site/assets/js/enquiry.js`; optional small script/config changes if a verified consent requirement applies.
- **Risk:** Medium: incorrect policy text can misrepresent actual operations; blocking Wix identity indiscriminately could break forms.
- **Verification method:** Owner checks the notice against actual processors/retention/contact; links work without JavaScript; requested privacy choices, if required, govern corresponding optional requests while permitted essential flows still work.
- **Human action required:** **Yes.** Business owner supplies/approves policy and obtains specialist advice if needed. This task is not a legal-compliance certification.

### T12 — Implement a minimal conversion measurement plan

**Priority: HIGH. Issues: A12, A26. Dependencies: T03, T11 and owner account decision.**

- **Why it matters:** Booking clicks, enquiries, calls and directions need comparable evidence before assessing the overhaul.
- **Proposed work:** Reuse an approved existing/free measurement tool if available; avoid parallel trackers. Define booking outbound click, menu engagement where useful, phone/email/directions clicks and confirmed enquiry/application success. Distinguish a Resos outbound click from an actual completed reservation. Confirm provider capabilities before attempting cross-domain attribution. Never send names, emails, CV contents, free-text messages or form values into analytics.
- **Files likely affected:** `site/assets/js/main.js`, `menus.js`, `enquiry.js` or a small isolated analytics module; shared HTML/config, owner analytics and Resos reporting settings.
- **Risk:** Medium; duplicate events and broken consent/attribution can produce misleading results. Keep instrumentation independent of navigation/submission success.
- **Verification method:** Inspect event payloads and counts in the approved debug/reporting interface; one event per action, confirmed-success events only on success, no personal data, correct privacy choices, outbound navigation unaffected. Compare to T03 baseline.
- **Human action required:** **Yes.** Owner confirms account/property, reporting access, conversion definitions and privacy choices. Completed-booking reporting may require Resos support/account action.

## Phase 3 — local identity, content and structured data

### T13 — Align Resos, Business Profile and verified citations

**Priority: HIGH. Issues: A09. Dependencies: T04; coordinate old URLs with T06.**

- **Why it matters:** The website says Riverside while its booking page says Brasserie. Local discovery and conversion depend on a coherent identity across actual customer destinations.
- **Proposed work:** Owner updates the booking display identity and verifies its confirmation emails/venue details. Inspect the real Google Business Profile, correct website/menu/booking URLs, name/address/phone, hours and categories as appropriate to verified facts; assess duplicate/historical listings before touching them. Verify map pin and public business listing destination. Review other real citations from an evidence-based inventory, including social profile/contact links. Historical social captions need context, not automatic bulk replacement. Preserve the old-domain redirects.
- **Files likely affected:** Primarily Resos/GBP/social/citation accounts; possibly shared HTML links and `site/contact.html` map/directions URLs. Do not replace the working Resos URL solely to change its numeric subdomain.
- **Risk:** Medium–high for business listing name/category changes, verification flows or duplicate merges. Incorrect changes can affect customer discovery.
- **Verification method:** Owner confirms public booking identity and notification branding; compare all verified records to T04; test listing website/menu/book links; verify correct map location. Track approved listing changes and outcomes rather than promising ranking positions.
- **Human action required:** **Yes.** Owner account access/verification and approval of business-profile changes. No review solicitation or message sending is included without separate instruction.

### T14 — Improve existing page copy and metadata around real intent

**Priority: MEDIUM. Issues: A10, A11, A23, A24. Dependencies: T04, T08; measurement baseline from T03/T12.**

- **Why it matters:** Existing metadata is already present. The value is clearer content and accurate local intent, not filling tags that are not missing.
- **Proposed work:** Keep the nine-page inventory initially. Give Home/Menus useful visible orientation without spoiling the design; review heading hierarchy. Clarify group dining versus a separate private room. Consolidate repetitive FAQ questions while retaining useful answers and approved information. Improve genuine directions/arrival information with verified landmarks, entrance and transport details. Review careers snippet length and page-specific social copy/alt. Keep Christmas current through an owner-approved seasonal lifecycle. Use Fulham Reach/Hammersmith naturally; do not append location phrases to every heading/image.
- **Files likely affected:** `site/index.html`, `menus.html`, `about.html`, `contact.html`, `private-dining.html`, `whats-on.html`, `faq.html`, `careers.html`, `christmas.html`; small CSS changes; FAQ JSON-LD when visible answers change.
- **Risk:** Medium: removal/rewording can affect intent coverage or change promises. Preserve factual content until replacement is reviewed; do not silently delete the large FAQ.
- **Verification method:** Side-by-side copy diff against approved facts, unique titles/descriptions, one clear H1, coherent headings, truthful alt, visible/schema parity, all anchors/CTAs retained. Re-crawl after authorized release and monitor page/query performance over a suitable period.
- **Human action required:** **Yes** for factual/offer/group policy changes and significant content consolidation. Routine punctuation/metadata consistency can follow approved copy.

### T15 — Add verified Restaurant structured data

**Priority: HIGH. Issues: A08, A10, A09. Dependencies: T04, T05, T13 identity decisions, T14 approved visible content.**

- **Why it matters:** Search engines currently receive FAQPage data but no explicit restaurant entity linking the visible business identity and location.
- **Proposed work:** Add concise Restaurant JSON-LD on the most appropriate page(s), with a stable entity identity and verified URL, name, address, telephone, image, cuisine/menu and hours. Include other properties only when supported by confirmed visible facts. Define overnight closing hours correctly. Add verified social identity links; no fabricated reviews, rating totals, awards, coordinates, prices or facilities. Avoid conflicting entity duplicates. Retain existing static metadata.
- **Files likely affected:** `site/index.html`, potentially `site/contact.html`; optional shared generation/validation utility. FAQ schema stays separate and must match retained answers.
- **Risk:** Low–medium if factual review is complete; inaccurate structured data is more damaging than omitting optional properties.
- **Verification method:** JSON parse, Schema.org validation and Google's current Rich Results Test where supported; compare values to visible content and T04. Test the live URL after release and inspect in Search Console. No rich-result guarantee.
- **Human action required:** **Yes** for all business facts not already approved; no special approval needed merely to use existing confirmed fields after implementation is authorized.

### T16 — Evaluate genuinely distinct landing pages and dated entities

**Priority: MEDIUM. Issues: A07, A10, A11. Dependencies: T03 search evidence, T04, T09, T14–T15.**

- **Why it matters:** New pages help only when they answer a distinct need better than existing sections. Duplicate locality pages and empty event/job markup add maintenance without useful information.
- **Proposed work:** Evaluate Sunday roast, brunch, pre-theatre, dog-friendly or other **confirmed** services against intent evidence and content depth. Reuse existing pages when sufficient. If a real dated event or job needs its own URL, gather full information, define expiry/archival rules and add appropriate schema only when current requirements are satisfied. Do not create catering/Boat Race pages without evidence that those offerings exist; do not make near-identical Fulham/Hammersmith pages.
- **Files likely affected:** Existing relevant pages first; new `site/*.html` files only after an approved content brief; navigation, sitemap, CMS display code and metadata as required.
- **Risk:** Medium; thin content, cannibalization, stale event/job details and unsupported claims.
- **Verification method:** Each proposed page has a unique user purpose, approved original content, appropriate CTA, inbound links and sitemap treatment. Validate any entity schema against visible details. Review performance after enough data, not immediate rank checks.
- **Human action required:** **Yes.** Restaurant approves services/events/jobs and new-page briefs. This is an assessment task, not a commitment to build every candidate.

## Phase 4 — accessibility and responsive corrections

### T17 — Make layouts resilient to short/narrow viewports and zoom

**Priority: HIGH. Issues: A16, A05. Dependencies: T08 navigation composition; can otherwise proceed independently of editorial expansion.**

- **Why it matters:** CSS explicitly hides substantive paragraphs at short viewport heights and uses fixed section heights that can obstruct content at zoom or in landscape.
- **Proposed work:** Remove content-hiding as a fit strategy; allow sections to grow and stacked content to remain readable. Ensure the overlay scrolls when necessary and retains its close control. Check the homepage intro's narrow two-column override, pinned groups and Christmas enquiry window. Preserve the visual language, spacing hierarchy and desktop behaviour while making sticky effects conditional on available space.
- **Files likely affected:** `site/assets/css/style.css` (especially short-height/hold/overlay rules), `site/assets/js/main.js`, `site/assets/js/christmas-menu.js`, relevant HTML only if layout semantics require it.
- **Risk:** Medium; shared CSS changes can alter every page and sticky calculations.
- **Verification method:** Test all pages at 320, 375/390, 768, 1024 and 1440px; short landscape; 200% and 400% zoom; long text; both themes. No lost copy, clipped CTA, trapped scrolling or unintended horizontal scroll. Capture comparable screenshots before/after.
- **Human action required:** **No additional factual action.** Design review is useful; implementation and release still require authorization.

### T18 — Correct menu and form semantics

**Priority: MEDIUM. Issues: A13, A14. Dependencies: T09 menu markup contract, T10 current form definitions.**

- **Why it matters:** Current menu state is not reflected consistently to assistive technology; the required Hours radio group has no programmatic group name.
- **Proposed work:** Use heading/button relationships and labelled panels; synchronize expanded/collapsed accessibility state without preventing useful initial content. Give radio groups a fieldset/legend or equivalent accessible name, associate errors appropriately, and expose required state. Replace compressed dietary-letter accessible labels with approved readable meanings; do not change dietary facts. Preserve existing store validation, focus handling and submit outcomes.
- **Files likely affected:** `site/assets/js/menus.js`, `enquiry.js`, relevant menu/form CSS and HTML snapshot generation from T09.
- **Risk:** Medium; animation/hiding changes can accidentally make menus unavailable, and input changes can interfere with validation or file uploads.
- **Verification method:** Keyboard opening/closing; screen-reader heading/region navigation; collapsed content is announced as intended; required group and errors have names; submit-invalid focuses correct control; form values persist; labels remain accurate. Recheck Safari's accessibility tree and another browser/screen reader where available.
- **Human action required:** **No additional action** for semantic fixes once labels/facts are approved. Human live submission verification remains T10.

### T19 — Provide motion control and consistent reduced-motion behaviour

**Priority: MEDIUM. Issues: A15, A17. Dependencies: T17 layout choices; coordinate T21 gallery work.**

- **Why it matters:** The gallery and decorative seasonal effects move continuously, while some smooth scrolling ignores reduced-motion preferences.
- **Proposed work:** Add an accessible persistent pause/resume mechanism for nonessential continuous movement, with sensible keyboard focus behaviour. Apply reduced-motion preference consistently to menu hash scrolling, careers apply navigation, reveal effects and pinned transitions. Consider native scrolling where custom easing is unnecessary; preserve deep links and avoid scroll hijacking. Do not add controls for the unused MP4 unless video is deliberately restored.
- **Files likely affected:** `site/assets/js/main.js`, `menus.js`, `careers.js`, `christmas-menu.js`, `site/assets/css/style.css`, gallery/seasonal HTML as necessary.
- **Risk:** Medium; scroll/focus changes can move users unexpectedly or break anchor offsets.
- **Verification method:** Toggle system reduced motion before load and during use; keyboard-operate pause/resume; navigate menu hashes/back/forward; verify focus remains visible below fixed headers and movement stays paused until requested. Check touch, wheel and trackpad behaviour.
- **Human action required:** **No additional business decision**, unless choosing to remove an existing visual effect entirely rather than controlling it.

### T20 — Verify and correct focus, contrast and interaction details

**Priority: MEDIUM. Issues: A20, A11, A23. Dependencies: T17–T19 final states.**

- **Why it matters:** Tokens and generic focus styles do not establish readable contrast or usable keyboard paths in two themes and over photography.
- **Proposed work:** Measure actual rendered text/control/focus colours, especially gold on cream, low-opacity labels and transparent/photo overlays. Correct low-contrast combinations with small theme-consistent changes. Remove invisible keyboard targets where appropriate; check skip links, overlay focus ring/trap/Escape/return, job dialog close/apply flow, FAQ open-all, map title and descriptive alternatives. Simplify excessive repeated brand text in image alt without removing useful descriptions.
- **Files likely affected:** `site/assets/css/style.css`, `site/assets/js/main.js`, `careers.js`, `site/*.html`.
- **Risk:** Low–medium; colour changes can affect the brand and focus management is shared.
- **Verification method:** Automated accessibility scan plus manual keyboard/screen-reader checks, both themes and hover/focus/error states; measured contrast at actual backgrounds. Confirm visible focus and no keyboard traps across the full page set. Record remaining limitations explicitly rather than declaring blanket compliance.
- **Human action required:** **No new business facts**; owner visual review may be needed for noticeable colour changes.

## Phase 5 — measured performance and maintainability

### T21 — Bound and defer gallery work

**Priority: MEDIUM. Issues: A18, A15. Dependencies: T03 baseline, T19 motion contract.**

- **Why it matters:** Gallery reconstruction removes lazy loading, adds three clones per original and starts the feed request well before the gallery is needed.
- **Proposed work:** Limit feed tiles, defer feed/image work until near viewport, preserve useful local fallback content, add dimension/aspect reservation and sensible lazy/async decoding, and reduce clones where the visual effect permits. Avoid rebuilding an already useful gallery unnecessarily. Retain offscreen/page-hidden suspension and add focus-aware behaviour. Validate external URLs from the feed before creating links/images.
- **Files likely affected:** `site/assets/js/main.js`, homepage gallery HTML, reel CSS in `site/assets/css/style.css`.
- **Risk:** Medium; changing the loop can cause jumps, blank gaps or inaccessible duplicate links.
- **Verification method:** Compare network/DOM/image decode work and interaction traces with T03; test feed success/error/timeout, short/long feeds, slow network, keyboard, reduced motion and both themes. Preserve the intended gallery appearance without eager below-fold downloads.
- **Human action required:** **No**, unless the owner wants a different gallery experience or provider.

### T22 — Optimize responsive imagery and verified rendering bottlenecks

**Priority: MEDIUM. Issues: A19, A23. Dependencies: T03, T17, T21.**

- **Why it matters:** Current large images have one source each, while viewport-dependent paint and fonts may matter more than small JavaScript byte savings.
- **Proposed work:** Generate appropriate responsive image variants, retain high-quality originals, set correct dimensions, add `srcset`/`sizes` and choose eager/lazy priority by actual above-fold use. Keep the real LCP image eager/high-priority where justified; optimize heavy sketches and decorative seasonal assets without visible degradation. Review font variants/preloads and shared CSS loading only after measurements. Preserve functioning 1200×630 social images.
- **Files likely affected:** `site/assets/img/`, `site/*.html`, `site/assets/css/style.css`; potentially font preload declarations and dynamic image generation.
- **Risk:** Low–medium; incorrect sizes/cropping/priority can worsen sharpness or LCP, especially at high pixel density.
- **Verification method:** Compare same-device lab runs and visual crops at multiple DPRs; confirm correct candidate selection, no layout shift or missing image, and no quality regression. Use field LCP/INP/CLS where available; report unavailable data honestly. Do not require AVIF merely for its format name.
- **Human action required:** **No factual action**; owner visual approval is useful for noticeable image changes.

### T23 — Repair the copy-authoring workflow before using old workbooks

**Priority: MEDIUM. Issues: A25, A27. Dependencies: T04 content ownership and T09 menu publishing design.**

- **Why it matters:** Existing copy tooling omits FAQ/Careers and expects obsolete menu files; an import may partially write HTML before a later failure.
- **Proposed work:** Define whether workbooks should cover only static copy or also a controlled CMS editing/export process. Update the page inventory and remove/rework obsolete `window.MENU` assumptions. Add all-files validation/dry-run before any write, clearly report stale cells and avoid partial imports. Preserve historical workbooks as records rather than silently overwriting them. Keep generated metadata, visible FAQ and schema changes coordinated.
- **Files likely affected:** `copy-sheet/lib.mjs`, `export.mjs`, `import.mjs`, its package files only if necessary, authoring documentation; future workbook outputs only when requested.
- **Risk:** Medium–high because import writes production source and old sheets may contain obsolete facts. No direct CMS write behaviour should be added without an explicit contract.
- **Verification method:** On a disposable copy, export all intended pages; import an unchanged sheet with zero semantic differences; test a deliberate edit and stale/missing menu reference; preflight failure leaves all originals untouched. Verify FAQ/Careers coverage and escaping. Do not run test imports against live `site/`.
- **Human action required:** **Yes** to choose the ongoing editorial source of truth and approve changed copy. Technical importer safeguards do not require business judgement.

### T24 — Remove deployment-only clutter and simplify safe duplication

**Priority: LOW. Issues: A21, A27, A23. Dependencies: T02 publishing boundary, T22 asset decisions, T23 editing workflow.**

- **Why it matters:** Unreferenced image originals, unused video, TS twins, unused modules, stale workflow-looking files and repeated CSS/HTML complicate maintenance. They are not all current page-speed problems.
- **Proposed work:** Archive source art outside the upload boundary; prove assets are unused before removing deployed copies. Decide whether generated TS twins/vendor modules must remain for provenance and integration updates; prefer an explicit upload manifest over ad hoc vendor deletion if supported. Remove tracked `.DS_Store` and the inert workflow stub when approved. Correct the FAQ colour-as-font token and consolidate genuinely redundant overrides while preserving cascade order. Add social-image alt where useful; do not redesign for housekeeping.
- **Files likely affected:** `site/assets/img/`, `site/assets/video/`, `site/assets/.DS_Store`, `site/js/wix/` only after vendor/provenance review, `.github/workflows/deploy`, `.gitignore`, `site/assets/css/style.css`, FAQ inline CSS/shared HTML.
- **Risk:** Low for clearly unused output, medium for CSS or vendor-source removal. External URLs may reference apparently unused images; retain recoverable originals.
- **Verification method:** Compare reference/import graphs and artifact inventory before/after; no missing requests, both hosting bases still work, templates can be updated safely, screenshots remain equivalent. Report release-size savings separately from measured page-load savings.
- **Human action required:** **Yes** before substantial asset/content deletion or removal of a deliberately retained workflow/archive; routine typo/ignore-rule cleanup follows authorized scope.

### T25 — Establish a seasonal and live-content review routine

**Priority: MEDIUM. Issues: A24, A07, A10, A25. Dependencies: T04, T09, T14, T23.**

- **Why it matters:** Christmas menu toggling currently leaves packages/dates/homepage artwork active, and dashboard changes can outpace static copy and seed plans.
- **Proposed work:** Define start/end/review dates and an owner checklist for Christmas, hours/offers, jobs and any future events. Coordinate homepage treatment, static package copy, live rows, FAQ answers, schema and sitemap. Keep a useful evergreen seasonal URL when appropriate; do not roll dates forward automatically or redirect everything after a season. Decide what happens to closed jobs/events, and how menu snapshots refresh.
- **Files likely affected:** Operational documentation, `site/index.html`, `christmas.html`, `faq.html`, `whats-on.html`, `careers.html`, live CMS/form settings and any approved snapshot tooling.
- **Risk:** Low for process; medium for automated expiry that hides still-useful content or confirmed enquiries.
- **Verification method:** Dry-run season on/off and post-season states in preview; all independently stored dates/prices/statuses agree; old URLs remain intentionally useful or properly redirected; live content changes trigger documented review/rebuild steps.
- **Human action required:** **Yes.** Assign an owner and confirm each season's dates, packages and operational availability. No unattended schedule is created by this plan.

## Phase 6 — release gate and follow-through

### T26 — Validate, authorize and publish each coherent change set

**Priority: HIGH. Issues: A02–A27 verification; A26 release control. Dependencies: relevant tasks above completed for the proposed release.**

- **Why it matters:** Local correctness does not establish Wix's production routing, indexability or integrations. The audit demonstrated different sitemap/error behaviour on the two hosts.
- **Proposed work:** Prepare a reviewable diff, changed-file list, intended live behaviours, manual dependencies and exact rollback artifact. Run the checklist below. Obtain explicit production release authorization only when the change set is concrete and ready. Publish through the agreed Wix process; let Pages publish only if consistent with the T02 decision. Do not treat a framework build or a Pages-only deployment as completion.
- **Files likely affected:** The phase's approved files, validation/deployment configuration, release notes. CMS/settings changes need their own recorded before/after values.
- **Risk:** Medium–high; deployment can expose routing/integration regressions not visible in local previews.
- **Verification method:** Re-fetch production HTML/assets/robots/sitemap/errors/redirects, compare intended artifact and live content, execute approved UI checks and validate telemetry. Stop rollout/restore the previous artifact on material booking, menu, crawl or form regression. Do not overwrite subsequent owner CMS edits as part of a file rollback.
- **Human action required:** **Yes.** Explicit release authorization; owner confirms any controlled real-world delivery test and account changes. This audit is not that authorization.

### T27 — Monitor and reconcile outcomes after publication

**Priority: HIGH. Issues: A12, A26, A09. Dependencies: T26 and T03/T12 baseline.**

- **Why it matters:** Search crawling and business listing updates are delayed, and a technically successful launch may still have conversion or content problems.
- **Proposed work:** Check immediate live health, then review Search Console sitemap/indexing/canonical/404 changes and conversion reporting at agreed intervals. Compare equivalent devices/pages/date periods and annotate seasonality. Review Resos/GBP consistency and owner reports. Follow up on unresolved items rather than expanding the page count automatically.
- **Files likely affected:** Release/outcome records and follow-up task notes; production files only through a separately reviewed fix.
- **Risk:** Low; premature attribution or overreacting to small data samples can cause unnecessary changes.
- **Verification method:** Baseline-versus-post-change comparisons with sources and dates; booking/enquiry health, live menu accuracy, indexability and error rates checked. Record missing data and no-result outcomes honestly.
- **Human action required:** **Yes** for account access, operational feedback and decisions about follow-up scope. No new recurring automation is authorized here.

## 3. Minimum verification checklist for each relevant release

| Area | Required evidence |
|---|---|
| Scope and secrets | Diff contains only approved work; no credentials, logs, private exports or unrelated files. Rollback artifact identified. |
| HTML and metadata | All retained content URLs have unique accurate title/description, appropriate canonical/OG, one clear H1; no accidental noindex. Formal HTML validation where markup changes warrant it. |
| Links and sitemap | Crawl from homepage; no unintended orphan/broken target; dynamic menu hashes work; actual production sitemap returns XML 200; advertised URL agrees. |
| Redirects/errors | Reviewed legacy map works; no loops; missing routes return true errors; recovery links/styles work on supported bases. |
| Menus/content | Initial/fallback/live views agree with approved CMS; full pagination; freshness and seasonal rules; no accidental price/dietary changes. |
| Forms/bookings | Every CTA reaches intended provider; schemas load; local invalid/error states work; only explicitly approved controlled submissions verify delivery. |
| Accessibility | Keyboard, overlay focus/Escape/return, headings, accordion state, form names/errors, dialog, focus visibility, measured contrast, reduced motion and pause controls. |
| Responsive | All page types at narrow/short/landscape/zoom states; both themes; no hidden essential content or clipped controls. |
| Performance | Comparable measurements and network evidence for changed assets/scripts; image quality maintained; no unsupported CWV claims. |
| Structured data | JSON/schema validation, verified visible facts, correct entity/URL; no fabricated reviews/events/jobs. |
| Measurement | Correct event counts/outcomes, privacy behaviour and no personal data in event payloads. |
| Production parity | Verify the Wix customer domain directly after release; independently check Pages only if retained. |

## 4. Coverage map and explicit non-goals

Every audit issue has an implementation or verification owner task:

| Issues | Tasks |
|---|---|
| A01 | T01 |
| A02 | T05, T26 |
| A03 | T06 |
| A04 | T02, T07 |
| A05 | T05, T08, T17 |
| A06 | T09, T18 |
| A07 | T10, T16, T25 |
| A08 | T15 |
| A09 | T04, T06, T13 |
| A10 | T04, T09, T14–T16, T25 |
| A11 | T08, T14, T16, T20 |
| A12 | T03, T11, T12, T27 |
| A13 | T10, T18 |
| A14 | T09, T18 |
| A15 | T19, T21 |
| A16 | T17 |
| A17 | T19 |
| A18 | T21 |
| A19 | T03, T22 |
| A20 | T20 |
| A21 | T24 |
| A22 | T04, T11 |
| A23 | T14, T20, T22, T24 |
| A24 | T04, T14, T25 |
| A25 | T10, T23, T25 |
| A26 | T02, T03, T07, T12, T26, T27 |
| A27 | T08, T23, T24 |

Not proposed: a new framework; DNS migration; new paid services; dozens of location pages; invented catering/events/facilities/reviews; changing correct metadata solely for arbitrary character limits; adding FAQ schema for discontinued Google FAQ rich results; removing a working Resos link without a verified replacement; blindly reseeding Wix; rewriting Git history or force-pushing; deploying before explicit authorization.

Primary references informing this plan: [Google canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [LocalBusiness structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business), [current Search documentation changes](https://developers.google.com/search/updates), [local ranking guidance](https://support.google.com/business/answer/7091), [Wix sitemap routing documentation](https://dev.wix.com/docs/go-headless/wix-managed-headless/full-integration-astro/feature-guides/seo/about-sitemaps-in-the-astro-integration), [W3C pause controls](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), and [W3C reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). The audit contains the specific observations and limitations; these references do not replace live-site verification.
