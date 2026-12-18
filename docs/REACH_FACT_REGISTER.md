# The Reach Riverside — business and content fact register (T04)

Prepared **14 October 2026** (Phase 0) from the repository at commit `0358c66`. It lists every operational claim the site currently makes, where it appears, and what must be confirmed before any of it is strengthened into new SEO copy, structured data or listings.

**Status of every row: UNCONFIRMED.** The "Current value" column is what the website *says*, not a verified fact. Nothing was changed on the site. Nothing was invented: where the repository has no information, the row says so. Rows tagged **DECISION** need a choice, not just a yes/no.

**How to use it:** the owner (or a named delegate) fills the *Confirmed value / source*, *Owner* and *Next review* columns and changes Status to `CONFIRMED <date>`. Until then, new copy, JSON-LD, Business Profile edits and landing pages must not rely on the row (Phase 3 gate). **FAQ line references:** `faq.html` holds each answer twice — once in the JSON-LD block (lines ≈ 16–600) and again as visible `<details>` text (≈ 600–740) — so a line number may point at either copy; the wording is the same today.

Keep this file free of private data (no staff contact details, no screenshots of dashboards).

## 1. Identity and contact

| ID | Fact | Current value on site (source) | Also appears in / conflict risk | Volatility | Confirmed value / source | Owner | Next review | Status |
|---|---|---|---|---|---|---|---|---|
| F01 | Public brand name | **The Reach Riverside** (all `<title>`, OG, footer `© 2026 by The Reach Riverside`) | Resos booking page says **"The Reach Brasserie"**; Behold Instagram feed contains historical "Brasserie" captions; old domain still indexed (audit A09) | Low |CONFIRMED| | | UNCONFIRMED |
| F02 | Legal/trading name for notices | Not stated anywhere in the repository | Needed for privacy notice (T11) and Business Profile | Low |to be confirmed with owner later | | | **UNKNOWN — needs owner** |
| F03 | Address | Goldhurst House, Parr's Way, London W6 9AN (`contact.html:43`, overlays, footers, `faq.html`) | Same string on every page; Google Maps link is a text search, not a verified Place | Low | CONFIRMED| | | UNCONFIRMED |
| F04 | Entrance / map pin / landmark access | Not stated. Contact page embeds a text-query map; no coordinates in source | Directions copy and structured data must not guess a pin | Low |Not sure what to do about this | | | **UNKNOWN — needs owner** (DECISION: exact pin/entrance) |
| F05 | Telephone | 020 8167 7999 (`tel:02081677999`) on all pages | Possible need for international format in structured data | Low | CONFIRMED| | | UNCONFIRMED |
| F06 | Public enquiry mailbox | info@thereachriverside.com (all pages, form fallbacks) | Old search snippets still show a previous address; mailbox ownership/delivery untested | Medium | info@thereachriverside.com is the official email| | | UNCONFIRMED (confirm via an owner-managed check, never an unsolicited email) |
| F07 | Booking provider and link | Resos `https://restaurant-1779620176.resos.com/booking`, used in every page CTA | Provider page title still "Book a table at The Reach Brasserie, London" | Medium | i have just changed all settings to "RIVERSIDE"| | | UNCONFIRMED — **DECISION:** update Resos display name (do not change the working URL just to change its numeric id) |
| F08 | Social profile | Instagram `https://www.instagram.com/thereachriverside/` | Other social/citation profiles unknown (none linked) | Low | Our social media is correct. we have a facebook page which I will add later  | | UNCONFIRMED |
| F09 | Google Business Profile: name, category, URLs, hours, Place ID | **Not in repository.** No evidence of ownership or state | Must match F01–F05, F10–F12 | Medium | WILL CONFIRM LATER| | | **UNKNOWN — needs owner** |

## 2. Hours and service

| ID | Fact | Current value on site (source) | Also appears in / conflict risk | Volatility | Confirmed value / source | Owner | Next review | Status |
|---|---|---|---|---|---|---|---|---|
| F10 | Regular opening hours | "Every day, 11am – 12am" (`contact.html:42`, `index.html:69`, footers); meta description "Open daily 11am to 12am" (`contact.html:7`); FAQ "11am until midnight" | **Wording:** "12am" and "midnight" both used for the same closing time — confirm it means midnight at the end of each day, and decide one wording; structured data needs unambiguous overnight closing | Medium |say 11am to 12am | | | UNCONFIRMED |
| F11 | Kitchen closing time | "Kitchen closes at 10pm; drinks served until midnight" (`faq.html:100, 268, 631, 656`) | Stated **only** in the FAQ (and its JSON-LD copy), not on Contact/Home | Medium | kitchen closing time is 10pm| | | UNCONFIRMED |
| F12 | Special/holiday hours | Not stated (Christmas section says "Monday – Sunday") | Christmas Day, New Year, bank holidays unknown | High | Open cChristams day for Lunch - Really drive that. And new years eve too.| | | **UNKNOWN — needs owner** |
| F13 | Happy hour | "4pm to 7pm" (`faq.html:140, 172` JSON-LD; visible at `faq.html:637, 667`), days not stated | No details of what is discounted; no page other than FAQ mentions it | High | two for one drinks| | | UNCONFIRMED — **DECISION:** which days, which drinks |
| F14 | Express lunch | "£25, two courses, Tuesday to Friday, 12 midday to 3pm" (`faq.html:635`+) | Repeated in FAQ ×3 plus JSON-LD copies | High | this needs to be aemphasised| | | UNCONFIRMED |
| F15 | Brunch offer | "Brunch and a cocktail, £16" (`faq.html` meta description line 7, plus answers); brunch served daily? | Whether brunch is all-day/weekend only is not stated | High |brunch is monday to saturday 11-4pm| | | UNCONFIRMED |
| F16 | Sunday roast | "Every Sunday, from 12 midday until 4pm"; beef, lamb, chicken, cauliflower steak; cauliflower cheese add-on (`index.html:132`, `whats-on.html`, FAQ) | Roast prices live in the Wix `menu` CMS, not in HTML | High | put the prices in the HTML| | | UNCONFIRMED |
| F17 | Service charge | "A discretionary service charge of 12.5% will be added to your bill." (`menus.html:43`, FAQ) | Same figure in FAQ + JSON-LD | Medium | This is true| | | UNCONFIRMED |
| F18 | Typical prices | "Small plates mostly £8–£12; Riverside Classics £22–£25; grill from £25" (`faq.html:548, 732`) | Hand-written, duplicates live CMS prices; will drift | High | This is also true| | | UNCONFIRMED — **do not reuse in schema or new copy;** read from CMS |

## 3. Venue, groups and policies

| ID | Fact | Current value on site (source) | Also appears in / conflict risk | Volatility | Confirmed value / source | Owner | Next review | Status |
|---|---|---|---|---|---|---|---|---|
| F19 | Dogs | "Dogs are welcome … inside and out", "whenever we are open" (`faq.html:220, 364, 372`, `about`, `index`) | A broad policy; any exceptions (e.g. certain areas/times)? | Low | Nope, dogs are allowed no restrictions. the only restriction is during a party| | | UNCONFIRMED |
| F20 | Family/children | "Family friendly; children welcome" (index, FAQ) | High chairs, child menu, changing facilities not mentioned — **do not add** | Low | we have high chairs and changing facilities| | | UNCONFIRMED |
| F21 | Walking distances | "Two minutes' walk from Riverside Studios, five from the Eventim Apollo" (`faq.html:36, 508, 524`; `whats-on`) | Route-dependent; no landmark/directions provenance | Low | This is all true, should I make a map?| | | UNCONFIRMED — verify on foot/map before expanding |
| F22 | Private room | FAQ: "We do **not** have a separate private room; groups sit at long tables in the restaurant" (`faq.html:412, 709`) | The page and nav say "Private Dining & Events"/`private-dining.html`, and the title says "Private Dining & Group Bookings" — implies a room | Medium | We have no private room but a private area we can offer clients| | | UNCONFIRMED — **DECISION:** how to describe group dining without promising a private room (audit A10) |
| F23 | Group sizes, deposits, minimum spend, capacity | **Not stated anywhere** | Forms accept guest numbers; no policy | High | DISCUSS WITH OWNER IN DUE COURSE| | | **UNKNOWN — needs owner** |
| F24 | Accessibility (step-free access, toilets, lift, etc.) | **Not stated anywhere** | Must never be inferred from photos | Low | We have step-free access to bathrooms and the main restuarnat flor| | | **UNKNOWN — needs owner** (do not publish unverified claims) |
| F25 | Outdoor/riverside seating | "By the river", "dogs inside and out" imply outdoor space; no explicit terrace/seating claim | Do not add "terrace/waterfront" claims without confirmation | Medium | We have a terrace with a gorgeous river view. Dog's allowed| | | UNCONFIRMED |
| F26 | Kitchen/cuisine descriptors | "Family-run Mediterranean restaurant, bar and lounge", "in-house mixologist" | Used in titles/descriptions; schema `servesCuisine` would restate it | Low | THIS IS TRUE| | | UNCONFIRMED |

## 4. Menus and dietary information

Menu content (135 rows in Wix `menu`, 19 in `christmasMenu`, as of the audit) lives in **Wix CMS and is the authority**. The site HTML only holds the legend "(V) Vegetarian · (VG) Vegan · (GF) Gluten Free · (N) Contains Nuts".

| ID | Fact | Current value (source) | Risk | Confirmed value / source | Owner | Status |
|---|---|---|---|---|---|---|
| F27 | Dietary marker meanings | Legend on `menus.html`/`christmas.html`; FAQ repeats letters | Meaning of a marker on a dish with a variant is ambiguous | TELL ME HOW TO FIX| | UNCONFIRMED |
| F28 | **Avocado on Toast marked `V · VG`** while its description lists poached eggs | Live CMS (audit A10) | Possible mislabel or "available as" convention; **do not guess** | FIX THIS| | **DECISION: does the marker mean "can be made vegan"? Correct dish or wording** |
| F29 | **Lamb-shank Moorish Couscous marked vegetarian** while the dish contains lamb | Live CMS (audit A10) | Same ambiguity |We offer Moorish couscous without lamb which is Vegetarian, we also offer it with lamb| | **DECISION** |
| F30 | FAQ "Do you have vegan options?" does not actually answer it | `faq.html` | Visitors get the generic allergy line; confirm the real vegan offer | Have a look at the menu for real list of vegan options| | **DECISION** |
| F31 | Gluten-free bread option | "A gluten free option for all of our bread" (`faq.html`) | Allergen-sensitive claim; cross-contamination/kitchen practices not stated and must not be implied | we separate gluten from non-gluten and take care with alergens| | UNCONFIRMED |
| F32 | Allergen statement | "Please inform your server of any allergies or intolerances" | Fine as is; do not add "allergen-free kitchen" wording | OK DO NOT ADD that wording| | UNCONFIRMED |

## 5. Christmas 2026 (volatile; seasonal lifecycle owner required)

| ID | Fact | Current value (source) | Appears in | Confirmed value / source | Owner | Status |
|---|---|---|---|---|---|---|
| F33 | Season dates | **9 November – 28 December 2026**, lunch and dinner, Monday–Sunday | `christmas.html:7, 11, 43` (description + OG + body), `whats-on.html:42`, `faq.html:468, 718` — **six separate copies** | This is true, make it appear elsewhere too| | UNCONFIRMED |
| F34 | Package prices (per person) | Festive Lunch (2 courses) £45; Festive Lunch/Dinner (3 courses) £55; Christmas Celebration (Prosecco on arrival) £65; The Reach Party (Prosecco + ½ bottle house wine) £79 (`christmas.html:58–65`) | Also `christmas.html` meta ("from £45"), FAQ, What's On | This is true| | UNCONFIRMED |
| F35 | Festive Sharing Feast | £49 per person, for larger parties (`christmas.html:91`) | FAQ | This is true | | UNCONFIRMED |
| F36 | Extras | Prosecco arrival £9; ½ bottle house wine £15; 3 drink tokens £24; 2-hour drinks package from £38 (terms at `christmas.html:77`); canapés from £15 | FAQ ("canapés from £15") | This is true| | UNCONFIRMED |
| F37 | Package terms and conditions | Drinks-package terms at `christmas.html:77` (two consecutive hours, max six alcoholic drinks pp, …) | Legal/wording sensitive | Is this an issue? it's true but if worded wrong let me know| | UNCONFIRMED |
| F38 | Seasonal switch | Christmas **menu dishes** appear when any `christmasMenu` row is `live`; packages, dates, hero artwork and homepage elements do **not** follow that switch (audit A24) | Operational | End of season will turn off the menu but the main menu gwill stay live, the christmas page will remain but not as part of the website map, to drive SEO for next year| | **DECISION:** end-of-season procedure |

## 6. Jobs and application data

| ID | Fact | Current value (source) | Risk | Confirmed value / source | Owner | Status |
|---|---|---|---|---|---|---|
| F39 | Live roles | Wix `jobs` CMS: Waiter / Waitress, Barista, Bartender, Social Media Manager, Content Creator (five, per the audit read) | `careers.html` meta description lists a subset of roles; seed JSON plans list only three roles and are obsolete |Fix this please. CONFIRMED all jobs are live| | UNCONFIRMED — **owner confirms each role is genuinely open** |
| F40 | Application privacy notice | **None on site.** Careers form collects contact details and CV/other documents | Retention period, who receives them, legal basis — do not invent | ADD THIS| | **UNKNOWN — owner must supply (T11)** |
| F41 | Enquiry privacy notice | **None on site** for private-dining/Christmas enquiries | As above | ADD THIS| | **UNKNOWN — owner must supply** |
| F42 | Where form notifications go and who reads them | Not recorded | A schema read does not prove delivery | It goes to Wix where management reads them| | **UNKNOWN — owner must confirm** |

## 7. Duplicated facts (maintenance hot-spots)

Facts that currently exist as hand-copied text in several places and will drift if only one is edited: opening hours (4+ pages + FAQ + JSON-LD), Christmas dates (6 places), express-lunch/brunch/happy-hour offers (FAQ HTML + the same text again in FAQ JSON-LD — **68 questions duplicated**), phone/email/address (every page overlay + footer), price bands (FAQ ×2). The Phase 0 validator (`scripts/check-site.mjs`) already enforces FAQ JSON-LD ⇔ visible question **count** parity; it does not check wording parity.

## 8. Items needing a single owner decision before Phase 1–3 copy work

1. F22 — how group dining is described (no private room).
2. F28–F30 — dietary marker semantics and the vegan answer.
3. F10 — "12am" vs "midnight"; F12 — special hours.
4. F13/F14/F15 — which offers are real, current and on which days.
5. F02/F40/F41 — legal name and a privacy notice written by the business.
6. F07/F09 — Resos display name and the real Google Business Profile state.
7. F33–F38 — who owns the Christmas on/off lifecycle and by when.
8. F04/F21/F24 — exact entrance/pin, verified walking times, accessibility statement (omit until verified).

## Updates

- **18 Dec 2026, F14:** owner confirmed there is no £25 express lunch. The offer is the Lunch Prix Fixe: two courses £23.50, three £28.50, Monday to Friday, 12 midday to 3pm. `faq.html` updated to match.
