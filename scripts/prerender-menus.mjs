#!/usr/bin/env node
// Writes the current CMS menus and upcoming Wix events into the HTML, so crawlers that do not run
// JavaScript (most AI crawlers) can read the dishes, prices and dates. Run it before each release:
//
//   node scripts/prerender-menus.mjs
//
// It runs the site's own assets/js/menus.js, menu-cms.js and upcoming.js against a stand-in page, so the snapshot
// is what a visitor's browser draws. The browser still reads the CMS and redraws on every visit.
// Events also get schema.org Event markup. Reads Wix only; needs a network connection.

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), "..", "site");
const START = "<!--menu:start-->";
const END = "<!--menu:end-->";
const ROOT_DIV = /(<div id="menu-root"([^>]*)>)(?:<!--menu:start-->[\s\S]*?<!--menu:end-->)?(<\/div>)/;
const LOADING = "Loading the menu";

const renderer = readFileSync(join(SITE, "assets/js/menus.js"), "utf8");
const loader = pathToFileURL(join(SITE, "assets/js/menu-cms.js")).href;

async function render(attributes, run) {
  const attrs = Object.fromEntries([...attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? ""]));
  const element = () => ({ setAttribute() {}, hidden: false, style: {} });
  const root = {
    ...element(),
    innerHTML: "",
    getAttribute: (name) => attrs[name] ?? null,
    hasAttribute: (name) => name in attrs,
    parentNode: { insertBefore() {} },
    closest: () => null,
    querySelectorAll: () => [],
  };
  let failure = null;
  let finished;
  const done = new Promise((r) => (finished = r));
  globalThis.window = { addEventListener() {} };
  globalThis.location = { hash: "" };
  globalThis.document = { getElementById: (id) => (id === "menu-root" ? root : null), createElement: element };
  // menu-cms.js saves to localStorage once the CMS has answered and been drawn: that is the signal.
  globalThis.localStorage = {
    getItem: () => null,
    setItem: (key) => key.startsWith("reach-menu-cache") && finished(),
    removeItem() {},
  };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (...args) => {
    try {
      const response = await realFetch(...args);
      if (!response.ok) failure = `Wix answered ${response.status}`;
      return response;
    } catch (e) {
      failure = e.message;
      throw e;
    } finally {
      if (failure) setTimeout(finished, 500);
    }
  };
  new Function(renderer)();
  await import(`${loader}?run=${run}`);
  const timer = setTimeout(() => { failure ??= "timed out"; finished(); }, 30000);
  await done;
  clearTimeout(timer);
  globalThis.fetch = realFetch;
  if (failure) throw new Error(failure);
  if (root.innerHTML.includes(LOADING)) throw new Error("the menu never finished loading");
  // A seasonal menu that is not live draws nothing; the everyday menu drawing nothing is a fault.
  if (!("data-seasonal" in attrs) && !root.innerHTML.includes('class="mrow')) throw new Error("no menu rows were drawn");
  return root.innerHTML.includes('class="mrow') ? root.innerHTML : "";
}

// ---- upcoming events: the strip on the homepage and the cards on What's On ----------------------

const ORIGIN = "https://www.thereachriverside.com";
const EVENT_SLOTS = [
  { name: "index.html", id: "up-strip", tag: "a" },
  { name: "whats-on.html", id: "up-band", tag: "section" },
];

function eventData(e) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: e.startDateIso,
    ...(e.endDateIso ? { endDate: e.endDateIso } : {}),
    ...(e.shortDescription ? { description: e.shortDescription } : {}),
    ...(e.imageUrl ? { image: e.imageUrl } : {}),
    url: `${ORIGIN}/whats-on.html`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    organizer: { "@id": `${ORIGIN}/#restaurant` },
    // Only events held at the restaurant get its address.
    location: {
      "@type": "Place",
      name: e.locationName || "The Reach Riverside",
      ...(!e.locationName || e.locationName === "The Reach Riverside"
        ? { address: { "@type": "PostalAddress", streetAddress: "Goldhurst House, Parr's Way", addressLocality: "London", postalCode: "W6 9AN", addressCountry: "GB" } }
        : {}),
    },
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

async function renderEvents(run) {
  const { fetchEvents } = await import(pathToFileURL(join(SITE, "js/wix/events.js")).href);
  const events = (await fetchEvents({ limit: 6 })).filter((e) => e.startDateIso);
  const drawn = {};
  if (events.length) {
    for (const slot of EVENT_SLOTS) drawn[slot.id] = { innerHTML: "", hidden: true };
    globalThis.document = { getElementById: (id) => drawn[id] ?? null };
    await import(`${pathToFileURL(join(SITE, "assets/js/upcoming.js")).href}?run=${run}`);
    for (let i = 0; i < 300 && EVENT_SLOTS.some((s) => !drawn[s.id].innerHTML); i++) await new Promise((r) => setTimeout(r, 100));
    if (EVENT_SLOTS.some((s) => !drawn[s.id].innerHTML)) throw new Error("the events were not drawn");
  }
  return { events, drawn };
}

function placeEvents(html, slot, events, drawn) {
  const block = new RegExp(`(<${slot.tag}\\b[^>]*\\bid="${slot.id}"[^>]*?)( hidden)?>(?:<!--events:start-->[\\s\\S]*?<!--events:end-->)?</${slot.tag}>`);
  if (!block.test(html)) throw new Error(`${slot.name}: #${slot.id} holds content this script did not write`);
  const inner = events.length ? `<!--events:start-->${drawn[slot.id].innerHTML}<!--events:end-->` : "";
  let out = html.replace(block, (_, open) => `${open}${events.length ? "" : " hidden"}>${inner}</${slot.tag}>`);
  out = out.replace(/<!--eventdata:start-->[\s\S]*?<!--eventdata:end-->\n/, "");
  // Markup goes on What's On only, where the events are listed in full.
  if (events.length && slot.id === "up-band") {
    out = out.replace("</head>", () => `<!--eventdata:start-->${events.slice(0, 4).map(eventData).join("")}<!--eventdata:end-->\n</head>`);
  }
  return out;
}

// All pages are rendered before any is written, so a failed fetch leaves every file as it was.
const writes = [];
let run = 0;
for (const name of readdirSync(SITE).filter((n) => n.endsWith(".html")).sort()) {
  const file = join(SITE, name);
  const html = readFileSync(file, "utf8");
  const found = ROOT_DIV.exec(html);
  if (!found) {
    if (html.includes('id="menu-root"')) throw new Error(`${name}: #menu-root holds content this script did not write`);
    continue;
  }
  const menu = await render(found[2], run++).catch((e) => {
    throw new Error(`${name}: ${e.message}. No files were changed.`);
  });
  const block = menu ? `${START}${menu}${END}` : "";
  writes.push({ name, file, before: html, after: html.replace(ROOT_DIV, (_, open, __, close) => open + block + close), rows: menu.split('class="mrow').length - 1 });
}

const { events, drawn } = await renderEvents(run++).catch((e) => {
  throw new Error(`events: ${e.message}. No files were changed.`);
});
for (const slot of EVENT_SLOTS) {
  const file = join(SITE, slot.name);
  const before = readFileSync(file, "utf8");
  writes.push({ name: slot.name, file, before, after: placeEvents(before, slot, events, drawn), note: `${events.length} upcoming event(s)` });
}

for (const w of writes) {
  if (w.after !== w.before) writeFileSync(w.file, w.after);
  console.log(`${w.name}: ${w.note ?? (w.rows ? `${w.rows} menu lines` : "no live menu")}${w.after === w.before ? " (unchanged)" : ""}`);
}
process.exit(0);
