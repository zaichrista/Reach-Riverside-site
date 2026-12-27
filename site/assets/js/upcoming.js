/* "Coming up" from Wix Events: a panel on the homepage hero image and a card band on What's On.
   Add or edit events in the Wix dashboard (Events); both hide themselves when nothing is scheduled. */
import { fetchEvents } from "../../js/wix/events.js";

const strip = document.getElementById("up-strip"), band = document.getElementById("up-band");
if (strip || band) {
  const BOOK = "https://www.opentable.co.uk/r/the-reach-riverside-reservations-london?restref=704265&lang=en-GB&ot_source=Restaurant%20website";
  /* events with their own OpenTable experience: matched on the event title */
  const OT = "https://www.opentable.co.uk/booking/experiences-availability?rid=704265&restref=704265&experienceId=";
  const OT_TAIL = "&utm_source=external&utm_medium=referral&utm_campaign=shared";
  const bookFor = e => {
    const t = String(e.title || "");
    if (/new\s*year|\bnye\b/i.test(t)) return OT + "892489" + OT_TAIL;
    if (/christmas|xmas|festive/i.test(t)) return OT + "890122" + OT_TAIL;
    return BOOK;
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fmt = (iso, tz, o) => { try { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: tz || "Europe/London" }, o)).format(new Date(iso)); } catch (e) { return ""; } };
  const day = e => fmt(e.startDateIso, e.timeZoneId, { weekday: "short", day: "numeric", month: "short" });
  const when = e => day(e) + ", " + fmt(e.startDateIso, e.timeZoneId, { hour: "numeric", minute: "2-digit", hour12: true }).replace(" ", "").toLowerCase();

  /* the "more to come" card: always shown, after any scheduled events */
  const MORE = '<article class="up-card"><span class="tag">New dates announced soon</span><h3>more to come</h3><p>Live nights and special events will appear here as soon as they are announced.</p><a class="pill" href="private-dining.html">Plan your event</a></article>';
  function showDefaults() {
    if (strip) { strip.innerHTML = '<b>Coming up</b><ul><li><span>New dates announced soon</span>More to come</li></ul><u>What&rsquo;s on</u>'; strip.hidden = false; }
    if (band) { band.innerHTML = '<h2>Coming up</h2><div class="up-grid">' + MORE + '</div>'; band.hidden = false; }
  }

  fetchEvents({ limit: 6 }).then(all => {
    const events = all.filter(e => e.startDateIso);
    if (!events.length) return showDefaults();
    if (strip) {
      strip.innerHTML = '<b>Coming up</b><ul>' + events.slice(0, 3).map(e => '<li><span>' + esc(day(e)) + "</span>" + esc(e.title) + "</li>").join("") + '</ul><u>What&rsquo;s on</u>';
      strip.hidden = false;
    }
    if (band) {
      band.innerHTML = '<h2>Coming up</h2><div class="up-grid">' + events.slice(0, 4).map(e =>
        '<article class="up-card">' + (e.imageUrl ? '<img src="' + esc(e.imageUrl) + '" alt="" loading="lazy">' : "") +
        '<span class="tag">' + esc(when(e)) + (e.locationName ? " · " + esc(e.locationName) : "") + "</span><h3>" + esc(e.title) + "</h3>" +
        (e.shortDescription ? "<p>" + esc(e.shortDescription) + "</p>" : "") +
        '<a class="pill pill--solid" href="' + esc(bookFor(e)) + '" target="_blank" rel="noopener">' + (/new\s*year|\bnye\b/i.test(e.title) ? "Book New Year&rsquo;s Eve" : "Book your table") + '</a></article>').join("") + MORE + "</div>";
      band.hidden = false;
    }
  }).catch(() => {
    /* keep the snapshot written by scripts/prerender-menus.mjs, if there is one */
    if (!(strip && strip.innerHTML.trim()) && !(band && band.innerHTML.trim())) showDefaults();
  });
}
