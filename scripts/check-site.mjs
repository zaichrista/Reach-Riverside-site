#!/usr/bin/env node
// Pre-release validation for the static site in ./site. No dependencies.
//
//   node scripts/check-site.mjs
//
// Exit code 1 on any ERROR. WARN lines are known, tracked gaps (see
// docs/REACH_EXECUTION_PLAN.md) and do not fail the run. Secret findings are
// reported as file:line + rule name only; matched values are never printed.

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { loadMap, validateMap } from "./redirects.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "site");
const ORIGIN = "https://www.thereachriverside.com";
// Wix answers every path ending in "sitemap.xml" itself (observed 15 Oct 2026 on /sitemap.xml,
// /pages-sitemap.xml, /foo-sitemap.xml and /xsitemap.xml; docs/REACH_ROUTING_AND_CRAWL.md), so an
// uploaded file there is never served. The uploaded sitemap lives at a non-reserved name.
const SITEMAP_FILE = "sitemap-pages.xml";
// Menu section ids are generated in the browser from CMS section names
// (site/assets/js/menus.js); they cannot be checked statically. See audit A06.
const DYNAMIC_MENU_HASHES = new Set(["brunch", "small-plates", "signature-cocktails", "sunday-roast"]);

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const rel = (p) => relative(ROOT, p).split(sep).join("/");

// ---------------------------------------------------------------- helpers
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function trackedFiles() {
  const r = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status === 0 && r.stdout) return r.stdout.split("\0").filter(Boolean);
  warn("git unavailable: secret scan covers the working tree outside node_modules/.git instead of tracked files");
  return walk(ROOT)
    .map(rel)
    .filter((f) => !f.startsWith("node_modules/") && !f.includes("/node_modules/") && !f.startsWith(".git/"));
}

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

function attrs(tag) {
  const o = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) o[m[1].toLowerCase()] = m[2] ?? m[3];
  return o;
}

const stripNonContent = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, "");

// ---------------------------------------------------------------- 1. secrets
const SECRET_RULES = [
  ["JWT-like token", /eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}/],
  ["Wix OauthNG/IST authorization value", /(OauthNG\.JWS\.eyJ|\bIST\.eyJ)/],
  ["refresh token value", /refreshToken\\?["']?\s*[:=]\s*\\?["'][A-Za-z0-9._~+/=-]{40,}/i],
  ["private key block", /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
  ["client secret assignment", /client[_-]?secret\\?["']?\s*[:=]\s*\\?["'][A-Za-z0-9._~+/=-]{16,}\\?["']/i],
  ["secret in env-file form", /^\s*(?:export\s+)?[A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD)\s*=\s*[A-Za-z0-9._~+/=-]{16,}\s*$/m],
  ["authorization header with value", /["']?authorization["']?\s*[:=]\s*["'](?:Bearer |OauthNG|Basic )\S{20,}/i],
];
const FORBIDDEN_TRACKED = [
  [/^\.wix\/.*\.log(\..*)?$/, "Wix CLI log must not be tracked (can contain authorization headers/cookies)"],
  [/(^|\/)\.env(\.(?!example$).*)?$/, "environment file must not be tracked"],
];
const BINARY = /\.(png|jpe?g|webp|gif|ico|woff2?|ttf|otf|mp4|mov|pdf|xlsx|zip|gz|DS_Store)$/i;

function checkSecrets() {
  const files = trackedFiles();
  let scanned = 0;
  for (const f of files) {
    for (const [re, why] of FORBIDDEN_TRACKED) if (re.test(f)) err(`secrets: ${f}: ${why}`);
    if (BINARY.test(f) || f.includes("node_modules/") || f.endsWith("package-lock.json")) continue;
    const abs = join(ROOT, f);
    if (!existsSync(abs) || !statSync(abs).isFile() || statSync(abs).size > 5 * 1024 * 1024) continue;
    scanned++;
    const lines = readFileSync(abs, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const [name, re] of SECRET_RULES) if (re.test(line)) err(`secrets: ${f}:${i + 1}: possible ${name} (value not shown)`);
    });
  }
  return `${files.length} tracked files, ${scanned} text files scanned`;
}

// ---------------------------------------------------------------- 2. pages
const pages = [];
function loadPages() {
  for (const name of readdirSync(SITE).filter((n) => n.endsWith(".html")).sort()) {
    const file = join(SITE, name);
    const html = readFileSync(file, "utf8");
    const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => attrs(m[0]));
    const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => attrs(m[0]));
    const meta = (key, val) => metas.filter((a) => a[key]?.toLowerCase() === val);
    const robots = meta("name", "robots").map((a) => a.content ?? "").join(",").toLowerCase();
    pages.push({
      name,
      file,
      html,
      body: stripNonContent(html),
      titles: [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)].map((m) => decode(m[1].trim())),
      h1: [...stripNonContent(html).matchAll(/<h1\b/gi)].length,
      description: meta("name", "description").map((a) => decode(a.content ?? "")),
      canonical: links.filter((a) => a.rel?.toLowerCase() === "canonical").map((a) => a.href),
      og: Object.fromEntries(metas.filter((a) => a.property?.startsWith("og:")).map((a) => [a.property, decode(a.content ?? "")])),
      twitterCard: meta("name", "twitter:card").map((a) => a.content),
      noindex: /noindex/.test(robots),
      lang: /<html\b[^>]*\blang="([^"]+)"/i.exec(html)?.[1],
      charset: /<meta\b[^>]*charset=/i.test(html),
      viewport: metas.some((a) => a.name?.toLowerCase() === "viewport"),
    });
  }
}

const expectedCanonical = (name) => (name === "index.html" ? `${ORIGIN}/` : `${ORIGIN}/${name}`);

function checkMetadata() {
  const seenTitle = new Map();
  const seenDesc = new Map();
  for (const p of pages) {
    const at = (m) => `metadata: site/${p.name}: ${m}`;
    if (p.lang !== "en-GB") err(at(`html lang is ${p.lang ?? "missing"}, expected en-GB`));
    if (!p.charset) err(at("missing charset meta"));
    if (!p.viewport) err(at("missing viewport meta"));
    if (p.titles.length !== 1 || !p.titles[0]) err(at(`expected exactly one non-empty <title>, found ${p.titles.length}`));
    if (p.h1 !== 1) err(at(`expected exactly one <h1>, found ${p.h1}`));

    if (p.name === "404.html") {
      if (!p.noindex) err(at("error page must carry noindex"));
      continue; // intentionally has no description/canonical/OG
    }
    if (p.noindex) err(at("content page carries noindex"));
    if (p.description.length !== 1 || !p.description[0]) err(at(`expected exactly one description, found ${p.description.length}`));
    if (p.canonical.length !== 1) err(at(`expected exactly one canonical, found ${p.canonical.length}`));
    else if (p.canonical[0] !== expectedCanonical(p.name)) err(at(`canonical ${p.canonical[0]} != expected ${expectedCanonical(p.name)}`));
    for (const k of ["og:title", "og:description", "og:url", "og:image", "og:type", "og:site_name", "og:locale"]) {
      if (!p.og[k]) err(at(`missing ${k}`));
    }
    if (p.og["og:url"] && p.canonical[0] && p.og["og:url"] !== p.canonical[0]) err(at(`og:url ${p.og["og:url"]} != canonical ${p.canonical[0]}`));
    if (p.og["og:title"] && p.titles[0] && p.og["og:title"] !== p.titles[0]) warn(at("og:title differs from <title>"));
    if (p.og["og:description"] && p.description[0] && p.og["og:description"] !== p.description[0]) warn(at("og:description differs from meta description"));
    if (p.og["og:image"]) {
      if (!p.og["og:image"].startsWith(`${ORIGIN}/`)) err(at(`og:image is not on ${ORIGIN}`));
      else if (!existsSync(join(SITE, p.og["og:image"].slice(ORIGIN.length + 1)))) err(at(`og:image file not found: ${p.og["og:image"]}`));
    }
    if (!p.twitterCard.length) warn(at("no twitter:card"));
    if (p.titles[0]) (seenTitle.get(p.titles[0]) ?? seenTitle.set(p.titles[0], []).get(p.titles[0])).push(p.name);
    if (p.description[0]) (seenDesc.get(p.description[0]) ?? seenDesc.set(p.description[0], []).get(p.description[0])).push(p.name);
  }
  for (const [t, names] of seenTitle) if (names.length > 1) err(`metadata: duplicate <title> "${t}" on ${names.join(", ")}`);
  for (const [d, names] of seenDesc) if (names.length > 1) err(`metadata: duplicate description on ${names.join(", ")}`);
}

function checkJsonLd() {
  let blocks = 0;
  for (const p of pages) {
    for (const m of p.html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      blocks++;
      try {
        const data = JSON.parse(m[1]);
        if (!data["@context"] || !data["@type"]) err(`json-ld: site/${p.name}: block lacks @context/@type`);
        // FAQPage parity: every Question must have a visible <details> counterpart.
        if (data["@type"] === "FAQPage") {
          const q = data.mainEntity?.length ?? 0;
          const visible = [...p.body.matchAll(/<details\b/gi)].length;
          if (q !== visible) err(`json-ld: site/${p.name}: FAQPage has ${q} questions but ${visible} visible <details>`);
        }
      } catch (e) {
        err(`json-ld: site/${p.name}: invalid JSON (${e.message})`);
      }
    }
  }
  return `${blocks} block(s)`;
}

// ---------------------------------------------------------------- 3. links
function checkLinks() {
  const idsByPage = new Map();
  for (const p of pages) {
    const ids = [...p.body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupes.length) err(`links: site/${p.name}: duplicate id(s) ${[...new Set(dupes)].join(", ")}`);
    idsByPage.set(p.name, new Set(ids));
  }
  let checked = 0;
  for (const p of pages) {
    for (const m of p.body.matchAll(/<(a|link|img|script|source|video|iframe)\b[^>]*>/gi)) {
      const a = attrs(m[0]);
      const tag = m[1].toLowerCase();
      if (tag === "img" && a.alt === undefined) err(`links: site/${p.name}: <img src="${a.src}"> has no alt attribute`);
      for (const key of ["href", "src", "poster"]) {
        const v = a[key];
        if (v === undefined || v === "") continue;
        if (/^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(v)) {
          if (/^http:\/\//i.test(v) && !/^http:\/\/(localhost|127\.)/.test(v)) warn(`links: site/${p.name}: insecure http link ${v}`);
          if (key === "href" && /thereachbrasserie/i.test(v)) err(`links: site/${p.name}: link to retired Brasserie domain ${v}`);
          continue;
        }
        checked++;
        const [pathPart, ...hashParts] = v.split("#");
        const [pathOnly] = pathPart.split("?");
        const hash = hashParts.join("#");
        let targetName = p.name;
        let targetPath = p.file;
        // Paths served by Wix redirects (SEO Redirects API), not by files in site/.
        if (pathOnly === "/booking") continue; // 301 -> Resos booking page
        if (pathOnly) {
          targetPath = pathOnly.startsWith("/") ? join(SITE, pathOnly) : resolve(dirname(p.file), pathOnly);
          if (pathOnly.endsWith("/")) targetPath = join(targetPath, "index.html");
          if (!targetPath.startsWith(SITE)) { err(`links: site/${p.name}: ${key}="${v}" escapes site/`); continue; }
          if (!existsSync(targetPath) || !statSync(targetPath).isFile()) { err(`links: site/${p.name}: ${key}="${v}" -> missing file`); continue; }
          targetName = targetPath.slice(SITE.length + 1);
        }
        if (hash && key === "href" && targetName.endsWith(".html")) {
          const ids = idsByPage.get(targetName);
          if (ids && !ids.has(hash)) {
            if (targetName === "menus.html" && DYNAMIC_MENU_HASHES.has(hash)) continue;
            err(`links: site/${p.name}: ${key}="${v}" -> no element with id "${hash}" in ${targetName}`);
          }
        }
      }
    }
  }
  return `${checked} internal reference(s)`;
}

function checkOrphans() {
  // Every indexable content page should be reachable via a link from another page.
  const inbound = new Map(pages.map((p) => [p.name, new Set()]));
  for (const p of pages) {
    for (const m of p.body.matchAll(/<a\b[^>]*>/gi)) {
      const href = attrs(m[0]).href;
      if (!href || /^(https?:|mailto:|tel:|#)/i.test(href)) continue;
      let target = href.split("#")[0].split("?")[0].replace(/^\.?\//, "");
      if (target === "" || target === "/") target = "index.html";
      if (inbound.has(target) && target !== p.name) inbound.get(target).add(p.name);
    }
  }
  for (const p of pages) {
    if (p.name === "404.html" || p.name === "index.html") continue;
    if (!inbound.get(p.name).size) warn(`orphan: site/${p.name} has no inbound links from other pages (audit A05; fix is Phase 2/T08)`);
  }
}

// ---------------------------------------------------------------- 4. sitemap + robots
function checkSitemapRobots() {
  const reserved = walk(SITE).filter((f) => /sitemap\.xml$/i.test(f));
  for (const f of reserved) err(`sitemap: ${rel(f)} ends in "sitemap.xml", a path Wix serves itself on production; use a name like ${SITEMAP_FILE}`);
  const smPath = join(SITE, SITEMAP_FILE);
  if (!existsSync(smPath)) { err(`sitemap: site/${SITEMAP_FILE} is missing`); return "no sitemap"; }
  const xml = readFileSync(smPath, "utf8");
  if (!/^\s*<\?xml[^>]*\?>\s*<urlset\b[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(xml)) err(`sitemap: site/${SITEMAP_FILE} is not a recognisable sitemaps.org urlset`);
  const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => decode(m[1]));
  if (new Set(locs).size !== locs.length) err("sitemap: duplicate <loc> entries");
  const listed = new Set();
  for (const loc of locs) {
    if (!loc.startsWith(`${ORIGIN}/`)) { err(`sitemap: ${loc} is not on ${ORIGIN}`); continue; }
    if (loc.includes("#")) err(`sitemap: ${loc} contains a fragment`);
    const path = loc.slice(ORIGIN.length) || "/";
    const name = path === "/" ? "index.html" : path.slice(1);
    const p = pages.find((x) => x.name === name);
    if (!p) { err(`sitemap: ${loc} does not map to a page in site/`); continue; }
    listed.add(name);
    if (p.noindex) err(`sitemap: ${loc} is noindex`);
    if (p.canonical[0] && p.canonical[0] !== loc) err(`sitemap: ${loc} differs from its canonical ${p.canonical[0]}`);
  }
  for (const p of pages) {
    if (p.name === "404.html" || listed.has(p.name)) continue;
    warn(`sitemap: site/${p.name} is indexable but not in ${SITEMAP_FILE} (audit A05; owner decision on FAQ retention, Phase 2/T08)`);
  }
  const robots = readFileSync(join(SITE, "robots.txt"), "utf8");
  if (!new RegExp(`^Sitemap:\\s*${ORIGIN.replace(/\./g, "\\.")}/${SITEMAP_FILE.replace(/\./g, "\\.")}\\s*$`, "mi").test(robots)) err(`robots: site/robots.txt does not advertise ${ORIGIN}/${SITEMAP_FILE}`);
  for (const m of robots.matchAll(/^Sitemap:\s*(\S+)/gim)) if (/sitemap\.xml$/i.test(m[1])) err(`robots: site/robots.txt advertises ${m[1]}, a path Wix serves itself (404 on this site)`);
  // Block-aware check for a blanket Disallow for all agents.
  let star = false;
  for (const raw of robots.split("\n")) {
    const line = raw.replace(/#.*/, "").trim();
    if (/^user-agent:/i.test(line)) star = /^user-agent:\s*\*$/i.test(line);
    else if (star && /^disallow:\s*\/\s*$/i.test(line)) err("robots: site/robots.txt blocks all crawlers (Disallow: /)");
  }
  return `${locs.length} sitemap URL(s)`;
}

function checkRedirectMap() {
  let map;
  try { map = loadMap(); } catch (e) { err(`redirects: docs/redirect-map.json unreadable (${e.message})`); return "no map"; }
  const { errors: es, warnings: ws } = validateMap(map, SITE);
  es.forEach((e) => err(`redirects: ${e}`));
  ws.forEach((w) => warn(`redirects: ${w}`));
  const n = (s) => map.redirects.filter((r) => r.status === s).length;
  return `${n("propose")} proposed, ${n("hold")} on hold, ${n("none")} left as 404; none created on Wix`;
}

// ---------------------------------------------------------------- 5. scripts + brand
function checkScripts() {
  const jsFiles = [...walk(join(SITE, "assets", "js")), ...walk(join(SITE, "js"))].filter((f) => f.endsWith(".js"));
  for (const f of jsFiles) {
    // Site modules use ES import/export; check as module so syntax errors, not module syntax, are reported.
    const r = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: readFileSync(f), encoding: "utf8" });
    if (r.status !== 0) err(`js: ${rel(f)}: syntax error: ${(r.stderr || "").split("\n").find((l) => /Error/.test(l)) ?? "see node --check"}`);
  }
  return `${jsFiles.length} JS file(s)`;
}

function checkBrand() {
  const files = walk(SITE).filter((f) => /\.(html|css|js|xml|txt|json)$/.test(f) && !f.includes(`${sep}js${sep}wix${sep}`));
  for (const f of files) {
    readFileSync(f, "utf8").split("\n").forEach((line, i) => {
      if (/brasserie/i.test(line)) err(`brand: ${rel(f)}:${i + 1}: retired "Brasserie" name in served source`);
    });
  }
}

// ---------------------------------------------------------------- run
const sections = [];
const run = (label, fn) => {
  const before = errors.length;
  const detail = fn();
  sections.push(`${errors.length === before ? "ok  " : "FAIL"} ${label}${detail ? ` (${detail})` : ""}`);
};

loadPages();
run("secrets", checkSecrets);
run("page metadata", () => { checkMetadata(); return `${pages.length} HTML files`; });
run("structured data", checkJsonLd);
run("internal links", () => { const d = checkLinks(); checkOrphans(); return d; });
run("sitemap + robots", checkSitemapRobots);
run("redirect map", checkRedirectMap);
run("javascript syntax", checkScripts);
run("brand consistency", () => { checkBrand(); return "no Brasserie in served source"; });

console.log(sections.join("\n"));
if (warnings.length) console.log(`\n${warnings.length} warning(s) (known gaps, do not fail the run):\n${warnings.map((w) => `  WARN ${w}`).join("\n")}`);
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n${errors.map((e) => `  ERROR ${e}`).join("\n")}`);
  process.exit(1);
}
console.log("\nAll checks passed.");
