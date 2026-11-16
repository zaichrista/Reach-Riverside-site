#!/usr/bin/env node
// Legacy-URL redirect map tooling (T06). No dependencies, never writes to Wix.
//
//   node scripts/redirects.mjs check                  lint docs/redirect-map.json against ./site (offline)
//   node scripts/redirects.mjs plan                   print the exact Wix requests for the approved rollout (offline)
//   node scripts/redirects.mjs verify [--mode before|after] [--base URL] [--skip-old-domains]
//                                                     read-only GETs; before = nothing redirects yet, after = rules live
//
// Rules come from the Wix "Manage URL Redirects" recipe (read 15 Oct 2026):
//  - a redirect is a 301 and takes precedence over a real page at the same path;
//  - redirects replace rather than chain: creating A->B deletes an existing B->C;
//  - paths differing only by a trailing slash count as equal;
//  - from cannot be the site root.

import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "site");
const MAP_FILE = join(ROOT, "docs", "redirect-map.json");
const STATUSES = new Set(["propose", "hold", "none"]);

const norm = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const isPattern = (p) => p.includes("*");

export function loadMap(file = MAP_FILE) {
  return JSON.parse(readFileSync(file, "utf8"));
}

// Which file would the static host serve for this path? (null = none)
function servedFile(path, siteDir) {
  const clean = path.split("?")[0];
  const candidate = clean === "/" ? join(siteDir, "index.html") : join(siteDir, clean);
  return existsSync(candidate) && statSync(candidate).isFile() ? candidate : null;
}

export function validateMap(map, siteDir = SITE) {
  const errors = [];
  const warnings = [];
  const rows = map.redirects ?? [];
  if (!Array.isArray(rows) || !rows.length) errors.push("redirect map: no redirects array");
  if (!/^https:\/\/[^/]+$/.test(map.origin ?? "")) errors.push("redirect map: origin must be an https origin without a path");

  const seenFrom = new Map();
  for (const [i, r] of rows.entries()) {
    const at = `redirect map[${i}] ${r.from ?? "(no from)"}`;
    if (typeof r.from !== "string" || !r.from.startsWith("/")) { errors.push(`${at}: from must start with "/"`); continue; }
    if (/[?#\s]/.test(r.from)) errors.push(`${at}: from must be a bare path (no query, fragment or spaces)`);
    if (r.from === "/") errors.push(`${at}: from cannot be the site root (Wix rejects it)`);
    if (!STATUSES.has(r.status)) errors.push(`${at}: status must be one of ${[...STATUSES].join(", ")}`);
    if (!r.evidence) errors.push(`${at}: every entry needs an evidence note`);
    if (r.status === "none") {
      if (r.to !== null) errors.push(`${at}: status "none" must have "to": null`);
    } else {
      if (typeof r.to !== "string" || !r.to.startsWith("/")) { errors.push(`${at}: to must be a site-relative path starting with "/"`); continue; }
      if (/[?\s]/.test(r.to)) errors.push(`${at}: to must not contain a query or spaces`);
      if (isPattern(r.from)) errors.push(`${at}: wildcard from is only allowed on status "none" entries`);
      if (norm(r.to.split("#")[0]) === norm(r.from)) errors.push(`${at}: redirects to itself`);
      const target = servedFile(r.to.split("#")[0], siteDir);
      if (!target) {
        (r.status === "propose" ? errors : warnings).push(`${at}: target ${r.to} is not a file in site/${r.status === "hold" ? " (acceptable only while the entry stays on hold)" : ""}`);
      }
    }
    if (!isPattern(r.from)) {
      const key = norm(r.from);
      if (seenFrom.has(key)) errors.push(`${at}: duplicate from (also entry ${seenFrom.get(key)}; trailing slashes count as equal)`);
      seenFrom.set(key, i);
      // A redirect shadows a real page at the same path (recipe). Never allow it.
      if (servedFile(r.from, siteDir)) errors.push(`${at}: site/ serves a real file at this path; a redirect would make the page unreachable`);
    }
  }

  // Redirects replace, they do not chain: an existing A->B is DELETED when B->C is created.
  const active = rows.filter((r) => r.status !== "none" && typeof r.to === "string" && !isPattern(r.from));
  const fromSet = new Map(active.map((r) => [norm(r.from), r]));
  for (const r of active) {
    const hit = fromSet.get(norm(r.to.split("#")[0]));
    if (hit && hit !== r) errors.push(`redirect map: ${r.from} -> ${r.to} would delete the redirect ${hit.from} -> ${hit.to} (Wix redirects replace, not chain)`);
  }
  return { errors, warnings };
}

// ------------------------------------------------------------------ plan
function plan(map) {
  const chosen = map.redirects.filter((r) => r.status === "propose");
  const body = { redirects: chosen.map((r) => ({ from: r.from, to: r.to })), returnFullEntity: true };
  const lines = [
    "PLAN ONLY. Nothing below has been sent. Creating redirects changes the LIVE site immediately (no publish step) and needs explicit owner authorization.",
    "",
    "Source: Wix 'Manage URL Redirects on a Wix Site' recipe (https://dev.wix.com/docs/api-reference/business-management/seo/redirects/skills/manage-url-redirects-on-a-wix-site).",
    "",
    "1. GET https://www.wixapis.com/seo-redirects-service/v1/redirects      (List Redirects: read every existing rule)",
    "   STOP and report, do not write, if any existing redirect's `from` equals one of the new `from` (create fails with FROM_URL_EXISTS)",
    "   or equals one of the new `to` values (that existing redirect would be silently DELETED). Trailing slashes count as equal.",
    `2. POST https://www.wixapis.com/seo-redirects-service/v1/bulk/redirects/create     (${chosen.length} item(s), limit is 100 per call)`,
    "   Content-Type: application/json",
    JSON.stringify(body, null, 2),
    "3. Read every results[].itemMetadata (match by originalIndex). bulkActionMetadata.undetailedFailures must be 0, otherwise List Redirects to find out.",
    "   Do not retry with a changed shape or forceReplace.",
    "4. Run: node scripts/redirects.mjs verify --mode after",
    "",
    "Needs owner confirmation of the target before step 2: " + (chosen.filter((r) => r.needsOwner).map((r) => r.from).join(", ") || "none"),
    "Held back (not in the request): " + (map.redirects.filter((r) => r.status === "hold").map((r) => r.from).join(", ") || "none"),
    "Rollback: DELETE /redirects/{redirectId} per rule, or POST /bulk/redirects/delete with the ids from step 3 (a redirect deletion takes effect immediately).",
  ];
  return lines.join("\n");
}

// ------------------------------------------------------------------ verify (read-only)
const UA = "reach-redirect-verify/1.0 (read-only)";
async function hop(url) {
  const res = await fetch(url, { redirect: "manual", headers: { "user-agent": UA }, signal: AbortSignal.timeout(20000) });
  const location = res.headers.get("location");
  await res.arrayBuffer().catch(() => {});
  return { status: res.status, location: location ? new URL(location, url).href : null };
}

async function follow(url, max = 6) {
  const chain = [];
  const seen = new Set();
  let cur = url;
  for (let i = 0; i <= max; i++) {
    if (seen.has(cur)) return { chain, loop: true };
    seen.add(cur);
    const h = await hop(cur);
    chain.push({ url: cur, ...h });
    if (!h.location || h.status < 300 || h.status > 399) return { chain, loop: false };
    cur = h.location;
  }
  return { chain, loop: false, tooLong: true };
}

async function verify(map, { mode, base, oldDomains }) {
  const fails = [];
  const infos = [];
  const row = (ok, label, detail) => console.log(`${ok ? "ok  " : "FAIL"} ${label}${detail ? `  ${detail}` : ""}`);
  const expect = (ok, label, detail) => { row(ok, label, detail); if (!ok) fails.push(label); };

  for (const r of map.redirects) {
    if (isPattern(r.from)) continue;
    const url = base + r.from;
    const { chain, loop } = await follow(url);
    const first = chain[0];
    if (r.status === "propose" && mode === "after") {
      const dest = base + r.to;
      const last = chain[chain.length - 1];
      expect(
        !loop && first.status === 301 && last.status === 200 && norm(new URL(last.url).pathname + new URL(last.url).search) === norm(new URL(dest).pathname),
        `${r.from} -> ${r.to}`,
        `${chain.map((c) => c.status).join(" > ")}${loop ? " LOOP" : ""}`,
      );
    } else {
      // before the rollout, held and "none" paths must stay genuine 404s (no blanket/homepage redirects)
      expect(first.status === 404, `${r.from} stays 404${r.status === "propose" ? " (before rollout)" : ` (${r.status})`}`, `got ${first.status}`);
    }
  }
  for (const c of map.controls404 ?? []) {
    const h = await hop(base + c);
    expect(h.status === 404, `control ${c} is a true 404`, `got ${h.status}${h.location ? ` -> ${h.location}` : ""}`);
  }
  if (mode === "after") {
    const sample = map.redirects.find((r) => r.status === "propose");
    if (sample) {
      const h = await hop(`${base}${sample.from}?utm_source=verify`);
      infos.push(`query string on ${sample.from}: Location = ${h.location} (${h.location?.includes("utm_source=verify") ? "query preserved" : "query NOT preserved"}; Wix documents neither behaviour)`);
    }
  }
  if (oldDomains) {
    for (const origin of map.oldOrigins ?? []) {
      for (const r of map.redirects.filter((x) => x.status === "propose")) {
        const { chain, loop } = await follow(origin + r.from);
        const last = chain[chain.length - 1];
        const hops = chain.length - 1;
        if (mode === "after") {
          expect(!loop && last.status === 200 && new URL(last.url).pathname === norm(r.to) && hops <= 3, `${origin}${r.from}`, `${chain.map((c) => c.status).join(" > ")} (${hops} hop(s))`);
        } else {
          expect(!loop && last.status === 404 && new URL(last.url).host === new URL(map.origin).host, `${origin}${r.from} ends at production 404 (before rollout)`, chain.map((c) => c.status).join(" > "));
        }
      }
    }
  }
  for (const i of infos) console.log(`info ${i}`);
  return fails;
}

// ------------------------------------------------------------------ cli
async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const opt = (name, dflt) => { const i = rest.indexOf(name); return i === -1 ? dflt : rest[i + 1]; };
  const map = loadMap();
  const { errors, warnings } = validateMap(map);
  for (const w of warnings) console.log(`WARN ${w}`);
  if (cmd === "check") {
    if (errors.length) { console.error(errors.map((e) => `ERROR ${e}`).join("\n")); process.exit(1); }
    const n = (s) => map.redirects.filter((r) => r.status === s).length;
    console.log(`redirect map ok: ${n("propose")} propose, ${n("hold")} hold, ${n("none")} none`);
  } else if (cmd === "plan") {
    if (errors.length) { console.error(errors.map((e) => `ERROR ${e}`).join("\n")); process.exit(1); }
    console.log(plan(map));
  } else if (cmd === "verify") {
    if (errors.length) { console.error(errors.map((e) => `ERROR ${e}`).join("\n")); process.exit(1); }
    const mode = opt("--mode", "before");
    if (!["before", "after"].includes(mode)) { console.error("--mode must be before or after"); process.exit(2); }
    const base = (opt("--base", map.origin)).replace(/\/$/, "");
    const oldDomains = !rest.includes("--skip-old-domains") && base === map.origin;
    console.log(`verify (${mode}) against ${base}${oldDomains ? " + old domains" : ""}; read-only GET requests`);
    const fails = await verify(map, { mode, base, oldDomains });
    if (fails.length) { console.error(`\n${fails.length} mismatch(es)`); process.exit(1); }
    console.log("\nAll redirect checks as expected.");
  } else {
    console.error("usage: redirects.mjs check | plan | verify [--mode before|after] [--base URL] [--skip-old-domains]");
    process.exit(2);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
