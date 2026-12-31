# The Reach Riverside — release process (T02)

Written **14 October 2026** (Phase 0). Nothing here was executed against production: no `wix release`, `wix preview`, push or Pages run was started while preparing it. Items marked **UNVERIFIED** could not be confirmed from the repository, the installed Wix guides or public requests, and need the account owner.

## 1. What is production?

| Fact | Value | Source |
|---|---|---|
| Customer-facing production | **https://www.thereachriverside.com** (Wix-managed hosting) | DNS/headers and byte-identical bodies, audit §4 |
| Wix site ID | `5406b592-edea-4243-8ac5-487a3fc4a1fe` | `wix.config.json` |
| Wix app (project) ID | `01764ee6-7792-42b4-b3f3-c0e9569e9596` | `wix.config.json` |
| Wix production topology ID | `03f4b14b-0fb1-4b84-9646-ad0b059e5bf7` | `.wix/topology.json` |
| Wix alternate host (public) | `https://ysgqsj-instant-jmqpxxquacnn-blessingsholdings-1411.wix-site-host.com` | `.wix/topology.json` |
| Upload directory | `./site` (static files, **no build step**) | `wix.config.json` → `site.outputDirectory` |
| Wix dashboard | `https://manage.wix.com/dashboard/5406b592-edea-4243-8ac5-487a3fc4a1fe` | topology + site ID |
| Old brand domains | `thereachbrasserie.com` (www + apex) redirect to production; **do not change DNS** | audit §4 |
| Git remote | `origin` → `github.com/zaichrista/Reach-Riverside-site`, branch `main` | `git remote -v` |

The public OAuth client ID in `site/js/wix/config.js` is a public identifier, not a secret. `.env.local` (git-ignored) holds the private values and must never be committed or pasted anywhere.

## 2. The two publishing paths are independent

1. **Wix production release (what customers see).** Documented command, run from the repository root: `npx wix release` (flags: `-c/--comment`, `-t/--version-type major|minor`). It uploads `site/` as files and, per Wix documentation, **also clears the site cache**. `npx wix preview` creates a *separate, immutable preview URL* for a version without changing production. (Sources: installed `wix-headless-kit` guidance; <https://dev.wix.com/docs/wix-cli/command-reference/project-commands/release> and <https://dev.wix.com/docs/go-headless/wix-managed-headless/other-frameworks/build-and-deploy-with-the-cli>.) **Nothing in GitHub triggers this.** A person must run it, after explicit authorization.
2. **GitHub Pages copy.** `.github/workflows/pages.yml` publishes `site/` on **every push to `main`** (including documentation-only pushes) and on manual dispatch. It does **not** release to Wix. A green Pages run says nothing about production.

### Observed state on 14 October 2026 (~21:50 BST)

- `https://zaichrista.github.io/Reach-Riverside-site/` now returns GitHub's **"Site not found"** (404) and the repository's GitHub pages/API return 404 to anonymous requests, whereas the audit earlier the same day observed a 200 Pages site and a public repository. Authenticated `git ls-remote origin` still works. This is consistent with the repository having been made private or Pages having been unpublished, but **the setting itself was not visible, so the cause is UNVERIFIED**. Production (Wix) was unaffected: homepage, `menus.html`, `about.html` and `faq.html` still byte-match this checkout.
- The last `wix release` attempt recorded in the local CLI log (14 Oct 19:52 UTC, comment about careers roles) **failed with `NOT_FOUND`** for a component-override entity, not an authentication error. Live pages still equal the repository, so earlier releases succeeded. Whether the *latest* local changes are live, who last released, and when, are **UNVERIFIED** — see §6.

### Owner answer (15 Oct 2026): GitHub is storage only

The owner said GitHub's role is just storage of the project; the live site is on Wix. So the Pages copy is treated as **obsolete**. Not yet acted on: disabling Pages and removing or archiving `pages.yml` is a separate, reviewed change (T24), and a push to `main` still triggers that workflow until then.

### Original decision options: what is the GitHub Pages copy?

Pick one and record it here. Do not change anything until chosen.

- **Obsolete / switched off** — then disable Pages in the repository settings and delete or archive `pages.yml` in a separate, reviewed change.
- **Private preview** — keep it private (access-controlled) and keep the workflow, understanding that project-path hosting breaks root-relative links (`/404.html`, audit A04).
- **Public mirror** — then it must keep canonical URLs pointing at production and should not carry its own `robots.txt`/sitemap claims.

Until decided, the workflow stays as-is except that it now **validates before publishing** (§4).

## 3. Standard production release (after explicit authorization)

Prerequisites: the change set is on a branch, reviewed, and `node scripts/check-site.mjs` passes.

1. `git status` is clean apart from the intended files; `.wix/*.log` and `.env*` are not staged.
2. `node scripts/prerender-menus.mjs` — writes the current CMS menus and upcoming events into the HTML for crawlers that do not run JavaScript. Commit any change. Then `node scripts/check-site.mjs` — must print "All checks passed."
3. `npx wix preview` — open the preview URL and check changed pages (menus load, forms load, booking links go to Resos).
4. Record the **rollback artifact**: the current `main` commit hash (§5) and today's date.
5. `npx wix release -c "<short note>"` from the repository root. Copy the live URL **from the command's output**, never retype it.
6. Verify on **https://www.thereachriverside.com** directly: changed pages, `menus.html#brunch` deep link, booking button target, forms render, `robots.txt`, and **`/sitemap-pages.xml`** (200, XML; the old `/sitemap.xml` path is claimed by Wix and returns 404 whatever is uploaded — see `REACH_ROUTING_AND_CRAWL.md`). If redirects have been authorized, run `node scripts/redirects.mjs verify --mode after`; otherwise `--mode before` should still pass. Repeat if the page appears stale (documented: re-running release clears the cache).
7. Merge to `main` only when production verification is done. Remember a push to `main` fires the Pages workflow.
8. Append a line to the release log in §7.

## 4. Pre-release validation now in the repository

`node scripts/check-site.mjs` (Node ≥ 20, no dependencies, does not touch the network) checks:

- **Secrets** — no tracked `.wix/*.log` or `.env*`; no tracked JWT-like tokens, Wix `OauthNG`/`IST` authorization values, refresh-token values, private keys or secret assignments. Findings print `file:line` and the rule name only, never the value.
- **Metadata** — every content page has `en-GB`, charset, viewport, exactly one title, description, canonical and H1; canonical equals `https://www.thereachriverside.com` + path (`/` for the homepage); `og:url` equals canonical; OG title/description/image/type/site/locale present and the OG image file exists; titles and descriptions are unique; no accidental `noindex` on content pages; 404 page keeps `noindex`.
- **Structured data** — each JSON-LD block parses, has `@context`/`@type`, and the FAQPage question count equals the visible `<details>` count.
- **Links** — every local `href`/`src`/`poster` resolves; same-page and cross-page `#fragments` exist (the four dynamic menu hashes are allow-listed); no duplicate ids; every `<img>` has `alt`; no link to the retired Brasserie domain.
- **Sitemap/robots** — `site/sitemap-pages.xml` is well-formed, every URL is on the production origin, maps to a real page, matches that page's canonical and is not noindex; no file in `site/` ends in `sitemap.xml` (Wix serves those paths itself); `robots.txt` advertises `sitemap-pages.xml` and not a reserved path, and does not block all crawlers.
- **Redirect map** (`docs/redirect-map.json`, Phase 1) — every `from` is a bare path that is not a real page (a Wix redirect would shadow it), no `to` equals another `from` (Wix redirects replace, not chain), no duplicates (trailing slash counts as equal), every proposed target exists, every entry has evidence. Lint only: nothing is created on Wix.
- **JavaScript** — all 33 shipped `.js` files parse as ES modules.
- **Brand** — no "Brasserie" in served HTML/CSS/JS/XML/TXT/JSON outside the vendored `site/js/wix/` layer.

Known gaps are reported as **warnings** and do not fail the run (FAQ not linked from other pages, FAQ not in the sitemap — owner decision, Phase 2/T08; a held redirect whose target page does not exist yet).

The script runs automatically in two places: the new `validate` job in `.github/workflows/pages.yml` (the `deploy` job now `needs: validate`, so a failing check stops the Pages publish) and `.github/workflows/validate.yml` (pull requests and manual runs; publishes nothing). It cannot validate Wix's runtime behaviour — routing, redirects, sitemap serving and live data — which is why production verification in §3 step 6 stays manual. `scripts/redirects.mjs verify` (read-only GETs) covers the redirect side of that for production and the old domains.

**Not changed (deliberately):** the workflow triggers, the publish target, `wix.config.json`, and `.github/workflows/deploy` (an inert example stub; its removal is T24, needs owner approval).

## 5. Rollback

The installed Wix guides and the CLI reference **do not document a rollback command**. What can be said:

- Releases are made from the files in `site/`; Git holds every previous version of those files.
- The only mechanism supported by the documentation is releasing again. Therefore the **expected rollback is**: check out the recorded known-good commit's `site/` (e.g. `git switch -c rollback-<date> <hash>` or restore `site/` from it), run `node scripts/check-site.mjs`, `npx wix preview`, then `npx wix release -c "rollback to <hash>"`. This is **UNVERIFIED** until exercised once in a safe situation; confirm in the Wix dashboard whether version history/restore exists and record the answer here.
- A file rollback does **not** revert Wix CMS content (menus, jobs, seasonal switch), Forms, events, or dashboard settings. Those have no file artifact; capture before/after values before changing them.
- GitHub Pages (if retained) rolls back by pushing a revert commit to `main`, which republishes automatically.

## 6. Human actions for T02

1. Decide the role of the GitHub Pages copy (§2) and confirm whether the repository was deliberately made private.
2. In the Wix dashboard, confirm the **release/version history**: who released, when, and whether the latest local `site/` is live. Investigate the `NOT_FOUND` failure above if a release is needed again (the log excerpt is in the local, now-untracked `.wix/debug.log`; do not paste it anywhere).
3. Confirm who is authorized to run `wix release` and who holds rollback responsibility.
4. Confirm whether Wix offers restore of a previous version; update §5.
5. (Optional) In GitHub, add branch protection on `main` that requires the `Validate site` check.

## 7. Release log

| Date | Commit released | Released by | Wix comment | Verified on production | Notes |
|---|---|---|---|---|---|
| 2026-10-15 | working tree on top of `0358c66` (uncommitted; rollback = restore `site/` from `0358c66`) | Claude Code, on the owner's instruction | "Move sitemap to /sitemap-pages.xml (Wix reserves *sitemap.xml); add FAQ to sitemap" | Yes: `/sitemap-pages.xml` 200 `application/xml`, 9 URLs all 200 with no robots header; HTML pages byte-identical to `site/`; 5 redirects verified; old `/sitemap.xml` still 404 (expected) | First release under this process. A preview was run first (`.wix/topology.json` now has a `preview` entry). Live `robots.txt` not yet updated (owner step). |
| 2026-12-13 | working tree on top of `603a81d` (uncommitted; rollback = restore `site/` from `603a81d`) | Claude Code, on the owner's instruction | "Add 2027 seasonal date pages and links on What's On" | Yes: pages, sitemap and stylesheet match `site/` apart from the script Wix injects; `/pre-theatre.html` 404 | `pre-theatre.html`, its sitemap entry and its What's On link were held back from this release and restored locally afterwards. |
| 2026-12-17 | `0e3d5c6` | Claude Code, on the owner's instruction | "Pre-theatre page: hero booking widget, SEO/GEO, home badge and clickable tree" | Yes: `/pre-theatre.html` and `/` serve the new markup (differ from `site/` only by the script Wix injects); stylesheet byte-identical; sitemap lists `/pre-theatre.html` | Released via `npx -y @wix/cli@latest release` (no local install). `/llms.txt` on production is a Wix-generated file, not ours. Rollback = restore `site/` from `47a25fe`. |
| 2026-12-18 | the commit that adds this row (rollback = restore `site/` from `38d1f42`) | Claude Code, on the owner's instruction | "GEO: menus in HTML, lunch prix fixe wording, restaurant markup" | Yes: home, menus, Christmas, FAQ, contact, What's On and Easter match `site/` apart from the script Wix injects; `/llms.txt` serves our text (pasted in the dashboard by the owner) | Also created two 301 redirects from past `/event-details/…` links to `/whats-on.html`. |
| 2026-12-22 | the commit that adds this row (rollback = restore `site/` from `e4bb171`) | Claude Code, on the owner's instruction | "Christmas Day open all day push: bar, hero stamp, christmas page box"; then "Christmas Day: switch to new OpenTable experience link" | Yes: `/`, `/christmas.html`, `assets/js/main.js` and `assets/css/style.css` serve the new markup; old experience `890117` absent, `890122` present. Preview skipped on the owner's instruction; not checked in a browser | Two releases the same day via `npx -y @wix/cli@latest release`. Christmas Day push (floating bar, home stamp and line, Christmas page box) self-expires after 25 Dec 2026 (London) via `html.xd-on` in `main.js`; no removal needed. Menu PDF vs CMS differences still open. |
| 2026-12-23 | the commit that adds this row (rollback = restore `site/` from `d71f0c9`) | Claude Code, on the owner's instruction | "Christmas Day CTA wording: We're open all day on Christmas Day. Book your table now!" | Verified after release, see commit message. | Floating bar and home hero line reworded; still self-expires after 25 Dec 2026 (London). |
| 2026-12-23 | the commit that adds this row (rollback = restore `site/` from the previous commit) | Claude Code, on the owner's instruction | "What's On: Christmas event card to the Christmas Day OpenTable experience, NYE card to experience 891083" | See verification in the release message. | `upcoming.js` picks the booking link by event title (Christmas/festive, New Year/NYE); other events keep the general link. |
| 2026-12-26 | the commit that adds this row (rollback = restore `site/` from `2d4bd98`, then re-apply the Christmas wind-down edits in this commit) | Claude Code, on the owner's instruction | "New Year's Eve: disco ball, NYE page, NYE badge and booking buttons" | Yes: home, NYE page, What's On, pre-theatre and menus serve the new files; scroll, transition, Back/Forward and refresh checked on production in headless Chrome (desktop and phone sizes). Not checked: Safari, a real phone, the OpenTable widget (OpenTable blocks the automated browser). Preview skipped on the owner's instruction | New `new-years-eve.html`, `assets/js/nye.js`, `assets/css/nye.css`. Switches itself off after 31 Dec 2026 (London); the NYE page then redirects to What's On. Brunch, lunch and dinner buttons on the homepage keep the normal booking link. Also commits the Christmas wind-down edits that were already live. |
| 2026-12-26 | the commit that adds this row (rollback = restore `site/` from `7ec180f`) | Claude Code, on the owner's instruction | "Sunday roast and pre-theatre buttons back to normal booking" | Verified after release. | `nye.js` leaves Sunday roast (home, What's On) and pre-theatre (What's On, pre-theatre page content) on their usual links; site-wide header, menu and footer buttons still go to NYE. |
| 2026-12-26 | the commit that adds this row (rollback = restore `site/` from `e62e0dd`) | Claude Code, on the owner's instruction | "New Year's Eve page: set menu drop-downs, price and details" | Yes: `nye.css` and `nye.js` byte-identical, `/new-years-eve.html` matches apart from the script Wix injects; drop-downs, booking link and disco-ball transition checked on production in headless Chrome (desktop and phone sizes). Preview run first. Not checked: a real phone | The set menu is written into `new-years-eve.html`, not the CMS; edit it there. |
| 2026-12-26 | the commit that adds this row (rollback = restore `site/` from `631fa98`) | Claude Code, on the owner's instruction | "New Year's Eve booking links: switch to OpenTable experience 892489" | Yes: every page opened on production in headless Chrome, no link to the old experience `891083`; `nye.js` and `upcoming.js` byte-identical. Preview skipped (link change only). Not checked: the OpenTable page itself | The link is set in `nye.js`, `upcoming.js` and `new-years-eve.html`; `whats-on.html` is written by the prerender script. |
| 2026-12-27 | the commit that adds this row (rollback = restore `site/` from `786d7c5`) | Claude Code, on the owner's instruction | "Disco ball: tap me label" | Yes: `nye.css` and `nye.js` byte-identical; label, scroll fade, disco-ball transition and Back checked on production in headless Chrome (desktop and phone sizes). Preview run first. Not checked: Safari, a real phone | The label is part of the ball's link, added in `nye.js`; it switches off with the rest of the New Year's Eve feature. |
| 2026-12-27 | the commit that adds this row (rollback = restore `site/` from `0668d88`) | Claude Code, on the owner's instruction | "Booking buttons back to normal booking; NYE only on NYE items" | Header, phone menu and all visible booking links checked on production, desktop Chrome and phone-size WebKit, 16 pages; `nye.js` and `upcoming.js` compared with `site/`. Preview tested first. Not checked: a completed booking, a real phone | Customers reported booking links not working: `nye.js` was sending general booking buttons to the New Year's Eve experience. That block is removed; the NYE page, event card and badge keep the NYE link. Wix serves its own page at `/404.html` (already so before this release). |
| 2026-12-29 | the commit that adds this row (rollback = restore `site/` from `eaa0e55`) | Claude Code, on the owner's instruction | "New Year's Eve menu: burrata starter now fresh mozzarella" | Yes: `/new-years-eve.html` shows the new dish and matches `site/` apart from the script Wix injects. Preview skipped (text change only). Not checked in a browser | Only the New Year's Eve set menu changed; burrata on the main and Christmas menus is untouched. |
| 2026-12-31 | the commit that adds this row (rollback = restore `site/` from `1f1a69d`) | Claude Code, on the owner's instruction | "New Year's Eve page: add children's menu" | Yes: `/new-years-eve.html` matches `site/` apart from the script Wix injects; children's drop-down opened on production in headless Chrome (desktop and phone sizes). Preview skipped (tested locally first). Not checked: a real phone, the OpenTable experience | Children's menu (£30, aged 10 and under) is written into `new-years-eve.html`, not the CMS. |
