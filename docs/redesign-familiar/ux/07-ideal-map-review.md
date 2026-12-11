# Review of the ideal-flow map (p3, p4) and map version 2

Date: 11 Dec 2026. Input: board `v2.json` (p3 "Ideal flow", p4 "Decisions"), board `v1.json` (current flow), files 01–06 in this folder. Clicks start at `/`. Typing is not a click.

## 1. Summary

The map has the correct frame: owner header, noun tabs, question h1, one body page with the agenda, one compare tool. But the map draws only **down** arrows (landing → tab → detail). It has **no arrow between objects**. Thus every detail box is a dead end in the map: document, body page, entity page, organization panel, focal-point sheet, comparison. The six most damaging problems of 04 (entity not a destination, no contact path, two compare tools) stay open, because the map does not say where the links go.

Five more errors:

1. The search box text says "a document, body, entity or report goes to its own page", but its only arrow goes to the Documents tab. A report has no page in the map.
2. Missing boxes: subprogramme page, About, Technical briefing, `/pbi`, the "Agenda items" redirect.
3. The breadcrumb rule covers tab pages and detail pages only. UN System, Focal points, `/compare` and About are neither. The example trail ("› UN Secretariat › …") does not fit a comparison, which is not in UN Secretariat.
4. The cross-body agenda view goes, but its "related items" (task A2) get no new place.
5. The subtitle says "one home for each thing", but the entity has a panel and a page.

## 2. Tasks through the proposed map

Marks: **N** no path, **L** too long (more than 3 clicks for a main task), **C** two competing paths, **D** dead end, ✓ works.

### Persona tasks (04)

| Task | Path in the proposed map | Clicks | Mark |
|---|---|---|---|
| A1 versions, changes | search → sheet → "Open full page" → "Compare with previous". The sheet "Compare" still goes to the external Diff viewer (p4 open item). | 3 | C, L |
| A2 who else asks | Agenda view removed; related items not placed. Sponsors are not in the data. | – | N |
| A3 entity + contact | Document → entity: no arrow. Detour: More › Focal points › type code › row. The sheet has no link onward. | 4 + recall | N, D |
| A4 budget impact | Deferred; `/pbi` has no link. | – | N |
| A5 latest report | search → sheet → report symbol (external) | 2 | ✓ |
| B1 DESA mandates | search → entity page → documents (if search is fixed). Landing: area row → Entities → open area → row → panel → "Open full page" | 2 / 5 | C |
| B2 subprogramme 9-1 | No subprogramme box. Target of budget-view rows is not given. | ? | N |
| B3 bodies that ask DESA | Entity page shows bodies; bar links not given | 2 (read) | D |
| B4 reports due | UN Secretariat › Reports › entity filter. No entity → reports link. "Due" is not in the data. | 3 | N (content) |
| B5 overlap | Entity page box lists no cross-citations; only the panel has them | 3 | C |
| C1 what is a mandate | top of landing | 0 | ✓ |
| C2 climate | search Enter → Documents (old documents first) | 1 | partial (sort, topic page later) |
| C3 Haiti | search → BINUH or keyword list | 2 | partial (country page later) |
| C4 money on a topic | No money block; entity page → Open UN | 4 | L |
| C5 read a resolution | landing row → sheet; Reader answers only on the page | 1–2 | C (sheet ≠ page) |

### Tree-test tasks (05)

| # | Path | Clicks | Mark |
|---|---|---|---|
| 1 SC on Haiti | UN Secretariat › Bodies › SC › documents | 4 | ✓ |
| 2 OHCHR contact | More › Focal points › row | 3 | ✓ (indirect, owner choice) |
| 3 entities of A/RES/70/1 | Entities tab cannot filter by document; document → entity link absent | – | N |
| 4 compare climate resolution | search → sheet → page → compare, or More › Compare with two symbols | 3 | C |
| 5 SG reports on DRR | UN Secretariat › Reports + filter | 2 | ✓ |
| 6 UNICEF governing body | UN System › card | 2 | ✓ |
| 7 GA agenda | landing "Who asks" → Bodies tab → GA (landing rows do not go to the body) | 2–3 | L (small) |
| 8 DESA documents in budget | UN Secretariat › Entities › area › row › panel › "Show N documents" | 5 | L, C |
| 9 DPPA spending | as 8 → Open UN | 5 | L |
| 10 what counts | landing or More › About (About not in the map) | 0–2 | ✓ |
| 11 HRC 2025 download | UN Secretariat › Documents › filters › Download | 4 | ✓ |
| 12 budget programme P&S | Entities › By budget; row target not given | 3 | D |
| 13 WHO founding text | UN System › card | 2 | ✓ |
| 14 briefing | More › Technical briefing (page not in map) | 2 | ✓ |
| 15 SG on A/RES/79/1 | Reports + filter, or document → reports | 2 | ✓ |

Result: 6 tasks have no path, 5 are too long or have competing paths. Almost all failures come from absent cross-links, not from the tree.

## 3. Structure check

**Objects with no home in the map:** subprogramme; related agenda item; "also cited" sources (Charter, UNCLOS: not bodies); report as a search result; PBI; About and briefing.

**Pages with no way onward in the map:** document page, body page, entity page (only external), organization panel, focal-point sheet, comparison. **Way back:** the map does not show the header arrows, so no box shows a way back. The rule must say: the logo and the first crumb go to `/`.

**Required cross-links that the map does not have:**

| Link | In map? | Today (02) |
|---|---|---|
| document → body page | no | goes to the filtered table |
| document → entity page | no | goes to the filtered table |
| entity → reports | no | none |
| entity → focal points | in box text only | panel only |
| body page → documents, reports | no | yes, on body page |
| focal-point sheet → entity page | no | none (dead end) |
| organization panel → entity page | no | goes to the table; UN Women code wrong |
| compare → document | no | "Read", opens the sheet |

**Breadcrumb and tab rule, page by page:** landing none ✓; four tab pages tab bar ✓; document page, body page, entity page crumb ✓; comparison crumb, trail wrong; UN System, Focal points, `/compare`, About not given; subprogramme page not in map; overlays not stated (they must have none).

## 4. The p4 decisions

1. **Header:** correct and as the owner asked.
2. **Tabs nouns, h1 question:** correct (05, 90 %). It contradicts 06 §2.1 ("h1 a short noun phrase on section pages"). Change 06 to match.
3. **Breadcrumbs:** the example includes "UN Secretariat"; 05 §4 leaves the section out. Choose one. The rule has no case for pages that are not tab or detail.
4. **Bodies and agenda:** correct and in line with 03. But it removes "related items" without a new place. Body-page route stays `/bodies/GA`; the header must light "UN Secretariat" there (05 benchmark item 4).
5. **Entity panel as preview:** this goes against 03 §5, which proposes the page only, and against the p3 subtitle "one home for each thing". It also keeps a second path for tasks 8, 9 and B1. Peacekeeping entities have no programme page (02 §2.2), so "page only" needs a page for them too. This is a real owner decision (see 5.4).
6. **Compare "one tool"** while the sidebar still links to the Diff viewer: the decision and its open item contradict. 03 risk 4 says: check coverage of parsed paragraphs first.
7. **"Not in this round": same content in sheet and page.** This is problem 2 of 04. The map puts the cross-links on the document page only, thus most users (who see the sheet) do not get them. Cheap way: change the link targets in the sheet now, unify content later.
8. **PBI not linked:** the owner wants nothing hidden. One link from About costs minutes.

## 5. Map version 2

Marks: **new** = not in the proposed map; **chg** = changed from it; others as in the proposed map. Priority: **now** (in the ~2-hour prototype) or **later**.

### 5.1 Way-finding rule (one rule, all pages)

- The header lights the section on every page (UN Secretariat, UN System, More).
- A page that is a tab shows the tab bar and no breadcrumb.
- A page that is a header item with no tabs (UN System) shows nothing more.
- All other pages show a breadcrumb: `Mandate Registry › [UN Secretariat › tab ›] [parent ›] item`. "Mandate Registry" goes to `/`. The last crumb has no link.
- Overlays (sheet, panels, search) have no breadcrumb.

### 5.2 Pages and overlays

| Route | h1 | Way-finding | Mark | When |
|---|---|---|---|---|
| `/` | See what the UN is asked to do | none | chg | now |
| `/secretariat` | What is the UN asked to do? | tab Documents | | now |
| `/secretariat/who-asks` | Who asks? | tab Bodies | chg: no view switch | now |
| `/secretariat/who-implements` (`?by=area`) and `/secretariat/entities-and-programs` (`?by=budget`) | Who implements? | tab Entities + switch "By priority area \| By budget" | chg | now (one route later) |
| `/secretariat/reports` | How is it implemented? | tab Reports | | now |
| `/system/resources` | Who governs each UN System organization? | header lit | | now |
| `/focal-points/directory` | Whom can I contact about a mandate? | MR › Focal points | new rule | now |
| `/compare` | What changed in a resolution? | MR › Compare versions | new rule | now |
| `/about`, `/technical-briefing` | About the Mandate Registry; Technical briefing, 2026 | MR › About | new | now |
| `/mandate/<symbol>` | document title | MR › UN Secretariat › Documents › A/RES/80/137 | | now |
| `/bodies/<code>?session=N#item-<t>` | body name | MR › UN Secretariat › Bodies › General Assembly | | now |
| `/programme?entity=X` | Department of Economic and Social Affairs (DESA); area as a chip under h1 | MR › UN Secretariat › Entities › DESA | chg | now |
| `/programme?entity=X&sp=Y` | subprogramme title | … › Entities › DESA › Subprogramme 1 | new | now (exists) |
| `/compare?a=&b=` | A/RES/79/206 and A/RES/80/138 | MR › Compare versions › pair | chg | now |
| Document sheet | document title | none | | now |
| Entity panel `?office=` | — | — | see 5.4 | — |
| Organization panel `?org=` | organization name | none | chg: sheet look | later (look) |
| Focal-point sheet | entity name | none | | now |
| Search dialog | — | none | chg: typed targets | now |
| `/pbi` | Budget impact of resolutions | MR › About › Budget impact | new | now (link only) |
| Redirects: `/secretariat/agenda-items` → `/bodies/<body>?session=`; `/secretariat/how` → Reports; `/secretariat/compare-versions` → `/compare` | | | new | now |

### 5.3 Landing sections, in order

Rows link to their own item. Each section has **one exit link**, at the end. (I read "its one link" as the exit link. If the owner wants rows with no links, the clicks for tasks 7 and C5 go up by one.)

| # | Section | Shows | Exit link |
|---|---|---|---|
| 0 | h1, what a mandate is | 2 sentences + one example (A/RES/80/137), search field, max 4 figures with a label each | "How the registry is made" → `/about` |
| 1 | What is the UN asked to do? | 5 documents, real table look; row → sheet | "All 2,754 documents" → `/secretariat` |
| 2 | Who asks? | 4 main bodies as list rows with counts, one line "and 15 other bodies"; row → body page | "All bodies" → Bodies tab |
| 3 | Who implements? | 9 priority areas as rows (entities, documents); row → Entities tab with that area open | "All 107 entities" → Entities tab |
| 4 | How is it implemented? | 3 latest reports, table look; row → docs.un.org | "All reports" → Reports tab |
| 5 | UN System | organization groups with counts; row → `/system/resources#group-<key>` | "All 50 organizations" → UN System |
| 6 | Whom to contact? | one search field → `/focal-points/directory?q=` | "All focal points" → Focal points |
| 7 | Compare versions | two symbol pickers, 3 example pairs, no dark band | "Compare versions" → `/compare` |
| — | footer line | "Also: Open UN · UN Results" as one text line | — |

No photos, or 48 px thumbnails in rows 2–3 only (06 §2.10).

### 5.4 Entity: one decision for the owner

| Option | For | Against | Cost now |
|---|---|---|---|
| A. Page only (recommended) | one path; tasks 8, 9, B1 drop to 3–4 clicks; same in both Entities views | port "Who asks", "Contacts", "Shares mandates with" to the page; peacekeeping entities need a basic page | ~45 min |
| B. Panel as preview (p4) | fast list browsing | two places to keep the same; restyle to the sheet look | ~45 min restyle |
| C. Keep panel, add "Open full page" | no new work | two looks, two paths | ~5 min |

### 5.5 Essential cross-links

| From | To | Link text | Mark | When |
|---|---|---|---|---|
| Search: document / body / entity / report / subject | `/mandate/…` / body page / entity page / Reports `?q=` / Documents `?subject=` | result title | chg (remove rewrite in `suggestions.ts`) | now |
| Sheet + page "Who asks" | body page (4 main and light bodies); "also cited" sources stay a table filter | body name | new | now |
| Sheet + page agenda item | body page `#item-<t>` | Item 18: … | new | now |
| Sheet + page budget citation | entity page / subprogramme page | DESA | new | now |
| Sheet + page reports | Reports `?q=<symbol>` | All N reports under this mandate | new | now |
| Sheet + page versions | `/compare?a=&b=` (internal) | Compare with A/RES/79/205 | chg | now, if coverage holds |
| Body page | Documents `?organ=`; Reports `?body=` | All N documents; N reports | | now (exists) |
| Body page agenda row | Documents; Reports | N documents; N reports | | now (exists) |
| Body page agenda row | related items in other bodies | Also on the agenda of … | new | later |
| Entities tab rows (both views) | entity page; subprogramme rows → subprogramme page | entity name | chg | now |
| Entity page | Documents `?entity=` | All N documents | | now |
| Entity page "Asked by" bars | Documents `?entity=&organ=` | GA 183 | new | now |
| Entity page | Reports `?entity=` | Reports of DESA | new | now |
| Entity page | Focal points `?q=<code>` | N focal points | chg | now |
| Entity page | Open UN, UN Results | Money on Open UN; Results on UN Results | | now (exists) |
| Focal-point sheet | entity page | Go to DESA page | new | now |
| Focal-point coverage chips | body page / document | chip text | new | later |
| Organization panel (12 orgs) | entity page (fix UN Women code) | Mandates of UNEP | chg | now |
| Organization panel | Focal points `?q=` | N focal points | | now (exists) |
| Comparison | document page, each side | Read A/RES/80/138 | | now (exists) |
| About | `/technical-briefing`, `/pbi`, `/openapi` | Technical briefing; Budget impact; API | new | now |
| Document page / body page | focal points from coverage claims | Contacts: N focal points | new | later (query) |
| Document page | PBI amount | Budget impact | new | later |
| Search | topic and country pages | topic name | new | later |

### 5.6 Effect on the tasks (v2, option A)

A1 2, A3 3–4, B1 2, B2 3, B3 2, B4 2, task 3 2 (document → entities), task 7 1, task 8 3, task 9 3. Still open: A2 (later), A4 (later), B4 "due" and C2/C3 (data and search work), sheet ≠ page content (later).

## 6. Points for the owner

1. Entity: option A, B or C (5.4).
2. Removal of the agenda view loses "related items" until the body page shows them. Keep the old view one more round, or accept the gap.
3. Internal compare for all version links: check the coverage of parsed paragraphs first. If gaps exist: show the internal compare where possible and an external fallback, or show internal only.
4. Breadcrumb with or without "UN Secretariat" (I propose with it, as above).
5. 05 and 06 disagree on the tab-page h1; fix 06 after the decision.
