# Landing D: review round 2 (11 Dec 2026)

Branch `redesign/familiar` at `60ea529d`. Evidence: `curl` of `localhost:3017` with `home=landing-d` (12 pages, plus the entity page outbound links, `/bodies/CND`, `/secretariat?organ=…`), and the code. No browser. I did not review `/compare`. Paths are relative to `website/src/`.

## 1. First-round findings

### UX review (08), top 12

| # | Finding | State | Evidence |
|---|---|---|---|
| 1 | The entity is not one destination | **not fixed** | 0 links to `/programme` on `/`, Who implements, Entities and programmes, UN System. Rows open the panel (`OfficePanel.tsx:80-86`); chips go to the table (`app/mandate/[...segments]/page.tsx:151`) |
| 2 | Entity page is a dead end | **partly** | New "Also on this site" (reports, focal points, list); all three targets work (DESA: 110 reports). "Asked by" bars and the 5 newest documents are still not links (`ProgrammePage.tsx:636-660`) |
| 3 | Sheet ≠ page | **not fixed** | `MandateMetadata.tsx:95,127`, `SgReportList.tsx:118` unchanged |
| 4 | Three compare tools | **partly** | Card off the landing. Sheet still goes to `diff.un-two-zero.org` (`lib/text-analytics.ts:32`) |
| 5 | A2 has no path | **not fixed** | – |
| 6 | Focal-point sheet dead end | **fixed** | – |
| 7 | Breadcrumbs disagree | **partly** | Document trail fixed. Entity home is still `/secretariat` (`app/programme/page.tsx:104`); light body page has the old trail (`app/bodies/[body]/page.tsx:574-580`) |
| 8 | Budget impact, About links | **partly** | "Budget impact" under More. `/about` has 0 internal links |
| 9 | Smaller bodies | **not fixed**, and worse (see 2.1) | `FamiliarView.tsx:497`, `lib/suggest/links.ts:12` |
| 10 | Agenda links | **fixed** | – |
| 11 | Labels and counts | **partly** | "Entities" in search: fixed. "1 entities" now only in `sr-only`. Still: "1945–2026", raw SC title and 46 → 57 in Compare rows, "Other UN bodies" under "Also cited", "offices" on body pages |
| 12 | Extra hops, stray pages | **mostly fixed** | Report rows go to docs.un.org; `/how`, `/compare-versions` redirect. 3 of 8 "On this page" labels still differ from the h2 (`LandingD.tsx:69-71`) |

### UI review (09), top 12

| # | Finding | State | Remaining |
|---|---|---|---|
| 1 | Agenda table look | **partly** | Table fixed. Session pills with black current pill (`body.module.css:86-112`), facts 13px / 28-40px light (`:55-79`) |
| 2 | Reports list | **partly** | Frame, header, chips, pager fixed. Symbol blue underlined (`body.module.css:369-374`), meta 12-13px (`:375-410`), row hover without a row link (`:341`) |
| 3 | Further resources | **partly** | Flat now. Still h3 cards (`ResourceLink.tsx:22`) and decorative rule (`FurtherResources.tsx:59`) |
| 4 | UN System cards | **partly** | Flat, no colour bar. Monogram boxes ("UH", "UW") remain; not the table look |
| 5 | Body page headings | **fixed** | – |
| 6 | Compare | not reviewed | – |
| 7 | Landing black fills | **fixed** | Carousel shadow remains (`ExampleCarousel.tsx:50`) |
| 8 | "All N …" links | **fixed** | – |
| 9 | Entities and programmes table | **fixed** | – |
| 10 | Focal points | **partly** | Panel eyebrow "Focal point designation" (`DirectorySummaryPanel.tsx:97`) |
| 11 | Who implements | **not fixed** | `<h4>` without h2/h3 (`FamiliarView.tsx:665`); panel eyebrow is the area (`OfficePanel.tsx:125`); pill view switch (`LandingSectionNav.tsx:161-169`) |
| 12 | RowTable | **partly** | 40px rows. Plain chevron, no chevron box (`RowTable.tsx:69`) |

Also not fixed: Who asks h2 at h3 size (`FamiliarView.tsx:493,511`); lead `mt-3` (`LandingD.tsx:224,482`); `.figuresRow` gap `1.25rem` (`familiar.module.css:135`).

## 2. New findings

### 2.1 Wrong data under "Commission on Narcotic Drugs"
Who asks → "Commission on Narcotic Drugs, 76 documents" opens a table of **General Assembly** resolutions: A/RES/52/7 (cooperation with the IPU), A/RES/47/5 (Proclamation on Ageing), A/RES/48/1 (sanctions against South Africa), A/RES/50/4 (credentials). `/bodies/CND` says "documents in the registry, 1992–2012". Other small bodies are correct (E/CN.15…, E/CN.9…, UNEP/EA…). A CND citation such as "resolution 52/7" was probably resolved to A/RES/52/7. A UN reader sees this at once.

### 2.2 Counts that disagree
- Entities: landing and Who implements say **107** entities; the Who implements intro says "programme and peacekeeping budgets", and the page then lists 13 more peacekeeping entities (120 rows).
- Landing: "2 more are in no area"; Who implements: group "Other work".
- Landing UN System rows add up to **44**, the link says "All 50 organizations": the group "UN Secretariat and peacekeeping" (6) is not a row (`LandingD.tsx:372`).
- Years: landing "1945–2026"; landing text and About "since 1946" / "from 1946".
- Entity page: "5 newest cited documents" start with E/RES/2025/31; the "newest first" list below starts with A/RES/79/283.

### 2.3 Breadcrumbs: three shapes
- Document: Registry › Documents › symbol.
- Body: Registry › **UN Secretariat** › Bodies › General Assembly. The GA is not part of the Secretariat.
- Entity: Registry (to `/secretariat`) › Sustainable Development (no link) › DESA, then a small line "Section 9, Economic and social affairs · Programme budget 2027" **above the h1**. This breaks "nothing small above the h1".

### 2.4 Body page opens on a near-empty session
GA opens on session 81: 18 of 361 items have mandates; nearly all rows read "0 0". HRC opens on session 63: 3 of 10 items. "0 · 1 el." is not plain English (`AgendaTable.tsx:79`). The column is "Mandates", the facts say "documents".

### 2.5 Terms
- "documents" and "mandates" mix: body table column "Mandates"; Entities and programmes "Mandate documents"; entity page h2 "Mandates" over "documents cited"; landing preview "Who cites this mandate" on a document.
- "offices": body pages "cited in the budget, by 61 offices" (`app/bodies/[body]/page.tsx:361,639`).
- Visible "1 documents" (UNRoD, BINUH, UNMIK, UNSOH) (`OfficePanel.tsx:99-102`).
- Missing expenditure: "—" on Who implements, "Unavailable" on Entities and programmes.
- Reports: "2 reports of this series on this site, 2026–2026" (`app/secretariat/reports/page.tsx:352`); symbols "S/RES/2798(2025)" and "S/RES/2366 (2017)" in one row.

### 2.6 Copy
- About: h1 "About the mandate registry" in its own style (`app/about/page.tsx:41`); "four largest mandating bodies" (elsewhere "four main bodies"); "The specific data sources are:" followed by prose, not a list.
- Focal points: "click on an entry", link text "here" (`lib/en_text_contents.ts:202`). The landing says "Focal points are people"; many rows are functional mailboxes.
- Landing: the "One entity, three views" paragraph sits under Compare and says "Each entity page links to the other two", but the landing links to no entity page (`LandingD.tsx:426-440`).
- Entity page: "DESA among all entities: who asks it, cross-citations" is jargon (`app/programme/page.tsx:306`).

## 3. Top 10 remaining problems

1. **CND data is wrong** (2.1). Hide the CND row and `/bodies/CND` until fixed; then check how CND citations get symbols (start at `sql/migrations/028_backfill_ppb_body.sql:36`). Large (data; you apply).
2. **The entity is still not one destination** (08 #1). Link Who implements rows to `/programme?entity=` (`OfficePanel.tsx:80-86`, button → `Link`), the same for document chips (`app/mandate/[...segments]/page.tsx:151`, `CitationCounts.tsx:221`), budget-table entity rows (`EntitiesProgrammesTable.tsx`) and UN System "Mandates" (`OrgPanel.tsx:271`). Large (needs the 07 §5.4 decision).
3. **Breadcrumbs: one shape** (2.3). Body: drop "UN Secretariat", or name the tab: Registry › Bodies › GA (`app/bodies/[body]/page.tsx:291-297`). Entity: `home="/"` (`app/programme/page.tsx:104`), add `area` to `mandatesProgrammeLinks` (`lib/programme-backbone.ts:24`) to `/secretariat/who-implements?area=…`, move the section line under the h1 (`ProgrammePage.tsx:268-280`). Light body: use `Breadcrumbs` (`app/bodies/[body]/page.tsx:574-580`). Small.
4. **Entity count 107 vs 120** (2.2). Count peacekeeping entities in the figure and the landing sentence, or say "107 entities in the programme budget, and 13 peacekeeping missions and offices" (`LandingD.tsx:307`, `FamiliarView.tsx:612`). Small.
5. **Body page opens near-empty** (2.4). Open on the latest session where most items are done, for example the newest session with ≥ 25% items with mandates (`app/bodies/[body]/page.tsx:134-150`); write "1 election" for "1 el." (`AgendaTable.tsx:79`). Small.
6. **Sheet still uses the old targets** (08 #3, #4). `MandateMetadata.tsx:95,127` → body page; `lib/text-analytics.ts:32` → `/compare?a=&b=`; add Reports `?q=<symbol>` near `SgReportList.tsx:118`. Small.
7. **"documents" vs "mandates", "offices"** (2.5). One rule: a row is a "document"; "mandate" only in prose. Change "Mandates" column (`AgendaTable.tsx`), "Mandate documents" (`EntitiesProgrammesTable.tsx`), "offices" → "entities" (`app/bodies/[body]/page.tsx:361,639`), "1 documents" plural (`OfficePanel.tsx:99-102`), "Unavailable" → "—". Small.
8. **Entity page details** (08 #2). Make the 5 newest documents links (`ProgrammePage.tsx:638-646`) or drop them (the full list is below); one sort order; move "Also on this site" above the full list; plain labels ("Reports on DESA's documents", "Focal points", "DESA in the list of entities"). Small.
9. **Landing loose ends.** Compare title through `plainTitle` (`LandingD.tsx:412`); add the Secretariat group or say "44 outside the Secretariat" (`LandingD.tsx:372`); first year 1946 (`figures.firstYear`); match the 3 nav labels to the h2 (`LandingD.tsx:69-71`); move "One entity, three views" into Who implements (`LandingD.tsx:426`); carousel shadow (`ExampleCarousel.tsx:50`); Further resources as list rows (`ResourceLink.tsx:22`, `FurtherResources.tsx:59`). Small.
10. **Panel and table look left over** (09). Session pills → `SegmentedControl` or tab links (`body.module.css:86-112`); facts as `figuresRow` (`:55-79`); reports symbol `DocumentSymbol`, meta 14px, no hover without link (`:341-410`); `RowTable` chevron box (`RowTable.tsx:69`); `OfficePanel` eyebrow "Entity" (`:125`); Who asks h2 sizes (`FamiliarView.tsx:493,511`), `<h4>` → `<h3>` (`:665`); About h1 → `familiar.h1` and internal links to Budget impact, briefing, API (`app/about/page.tsx:41`). Small each, large together.
