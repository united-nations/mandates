# Concept v4: a landing page and sections with tabs

Third prototype layout of the Mandate Registry (`?home=landing`, beside
`scroll` and `tabs`), with two variants of the Secretariat subtabs
(`?home=landing` plain tabs as on OpenUN; `?home=landing-cards` the count
cards of the dev branch).

## 1. Why

So far `/secretariat` is both the front door and the main tool. A reader
who wants the system directory, a focal point or a comparison finds them
only in "More" or in the header. The scrolling home shows the Secretariat
only. A landing page gives every part of the registry one entry point, and
the sections get the room for the full tools.

## 2. Content inventory (what the registry offers)

| Thing | Today | Who wants it |
|---|---|---|
| Documents table (search, filters, export) | /secretariat | Member State delegate, Secretariat analyst |
| Document sidebar / page | /mandate/… | everyone, from the table or search |
| Bodies and their agenda items | /secretariat/agenda-items | delegate (my committee, my item) |
| Secretariat entities by priority area + panel | home question 3 | analyst, entity staff |
| Budget structure (sections, programmes) | /secretariat/entities-and-programs | budget officer |
| Reports of the SG linked to documents | /secretariat/reports | delegate, entity staff |
| Compare two versions | /compare, home band | drafter of a resolution |
| UN System organizations | /system/resources | anyone outside the Secretariat |
| Focal points (who to contact) | /focal-points/directory | delegate drafting a mandate |
| Sister sites: money (Open UN), results (UN Results) | links in panels, system cards | analyst |
| About, briefing video | /about, /technical-briefing | first-time visitor |

## 3. Top tasks and their paths (user-flow map)

Target: every task in ≤ 2 clicks from the landing page, and one canonical
place per thing (other places only link to it).

| Task | Path from the landing page | Canonical place |
|---|---|---|
| T1 Find a document by symbol or words | search field (hero) → sidebar | sidebar |
| T2 Browse documents of one body / entity / subject | "Documents" teaser table → Secretariat › Documents (filters) | Secretariat › Documents |
| T3 See what my committee/body adopted, by agenda item | chamber tile → Secretariat › Who asks › agenda of that body | Who asks |
| T4 See what an entity is asked to do, its money and results | priority-area tile → Secretariat › Who implements (area open) → entity panel → Open UN / UN Results | entity panel |
| T5 Follow up: was a report issued? | "Latest reports" teaser → Secretariat › How it is implemented | How |
| T6 Find an organization of the UN System and its mandate links | UN System card → UN System › Organizations | System |
| T7 Find whom to contact about a topic | Focal points card (search) → Focal points | Focal points |
| T8 Compare two versions | Compare card → Compare versions | Compare |
| T9 Understand what a mandate is / how the data is made | "What is a mandate?" strip → About | About |

Cross-links (not new paths, links into the canonical place):
- entity panel → its focal point (Focal points, filtered to the entity)
- system organization card → Mandates / Open UN / UN Results / focal point
- document sidebar → entities (Who implements panel) — existing

Things that must not be hidden: Focal points and UN System move from
"More"/header-only to first-level tabs; Compare is a first-level tab.

## 4. Structure

```
Landing (/secretariat?home=landing)           — teasers only
Tabs (sticky, OpenUN SecondaryHeader):
  Overview · UN Secretariat · UN System · Focal points · Compare versions
UN Secretariat subtabs:
  Documents · Who asks · Who implements · How it is implemented
    Who asks:        Bodies | Agenda items (GA · SC · ECOSOC · HRC)
    Who implements:  Priority areas | Budget structure
UN System:           Organizations (one tab)
Focal points:        Directory (one tab)
Compare versions:    examples and the form
```

Variant `landing-cards`: the four Secretariat subtabs are the count cards
of the dev branch (big number, label, one line, action), the rest the same.

## 5. The landing page (teasers, each with one clear exit)

1. **Hero**: title, two lines, search field (as OpenUN).
2. **Start here**, three cards in a row (OpenUN PortalHome): UN Secretariat
   (the four questions as links with counts), UN System (organizations,
   groups), Focal points (count of entities, a search). Compare as a slim
   fourth line.
3. **Documents**: a small table, 6 rows, no filters (the most cited
   documents), and "Explore all N documents" → Documents tab.
4. **Who asks**: the four chamber photo tiles → agenda of each body.
5. **Who implements**: nine priority-area photo tiles (the photos of UN
   Results / the SG annual report, credit on the photo) → Who implements
   with that area open.
6. **How it is implemented**: the 3 latest linked reports → How.
7. **One entity, three sites**: Mandates (what it is asked to do), Open UN
   (money), UN Results (results), each a short line and a link.
8. **What is a mandate?** one paragraph, figures, → About.
9. Further resources.

## 6. Language rules

Plain English, short sentences, "documents" (not "mandates") for counts,
questions as tab names only where they read as names ("Who asks"), no
claims the data does not support (counts say what is counted, links say
where they go).

## 7. Open choices (built as variants, not decided)

- Subtabs: plain tabs vs count cards (`landing` vs `landing-cards`).
- Priority-area photos on the landing page vs a plain list.

## Review round 1 (11 Dec 2026) and what changed

A review agent read the concept against the scroll and tabs pages, the dev
count cards, the Open UN home and the UN Results home. The build follows it:

- **One first level.** In the landing layouts the site header *is* the first
  level: UN Secretariat · UN System · Focal points · Compare · More (Technical
  briefing, About) · Search. No second row of section tabs, no "Overview" tab
  (the logo goes to the landing page).
- **The landing page is on `/`**, not under `/secretariat`. In the other
  layouts `/` still redirects to `/secretariat`.
- **Nouns for subtabs**, the question as a line under each: Documents (What is
  the UN asked to do?) · Bodies (Who asks?) · Entities (Who implements?) ·
  Reports (What did the Secretary-General report?).
- **No third tab level.** Bodies has a small view switch (The bodies | Agenda
  items); Entities too (By priority area | By budget structure).
- **No subtab bar** for UN System and Focal points (one page each).
- **One entry per section on the landing page.** Chamber photos and latest
  reports are cut (the Bodies and Reports subtabs cover them).
- **The two variants differ in structure, not only in look:**
  - A (`?home=landing`): UN Results home. Hero with figures and an entry list;
    teasers; a warm "Whom to contact" band; plain Open UN subtabs.
  - B (`?home=landing-cards`): Open UN home. Three boxes (UN Secretariat with
    four count cards, UN System with its groups, Focal points with a search);
    the Secretariat subtabs are the dev-site count cards.
- **Focal points are linked from the entity panel** ("Contacts: N focal points
  of DESA"), which opens the directory with `?q=DESA`.
- **Table rows.** The most cited documents are substantive (Pact for the
  Future, 2030 Agenda, QCPR, Sevilla Commitment, gender mainstreaming), so the
  landing table shows the five most cited, with no curation.

Not done yet: Compare still is a first-level item (the review suggests it is
niche); the document sidebar has no "contacts for this body" line; the System
organization cards have no focal-point link.

## Review round 2 (built pages) and what changed

- Sticky subtabs (A) now sit outside the page container, so they stay on screen.
- Texts no longer claim more than the data: the Secretariat box says
  "Resolutions and decisions of UN bodies, and the entities that cite them";
  the UN System texts say "governing bodies and founding texts, with links to
  their money and results" (most System organizations have no mandate link).
- The area tiles say "105 of the 107 entities … the others are on the Entities
  page" (computed).
- A: the hero entries are UN Secretariat · Reports · UN System · Compare; Focal
  points has one entry, the "Whom to contact" band with a search.
- B: the UN System box leaves out the Secretariat group and links each group
  to its anchor.
- Sister sites use `lib/sister-sites.ts` (draft hosts). Further resources on
  the landing page leaves out Open UN and UN Results (the "three views" band
  has them).
- The reviewer prefers **B** (every section with its count in one screen).

Ideas for a further variant, not built: a "task list" home (six task links
with counts, then the table only); or the entity as the hub (an entity search
in the hero that opens the entity panel with mandates, contacts, money and
results).
