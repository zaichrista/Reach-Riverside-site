# The Reach Riverside — sitemap, robots, error pages and alternate hosts (Phase 1: T05, T07)

Written **15 October 2026**. Everything here was learned from read-only requests to the public site, the Wix documentation read in this session, and three read-only authenticated Wix calls (listed in §2). **Nothing was released, previewed, committed, pushed, or changed on Wix** (no redirects, robots, SEO settings or Search Console actions).

## 1. What changed in the working tree

| Path | Change |
|---|---|
| `site/sitemap.xml` → `site/sitemap-pages.xml` | Same eight URLs, same content, new name (see §3). Not yet live anywhere. |
| `site/robots.txt` | `Sitemap:` line now points at `…/sitemap-pages.xml`. Wix does not serve this file (§2), so this only matters for hosts that do (the GitHub Pages copy, if it is revived). |
| `scripts/check-site.mjs` | Fails if `site/` contains any file whose name ends in `sitemap.xml`; checks the new sitemap, that `robots.txt` advertises it and does not advertise a reserved path; lints the redirect map. |
| `scripts/redirects.mjs`, `docs/redirect-map.json`, `docs/REACH_REDIRECT_MAP.md` | T06 tooling and map. See `REACH_REDIRECT_MAP.md`. |

`site/*.html`, CSS and JS are **unchanged**.

## 2. Observed facts (15 October 2026)

| # | Observation | Evidence |
|---|---|---|
| 1 | Production `/sitemap.xml` is still **404**. | `GET https://www.thereachriverside.com/sitemap.xml` |
| 2 | Wix answers **any path ending in `sitemap.xml`** itself, with its own 2.2 KB 404, different from the 5.4 KB generic 404. Confirmed on `/sitemap.xml`, `/pages-sitemap.xml`, `/foo-sitemap.xml`, `/xsitemap.xml`. Paths such as `/sitemap-pages.xml`, `/sitemap-index.xml`, `/sitemap1.xml` are **not** claimed. | Read-only GETs. This is **broader** than the docs, which reserve `/sitemap.xml` and `*-sitemap.xml` (Wix "About Sitemaps in the Astro Integration"). |
| 3 | The `robots.txt` Wix serves is the **dashboard-managed default** (`default: true`), not `site/robots.txt`. It allows `/`, has no `Disallow: /` for general crawlers, and advertises `…/sitemap.xml` (404). | Live `GET /robots.txt` and `GET https://www.wixapis.com/promote-seo-robots-server/v2/robots?subdomain=www` (schema URL from the docs) |
| 4 | **No site-wide noindex.** The site's SEO tags contain empty `description`, `fb_admins_meta_tag`, `keywords` entries and no `robots` tag. No sampled live page has a robots meta or `X-Robots-Tag` header (/, menus, about, faq, careers). | `GET https://www.wixapis.com/seo-metatags-server/v1/site-seo-tags`; response headers and HTML |
| 5 | The site has **no URL redirects configured**. | `GET https://www.wixapis.com/seo-redirects-service/v1/redirects` → `{"redirects":[]}` |
| 6 | **Google Search Console is not connected** to the Wix site (`NOT_CONNECTED`; readiness `NOT_READY` / `SITE_OWNER_NOT_VERIFIED`). | `GET /gsc/connection/v1/connection`, `GET /gsc/v1/site-readiness` |
| 7 | Wix documents that the upload accepts `xml` and `txt` and that it "serves your files unchanged". It says nothing about custom error pages or clean (extensionless) URLs. | Wix "What You Can Upload" |
| 8 | The platform's `/_wix/pages.json` page registry (which feeds the generated sitemap on Astro projects) is **404** here. | `GET /_wix/pages.json` |
| 9 | **The Wix CLI session was still valid**: a read token could be minted on 15 Oct. Phase 0 owner action 1 (end the CLI session and revoke the exposed credentials) is therefore not evidently complete. No token value was printed, stored or logged. | `npx @wix/cli token` returned a token (length checked only) |

Docs inconsistency to note: for two of the read methods the Wix page's schema URL differs from its own curl example (`promote-seo-robots-server` vs `promote-seo-txt-file-server`; `seo-metatags-server/v1` vs `promote/seo/v1`). The schema URLs were used and returned 200. Any future write should be re-confirmed from the page first.

## 3. T05 — sitemap and robots

### What is established and what is not

- **Established:** the sitemap URL advertised by the live robots file is served by a Wix handler that returns 404, and an uploaded `sitemap.xml` can never replace it. Editing `site/sitemap.xml` or redeploying it cannot fix production.
- **Not established:** *why* Wix's own handler returns 404. Two documented possibilities fit the evidence: (a) the static project has no page registry, so Wix's generator has nothing to list; (b) the dashboard's site indexability switch is off (Wix documents this causes a sitemap 404). Fact 4 (no noindex tag anywhere readable) argues mildly against (b) but the switch itself is not readable through any API found. **Owner can settle this in seconds:** Wix dashboard → SEO & GEO → SEO Settings → confirm search engines are allowed to index the site.
- The URLs themselves are indexable regardless: pages carry self-canonicals and no noindex, and the robots policy allows crawling. The missing sitemap is a discovery defect, not an indexing block.

### Chosen approach (smallest supported change)

Serve the sitemap as an ordinary uploaded file at a **non-reserved path: `/sitemap-pages.xml`** (the file now in `site/`). Wix says it serves `xml` uploads unchanged and that a sitemap at a path "that doesn't end in `-sitemap.xml`, such as `/sitemap-index.xml`" is the supported way to add one; Fact 2 shows the real rule is stricter, so the name was chosen to avoid any `sitemap.xml` suffix. `lastmod` is deliberately omitted (no meaningful per-page dates are recorded).

**FAQ is in the sitemap** (owner decision 15 Oct 2026: keep the page, as a small footer link only — the footer link itself is Phase 2/T08). Its content is still unreviewed (fact register §8).

**Proven on a Wix preview (15 Oct 2026), not yet on production.** A preview (`https://14x1ij-instant-jmqpxxquacnn-blessingsholdings-1411.wix-site-host.com`, separate from production) served `/sitemap-pages.xml` as HTTP 200, `application/xml`, 739 bytes, well-formed, 9 URLs. The FAQ page was added to the sitemap at the owner's request on the same day. Production still returns 404 until a release. Original caveat: No XML file has ever been uploaded to this site, so "served with an XML content type at that path" is documented, not observed. The exact acceptance test is in §6. If it fails, the fallbacks are, in order: a different non-reserved name; asking Wix (see §5); submitting URLs through Search Console URL inspection. **No release or preview was run in this phase** because both upload files to Wix and need your explicit go-ahead.

### Two owner/authorized steps after the file is live (neither done)

1. **Tell crawlers about it.** The live `robots.txt` is managed in the dashboard (SEO Tools → Robots.txt Editor), and the file in `site/` is ignored by Wix. Add a second line, keeping every existing rule:

   ```
   Sitemap: https://www.thereachriverside.com/sitemap-pages.xml
   ```

   Wix API equivalent, from the "Update Robots Txt" page: `PUT https://www.wixapis.com/promote-seo-robots-server/v2/robots` with `{"robotsTxt":{"content":"<current content + the line above>","default":false,"subdomain":"www"}}`. `content` replaces the **whole** file, so start from the current API content in §2 fact 3. Setting `default:false` takes the file off Wix's auto-managed default (platform-added lines such as the AdsBot and lightbox rules appear in the served file but not in the API `content`; confirm after the change that they remain). Do this only with authorization. Rollback: `PUT` the previous content, or `default:true` with no `content`.
2. **Submit it in Google Search Console.** The site is not connected (fact 6). The owner connects it in the dashboard (Wix recipe: single-use Google authorization in the owner's browser), then adds `https://www.thereachriverside.com/sitemap-pages.xml` under Sitemaps. The Wix `submit-sitemap` API submits Wix's own generated sitemap, not this file, so use the Search Console UI for ours.

## 4. T07 — error pages, duplicate home URL, alternate hosts

| Topic | Finding | Decision in this phase |
|---|---|---|
| **Branded 404** | Wix serves its own error document for missing URLs (true HTTP 404, no soft-404 fallback) and for `/404.html` itself (HTTP 200, `noindex, follow`, 1.9 KB), so `site/404.html` is **never shown on production**. No supported mechanism for custom error pages on a static upload was found in the Wix docs. | No code change. File kept for the GitHub Pages copy. Do **not** try to fake a 404 with a catch-all redirect to the home page: that is exactly what `redirects.mjs verify` fails on. A redacted report to Wix is offered in §5. |
| **`/` vs `/index.html`** | Both serve the home page (200, identical); both carry canonical `…/`. Internal links use `index.html` (2 per page across 9 pages). | **Deferred to Phase 2 / T08**, which edits the same nav/footer lines on every page. Doing it now would touch every deployed page twice. When done, `href="./"` resolves to `/` on Wix and to the project root on a Pages base, so it will not depend on the Pages decision. |
| **404 page on a project-path host** | `site/404.html` uses root-relative `/…` paths, which would miss the Pages project base (`/Reach-Riverside-site/`). | **Not changed.** The Pages copy currently returns GitHub's "Site not found" and its future is an open owner decision (`RELEASE_PROCESS.md` §2). Revisit only if the mirror is kept. |
| **Wix alternate host** (`…wix-site-host.com`) | Public, fully crawlable (own auto-generated robots, no noindex/`X-Robots-Tag`), serves identical pages whose canonical is the production URL. `/sitemap.xml` is also 404 there. | No change. Canonicals already point to production. A noindex or robots block cannot be applied to one host here without also reaching production (same files), so none was added. Fix would be a host-level redirect/setting from Wix; none documented. |
| **Old Brasserie domains** | Domain-level 301 to the same path on production, preserved for `.html` URLs. Old clean URLs end at a production 404 (A03). | Handled by T06 (`REACH_REDIRECT_MAP.md`). No DNS change. |
| **HTTP / apex** | `http://www…` and apex → one 301 to `https://www…`. | Works; no change. |

## 5. Optional: relay to Wix (not sent)

Per the installed feedback guide, a redacted report can be sent to Wix **only after an explicit yes**. Proposed content, with no tokens or account data: *"On a Wix-managed static (non-Astro) headless project, `/sitemap.xml` returns the platform's 404 and any path ending in `sitemap.xml` (e.g. `/xsitemap.xml`) is intercepted, which is broader than the documented `*-sitemap.xml` reservation; uploaded `robots.txt` and `404.html` are also shadowed by platform output. The docs do not say how a static project is meant to serve a sitemap or a custom error page."* **Owner answer 15 Oct 2026: do not send.** Nothing was sent.

## 6. Acceptance tests (run only after an authorized preview/release)

```
# the file is served as XML, 200, on the customer domain
curl -sSI https://www.thereachriverside.com/sitemap-pages.xml          # 200, content-type contains xml
curl -sS  https://www.thereachriverside.com/sitemap-pages.xml | python3 -c 'import sys,xml.etree.ElementTree as E;r=E.fromstring(sys.stdin.read());print(len(r),"urls")'
# every listed URL returns 200 with no robots header
for u in $(curl -sS https://www.thereachriverside.com/sitemap-pages.xml | grep -o '<loc>[^<]*' | sed 's/<loc>//'); do
  printf '%s ' "$u"; curl -sS -o /dev/null -D - "$u" | tr -d '\r' | grep -iE '^(HTTP|x-robots-tag)' | tr '\n' ' '; echo; done
# live robots lists it only after the dashboard/API change in §3
curl -sS https://www.thereachriverside.com/robots.txt | grep -i '^sitemap'
# nothing else changed behaviour
node scripts/redirects.mjs verify --mode before     # until redirects are authorized
```

Preview first: `npx wix preview` gives a separate URL; fetch `<preview>/sitemap-pages.xml` before releasing.

## 7. Open decisions for the owner

1. Authorize a Wix **preview** (then release) so the sitemap file can be proven.
2. Authorize the **robots.txt** addition (§3.1), or make it in the dashboard.
3. Connect **Search Console** and submit the sitemap (§3.2).
4. Confirm the dashboard **indexability** switch is on (§3).
5. Decide whether the **FAQ** page stays and goes into the sitemap.
6. Say whether to relay the **Wix feedback** (§5).
7. Finish **Phase 0 owner action 1** (end the CLI session; revoke the exposed credentials), see fact 9.
