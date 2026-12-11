# Cognitive walkthroughs: three personas (Landing A, 11 Dec 2026)

## Method

- Layout: Landing A (cookie `mandates-home=landing`), header `NAV.landing`: "UN Secretariat", "UN System", "Focal points", "Compare", "More" (Technical briefing, About).
- Evidence: `02-inventory.md`, `01-ui-audit.md`, `curl` of `http://localhost:3017`, `/api/suggest`, and the code for panels, sheet and search dialog.
- Click = one click, one select or one Enter. Typing is not a click. All paths start at `/`.
- The four questions, in each step: **G** = Will the user try to get the correct effect? **N** = Will the user see the correct control? **A** = Will the user connect the control with the effect? **P** = Will the user see progress after the action? Mark: ✓ yes, ? hesitation, ✗ fail.
- The prototype bands ("Landing A", "Sources") are tool chrome. I ignore them, but real users will see them.

---

## Persona A: Member State delegate (Fifth or Third Committee)

### A1. Find the earlier versions of "Disaster risk reduction" and see what changed

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1 | Click the hero search field, type "A/RES/80/137" | ✓ | ✓ | ✓ | ✓ | The field opens the search dialog. |
| 2 | Select the document row | ✓ | ✓ | ✓ | ✓ | The **sheet** opens (classic form). |
| 3 | Scroll to "What other versions does this mandate have?", click "Compare" | ✓ | ? | ? | ✗ | Section 2 of 6. "Compare" opens **another site** (`diff.un-two-zero.org`). |

Clicks: 3. Alternative: "Open full page" (3) shows the Reader with "What changed: 75 of 133 paragraphs changed" and "Compare with A/RES/79/205" (4) on the internal `/compare`. This is the best view on the site, but the user does not know that it exists. A click on any document gives the sheet. Only a hard load gives the Reader. The header "Compare" goes to `/secretariat/compare-versions`: three example pairs and two empty symbol fields. The user must know both symbols.

**Ideal:** Search → document page (one form only, the Reader). The top of the page shows "Version 12 of 12 · previous: A/RES/79/205 · 75 paragraphs changed · [See changes]". One compare tool. Clicks: 2.

### A2. Find who else asks for the same thing (other bodies, related items)

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1–2 | As A1, open the sheet | ✓ | ✓ | ✓ | ✓ | |
| 3 | Click the agenda item in "Who adopted…" | ? | ? | ✗ | ? | Goes to `/secretariat?agenda_item=…`. The sheet closes. The result is a list of GA documents only. |
| 3' | Header "UN Secretariat" → tab "Bodies" → "Agenda items" → find item 18c → "related items" popover → item | ? | ✗ | ✗ | ? | 5 clicks. The term "related items" does not say "other bodies ask for the same". |

Clicks: 3 (wrong result) or 7. The data has no sponsors or co-sponsors. "Who else asks" in the sense of Member States is **not possible**. The site does not say so.

**Ideal:** On the document page, a block "Also asked by": related resolutions of other bodies (HRC, ECOSOC, commissions), with body and year. A note: "Sponsors: not in this registry. See the Digital Library record." Clicks: 2.

### A3. Find which entity implements it, and whom to contact

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1–2 | Open the sheet | ✓ | ✓ | ✓ | ✓ | |
| 3 | Read "Who cites this mandate in the budget?" | ? | ✓ | ? | ✓ | "Cites" is not "implements". The user can guess. |
| 4 | Click the arrow at "DESA" | ✓ | ? | ✗ | ✗ | Goes to `/secretariat?budget_location=…`: a document list, not the entity. The sheet closes. |
| 5 | Header "Focal points" | ✓ | ✓ | ✓ | ✓ | |
| 6 | Type "DESA", click a row | ✓ | ✓ | ✓ | ✓ | Record sheet: e-mail, phone. |

Clicks: 6, with one wrong path. The user must remember the entity code. No document, sheet or Reader links to a focal point. The directory has no link back.

**Ideal:** Document page → "Implemented by: DESA, ECA, ECE …" (each a link to the entity page) → entity page shows "Contact: 9 focal points" at the top. Clicks: 3.

### A4. See the budget impact (programme budget implications, PBI)

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1 | Search "programme budget implications" | ✓ | ✓ | ? | ✗ | Only old decisions (A/DEC/59/549 …). |
| 2 | Open the sheet, read "Who cites … in the budget" | ? | ? | ✗ | ✗ | Shows entity expenditure, not the cost of this resolution. |

Clicks: 2, **fail**. `/pbi` has PBI amounts per resolution, but no page links to it. It is not in the sitemap.

**Ideal:** Document page → block "Money": "PBI: $X (A/C.5/80/L.xx)" when known; else "No PBI statement found". Plus "Entities that cite it spent $Y in 2025" with a clear label that this is not the cost of the resolution. Header or landing entry "Budget impact" → PBI list. Clicks: 2.

### A5. Find the latest report of the Secretary-General on this resolution

Path: open sheet (2) → "Which reports were submitted under this mandate?" → symbol opens the Digital Library (3). In the Reader: "How: latest report: A/81/307" (3). G ✓, N ✓, A ✓, P ? (leaves the site). Clicks: 3. **Acceptable.**

**Ideal:** Same, with the report title, date and a link to the official PDF. Clicks: 2–3.

---

## Persona B: Secretariat programme manager (DESA)

### B1. List all mandates of DESA

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1 | Look for "Entities" on `/` | ✓ | ✗ | – | – | The four hero cards have no "Entities" card. Header has no "Entities". |
| 2 | Click tile "Sustainable Development · 13 entities" | ? | ✓ | ? | ✓ | The user must know that DESA is in this priority area. |
| 3 | Click row "DESA · 291 documents cited" | ✓ | ✓ | ✓ | ✓ | Office panel opens. |
| 4 | Click "Show these 291 documents in the table" | ✓ | ✓ | ✓ | ✓ | `/secretariat?entity=DESA`. |

Clicks: 3. Fast path: search "DESA" → group "Offices" → row (2 clicks). The dialog changes the target from the programme page to the table. **Works**, but the user does not get the best page (`/programme?entity=DESA`: mandates by body, money, results, 9 subprogrammes).

**Ideal:** Landing "Find your entity" (A–Z picker) → entity page. Clicks: 2.

### B2. List the mandates of subprogramme 9-1

Path: B1 steps 1–3 → office panel "9 subprogrammes" → documents of 9-1 (4). Or panel bottom "DESA programme page" (4) → card "9-1 · 21 documents" (5) → "See all 21 documents" (6). Or "UN Secretariat" → "Entities" → "By budget structure" → find Section 9 in 161 rows without paging → arrow (4). G ✓, N ?, A ? ("By budget structure" is budget jargon), P ✓. Clicks: 4–6.

**Ideal:** Entity page → subprogramme list → subprogramme page. Clicks: 3.

### B3. See which bodies ask DESA for work

Path: B1 to the office panel (3) → "Who asks": bar list GA 183, ECOSOC 94, other 14. G ✓, N ✓, A ✓, P ✓, but the bars have **no links**. To see the 94 ECOSOC documents: "Show in table" (4) → sentence filter "from any body" select → ECOSOC (6). Clicks: 3 to read, 6 to act.

**Ideal:** Entity page → "Asked by" bars, each a link to the filtered list. Clicks: 3.

### B4. See the reports that DESA must submit (reports due)

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1 | Hero card "Reports of the Secretary-General" | ✓ | ✓ | ✓ | ✓ | |
| 2–3 | Select entity "DESA", click "Search" | ✓ | ? | ✓ | ✓ | Native select, GET form. Other lists filter live. |
| 4 | Look for due dates | ✓ | ✗ | – | ✗ | The list shows **submitted** reports only. No "requested", no "due". |

Clicks: 3, **partial fail**. The Reader marks "Requests a report" paragraphs one document at a time. No entity page links to its reports.

**Ideal:** Entity page → "Reports" tab: "Requested in 2025–2026 (N)", "Submitted (N)", with the requesting paragraph and session. Clicks: 3.

### B5. Find overlap with other entities

Path: office panel (3) → "Cross-citations": other entities with shared documents → click "ECA" (4) → table with documents cited by both. G ✓, N ?, A ? ("Cross-citations" is jargon), P ✓. Clicks: 4.

**Ideal:** Entity page → "Shares mandates with": ECA 40, ESCAP 38 … → list. Clicks: 3.

---

## Persona C: researcher, journalist, civil society

### C1. Understand what a mandate is

Path: `/`. The h1 and lead say "Member States give the UN its tasks in resolutions and decisions". The full definition "What is a mandate?" is section 6 of 8, below the fold. Clicks: 0 (scroll) or 1 ("How the registry is made"). G ✓, N ?, A ✓, P ✓. Hesitation: "cite in the 2027 budget", "entities", "priority areas", the counts 2,754 / 2,656 / 2,737 have no explanation.

**Ideal:** Definition in one sentence directly under the h1, with one example: "Resolution 80/137 asks the Secretary-General for a report on disaster risk reduction."

### C2. See what the UN does on climate

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1 | Look for a topic entry on `/` | ✓ | ✗ | – | – | The 9 priority-area tiles do not include climate. |
| 2 | Type "climate" in search, press Enter | ✓ | ✓ | ✓ | ? | `/secretariat?keyword=climate`: 196 documents. |
| 3 | Read the first rows | ✓ | ✓ | ✗ | ✗ | First rows: ESCWA "281 (XXV)", "329 (XXX)", ECA "884 (XLIV)". Title matches tie, then sort by symbol (`lib/data/mandates.ts:870-877`). |
| 2' | Select subject "Climate Change" | ? | ? | ? | ✓ | 167 documents, A/RES/70/1 first. Four near-same subjects ("Climate", "Climate Change", "…Adaptation", "…Mitigation"). |

Clicks: 2, **partial fail**. The result is a list of documents. No answer to "which entities do this, how much money, which results".

**Ideal:** Search "climate" → topic page: "N mandates · bodies · entities that implement · money (Open UN) · results (UN Results) · latest resolutions". Clicks: 2.

### C3. See what the UN does in Haiti

| # | Action | G | N | A | P | Note |
|---|---|---|---|---|---|---|
| 1 | Search "Haiti" | ✓ | ✓ | ✓ | ✓ | First group "Offices": Panel of Experts, BINUH, UNSOH. |
| 2 | Select "BINUH" | ✓ | ✓ | ? | ✗ | `/secretariat?entity=BINUH`: **1 document**. No money, no results. |
| 2' | Press Enter (keyword) | ✓ | ✓ | ✓ | ✗ | 285 documents. First rows: 1990s "Financing of the UN Mission in Haiti" decisions. One title has data noise ";#". |
| 2'' | Subject "Haiti" or "Haiti Question" | ? | ? | ✗ | ? | Two subjects split the set. |

Clicks: 2, **fail** for the real question. Money for BINUH: header "UN Secretariat" → "Entities" → "Peace and Security · 61 entities" → find BINUH → panel → "Open UN" (6+ clicks, leaves the site).

**Ideal:** Search "Haiti" → country page: Security Council mandates (BINUH, sanctions panel, support office), GA and HRC items, entities, money, latest reports. Clicks: 2.

### C4. Find how much money the UN spends on a topic, and the results

Path: `/` "One entity, three views" → "Open UN" (1) → home page of another site; the context is lost. Through an entity: B1 path (3) → panel "Resources" / "Results" (4, external). The programme page has both on one page, but it is reachable only from the bottom of the office panel. Clicks: 4, **partial fail**. The term "three views" assumes the user starts from an entity.

**Ideal:** Entity and topic pages show "Money" and "Results" summaries inline, with a deep link to the sister site. Clicks: 2–3.

### C5. Read one resolution and see if the UN did the work

Path: landing "The documents cited most" → "The Pact for the Future" (1) → sheet. The sheet shows metadata, versions, budget citations, reports, subjects, text. No plain summary. "Which reports were submitted" leaves to the Digital Library. G ✓, N ✓, A ?, P ?. Clicks: 2.

**Ideal:** Document page with the Reader answers first: "Who asks · Who implements · Latest report · What changed", then the text. Clicks: 1.

---

## The 12 most damaging problems (ranked)

| Rank | Problem | Personas | Evidence |
|---|---|---|---|
| 1 | **The entity is not a destination.** Entity links (search, Reader chips, sheet arrows, system cards) go to a filtered document table. The programme page (mandates by body, money, results, subprogrammes) is orphaned; search rewrites away from it. | A, B, C | inventory 0.3, 5.3, 5.4 |
| 2 | **Sheet and full page differ.** Every click opens the classic sheet. The Reader answers (who asks, who implements, latest report, what changed) appear only on a hard load. | A, C | inventory 2.1, 5.3 |
| 3 | **No path from a document or entity to a contact.** Focal points are a dead end with no links back. Users must remember entity codes. | A, B | inventory 5.1, 5.2 |
| 4 | **Budget impact is not reachable.** `/pbi` is orphaned. "Cites in the budget" and expenditure can be read as the cost of a resolution. | A, C | inventory 1.3 |
| 5 | **Keyword results start with old, obscure documents.** Ties sort by symbol ascending (Haiti: 1990s financing decisions; climate: regional commission resolutions). | C, A | `lib/data/mandates.ts:870-877` |
| 6 | **No topic or country view.** Search gives lists of documents, not answers. Priority areas do not cover topics such as climate or Haiti. | C | landing, search |
| 7 | **Landing has no "find your entity" entry.** Entities are reachable only through nine priority-area tiles; the user must know the area. | B | landing hero |
| 8 | **Two compare tools.** The sheet's version "Compare" goes off-site; the header "Compare" opens examples and empty symbol fields. | A | inventory 5.3 |
| 9 | **Reports: submitted only.** No requested or due reports; no entity → reports link; the reports filter needs a "Search" click. | B | reports page, `01-ui-audit.md` |
| 10 | **Dead-end lists in the entity panel.** "Who asks" bars have no links. "Cross-citations" is jargon. Body pages (`/bodies/*`) are an orphan island. | B, A | inventory 2.2, 5.2 |
| 11 | **Search vocabulary.** "Offices" vs "entities"; duplicate subjects (Haiti / Haiti Question; Climate / Climate Change); "related items" for "who else asks". Sponsors are not in the data, and the site does not say so. | C, A | `/api/suggest` |
| 12 | **Lost orientation.** Same h1 for two views (Bodies, Entities, Reports); empty breadcrumb on `/`; home crumb goes to `/secretariat`; Close in the sheet is one Back step after version hops; unexplained counts (2,754 / 2,656). | all | inventory 4, 5.3 |

---

## What the landing page must have (in this order)

1. **h1 + one-sentence definition + one example.** "A mandate is a task that Member States give the UN in a resolution or decision. Example: A/RES/80/137 asks for a report on disaster risk reduction." Serves C first; A and B skip it in one second.
2. **One search, typed results.** Placeholder: "Resolution symbol, entity, topic or country". Results grouped as Document, Entity, Body, Topic/Country. Each result goes to its own page, never to a filtered table. Serves A (symbol), B (entity), C (topic).
3. **Three entry paths, one per question:**
   - "Find a resolution": recent and most-cited documents; link to versions and changes. (A)
   - "Find an entity": A–Z picker of the 107 entities, then priority areas as a second grouping. (B)
   - "Explore a topic or country": 6–8 example topics (climate, Haiti, gender, financing for development). (C)
4. **Who asks.** The four main bodies with counts, then "other bodies". One link each to a body page.
5. **Whom to contact.** Focal-point search by entity or topic, with the honest count (52 entities, 67 focal points). (A, B)
6. **Money, results and budget impact.** One block: "What the entities spend (Open UN)", "What they achieved (UN Results)", "Budget impact of new resolutions (PBI)". (A, C)
7. **About the data.** Coverage, the meaning of "cited in the budget", the dates of the snapshots, what is not included (sponsors, votes in committees). Link to About and the technical briefing.

Remove from the landing: "Further resources" cards for other sites (move to About), the "documents cited most" table as a full section (keep as part of entry 3), the separate "Compare versions" hero card (compare belongs to the document page).
