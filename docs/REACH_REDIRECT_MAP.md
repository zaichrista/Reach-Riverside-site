# The Reach Riverside — legacy URL redirect map (Phase 1: T06)

Written **15 October 2026**. Machine-readable source: [`redirect-map.json`](redirect-map.json). Tooling: `scripts/redirects.mjs`. **The five *propose* rules were created on the live site on 15 Oct 2026 (09:08 UTC) after the owner approved them** (the four *hold* entries remain undecided). Creating redirects takes effect immediately, with no publish step. List Redirects was empty beforehand; Bulk Create returned 5 successes, 0 failures.

| Rule id (for rollback) | From → To |
|---|---|
| `36db3636-27be-4d73-9573-fe13f58dd7b2` | `/about` → `/about.html` |
| `223121c5-a1a3-415b-8d94-209b0714f156` | `/contact` → `/contact.html` |
| `71029564-08be-4753-bdd8-7b4b9853a29b` | `/menus` → `/menus.html` |
| `c6592046-6f12-42f3-9361-3c7a57dddb68` | `/mediterranean` → `/menus.html` |
| `de551903-66b4-4701-8f63-ba8d2c4b9a1f` | `/reservations` → `/contact.html` |

`node scripts/redirects.mjs verify --mode after` passed: each rule is a 301 to a 200 page; from the old domains it takes 1 hop (apex) or 2 hops (www); held/none paths and controls remain true 404s. Query strings **are** carried across (observed). Rollback: `DELETE https://www.wixapis.com/seo-redirects-service/v1/redirects/{id}` per rule, or Bulk Delete with these ids.

## 1. Why this is needed

The old domain (`thereachbrasserie.com`, www and apex) already 301-redirects every path to the same path on production. Old URLs that do not exist on the new site therefore end at a production 404. Re-observed 15 Oct 2026 for all five proposed paths below (`301 > 404`).

The old site was a **Wix Editor site**, not the current static site, so its URLs were not `.html` pages. The audit's lone evidence was one indexed `/about`. Better evidence now exists: the Internet Archive's copy of the old site map (29 Jan 2026) and page captures (May 2026).

## 2. Evidence used and its limits

| Source | What it gave | Limit |
|---|---|---|
| Wayback Machine CDX index for `thereachbrasserie.com` | 39 archived URLs; the Jan 2026 `pages-sitemap.xml` lists 9 pages | Archive only; says nothing about what Google indexed or who links to what |
| Wayback page captures (May 2026) | Titles and purpose of each page | Content, not traffic |
| Repository history | Only the current site's own pages (`about.html` etc.) exist since 1 Oct 2026; no older route structure | — |
| Audit A03 | One indexed old-domain `/about` | Could not be re-verified: `/about` is **not** in the archived sitemap or CDX; it may predate or postdate the capture |
| **Not available** | Search Console (not connected), backlink data, Business Profile links, Resos/social bios | Owner/access dependent. Nothing here is a traffic-ranked list. |

## 3. The map

**Propose** = recommended for a first, small rollout once approved. **Hold** = target needs an owner decision. **None** = deliberately a genuine 404.

| Old path | Target | Status | Reason |
|---|---|---|---|
| `/about` | `/about.html` | propose | Audit A03; production `/about` is 404 |
| `/contact` | `/contact.html` | propose | Clean-URL twin; production 404. No evidence anyone links to it, but zero collision risk |
| `/menus` | `/menus.html` | propose | Same |
| `/mediterranean` | `/menus.html` | propose | Old food/menu page, in the archived sitemap |
| `/reservations` | `/contact.html` | propose, **needs owner confirm** | Old booking page, in the archived sitemap. No on-site booking page exists now; Contact has the Book button, phone and hours. A judgement call |
| `/gallery` | `/` | hold | Old gallery page; the new homepage has a photo reel but no gallery page. Weak match |
| `/experiences` | `/whats-on.html` | hold | Old dated "Arabian Night" event page; no equivalent event now |
| `/projects-7` | `/` | hold | Old "Zack's Bar — coming soon" page; nothing equivalent |
| `/general-5` | `/privacy.html` | hold | Old privacy policy page; target does not exist until T11 publishes an approved notice |
| `/reservation`, `/reservation-details`, `/experience-details` | — | none | Transactional booking-flow / event-template pages; no content to forward |
| `/portfolio-collections/my-portfolio/*` (13 items: Coffee, Wines, Octopus, Event\|Catering …) | — | none | Template portfolio items; leave 404. No group redirect without approval |
| `/_files/ugd/*.pdf` (7 files) | — | none | Probably old menu PDFs; their content could not be identified (archive truncated 5 of 7) and it is unknown whether the platform lets a redirect shadow `/_files/`. Revisit with Search Console data |

Deliberately **not** proposed: any catch-all or homepage redirect for unknown URLs (they must stay true 404s); clean-URL twins for pages with no evidence of old links (`/private-dining`, `/whats-on`, `/christmas`, `/careers`, `/faq`); group redirects.

## 4. Behaviour of the Wix redirect feature (from the recipe, read in full)

- Always a **301**; **live immediately**; **overrides a real page at the same path** (the lint blocks any `from` that is a real file in `site/`).
- Redirects **do not chain, they replace**: creating `A → B` deletes an existing `B → C`. The lint blocks this inside the map, and the plan requires a fresh List Redirects (currently empty) immediately before any write.
- `from` cannot be `/`; paths differing only by a trailing slash are the same.
- The `from` is a path, so one rule covers the production host and the old domains. For old-domain visitors the route is `old domain → 301 → production /about → 301 → /about.html` (two hops).
- Query strings are carried across to the target (observed after the rollout).
- Bulk create is not atomic; check each item's result. There is no update method (delete and recreate).

## 5. How the rollout was run (and how to repeat or roll back)

```
node scripts/redirects.mjs check                    # lints the map against site/ (also run by check-site.mjs)
node scripts/redirects.mjs verify --mode before     # baseline: all proposed paths 404 now, holds stay 404
node scripts/redirects.mjs plan                     # prints the exact List + Bulk Create requests; sends nothing
# ... authorized: run the printed List Redirects, compare, then the one Bulk Create ...
node scripts/redirects.mjs verify --mode after      # 301 first hop, ends 200 on the target, <=3 hops from old domains,
                                                    # held/none paths and control URLs still true 404s
```

After the rollout, re-check Search Console for crawl errors on the old URLs over the following weeks (T27). To roll back, delete the rules by id (`DELETE /redirects/{id}` or Bulk Delete) and rerun `verify --mode before`.

## 6. Verification performed in this phase

- `redirects.mjs check`: map valid (5 propose, 4 hold, 5 none; one expected warning for the held `/privacy.html` target).
- Validator fault injection: 9 map faults rejected, each for its intended reason (real-page shadowing, replace-not-chain, duplicate via trailing slash, missing target, root `from`, self-redirect, query in `from`, missing evidence, wildcard on an active entry).
- Verifier tested against a local mock server: correct rollout passes; loops, 302 instead of 301, wrong target, homepage catch-all and a held path wrongly redirected each fail.
- Live baseline against production and both old domains: every proposed path is 404 today (`301 > 404` from the old domains); controls are true 404s.

## 7. Decisions needed from the owner

1. Approve the five **propose** rules (especially `/reservations → /contact.html`), then authorize creating them.
2. Choose targets or "leave 404" for the four **hold** entries.
3. Supply Search Console exports (old domain `thereachbrasserie.com` if the property exists, and the new one) so the map can be ranked by real impressions before widening it.
4. Identify the seven old `/_files/ugd/` PDFs if they were menus anyone still links to.
