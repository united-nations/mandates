# Landing D as built: user-flow review

Date: 11 Dec 2026. Branch `redesign/familiar` at `7704bef1`. Evidence: `curl` of `http://localhost:3017` with `home=landing-d` (38 internal links of `/`, plus document, body, entity, compare, focal-point and legacy routes), `/api/suggest`, and the code. No browser. The header and the global breadcrumb come from the client cookie, so I read `SiteHeader.tsx` (`NAV['landing-d']`) and `Breadcrumbs.tsx` (`trailFor(…, true)`) for them. Paths are relative to `website/src/`.

A click is one click, one select or one Enter. Typing is not a click.

Important fact: a click on a document row or on a document search result opens the **classic sheet** (`app/@modal/(.)mandate`). The sheet does not know Landing D. The Reader page with the new cross-links shows only after "Open full page" or a hard load.

## 1. The 15 persona tasks (04) through Landing D

| Task | Path as built | Clicks | Result |
|---|---|---|---|
| A1 versions, changes | Search symbol → sheet → "Compare" in versions goes to the external Diff viewer. Internal path: sheet → Open full page → "Compare with A/RES/79/205". | 2 ext. / 3 int. | **long**, two tools |
| A2 who else asks | Agenda view redirects to the body page in D. The body page has no "related items". Sheet agenda item filters the table. | – | **fails** |
| A3 entity + contact | Search → sheet → DESA in "Who cites" → Entities tab with DESA panel → "N focal points of DESA" → row | 4 | **works** (long by 1; not through the entity page) |
| A4 budget impact | `/pbi` has no link from any page. | – | **fails** |
| A5 latest report | Sheet → reports → Digital Library | 2 | works |
| B1 DESA mandates | Search "DESA" → `/programme?entity=DESA` | 1 | works. Landing: area → DESA row → panel (3), the panel is not the entity page |
| B2 subprogramme 9-1 | Search → entity page → subprogramme card `sp=9-1` | 2 | works |
| B3 bodies that ask DESA | Entity page bars "GA 183 …" have no links. Panel bars link to the table. | 3 (panel) | **long**; dead end on the entity page |
| B4 reports due | Panel → "Reports … on its documents" → submitted reports only. Entity page has no reports link. | 4 | **fails** (content and link) |
| B5 overlap | Panel → Cross-citations → table. Entity page has none. | 4 | long |
| C1 what is a mandate | First section under the search | 0 | works |
| C2 climate | Search Enter → keyword table; four near-same subjects | 1–2 | partial (no topic page) |
| C3 Haiti | Search → BINUH entity page (1 document, money, results) | 1 | partial, better than before |
| C4 money on a topic | No topic. Entity page shows money inline. | 2 via entity | partial |
| C5 read a resolution | Landing row → sheet | 1 | works, but the sheet has no Reader answers |

Result: 3 fail (A2, A4, B4), 4 long or with two paths (A1, A3, B3, B5), 4 partial, 4 work.

## 2. Cross-links of 07 (§3 and §5.5, "now")

| Link | State | Where |
|---|---|---|
| Search → own pages | **present** for documents, 4 main bodies, entities, reports, subjects, agenda items. **Missing** for smaller bodies (go to table). Group label stays "Offices". | `components/search/suggestions.ts:128-150`, `lib/suggest/links.ts:12`, `lib/suggest/load.ts:109,153,190` |
| Page "Who asks" → body page | present, through a redirect hop | `app/mandate/[...segments]/page.tsx:142` → `lib/suggest/links.ts:11` → `app/secretariat/agenda-items/page.tsx:20-29` |
| Sheet "Who asks" → body page | **missing** (table filter) | `components/MandateMetadata.tsx:95` |
| Page agenda item → body `#item-` | partial: redirect hop; the target row is inside a closed `<details>` group | `components/reader/answers.ts:21`, `components/redesign/AgendaTable.tsx:176-180` |
| Sheet agenda item → body page | **missing** | `components/MandateMetadata.tsx:127` |
| Page budget citation → entity page | **missing** (table) | `app/mandate/[...segments]/page.tsx:151` |
| Sheet budget citation → entity | partial (Entities tab + panel) | `components/CitationCounts.tsx:221` |
| Page reports → Reports `?q=<mandate>` | partial: only the latest report, one row | `app/mandate/[...segments]/page.tsx:157` |
| Sheet reports → Reports | **missing** (Digital Library) | `components/SgReportList.tsx:118` |
| Page versions → `/compare` | present | `components/reader/ReaderView.tsx:147,204` |
| Sheet versions → `/compare` | **missing** (external Diff viewer) | `lib/text-analytics.ts:32`, `components/DocumentTextMetrics.tsx:35` |
| Body page → Documents, Reports | present | `app/bodies/[body]/page.tsx:348,364,380` |
| Body agenda row → Documents, Reports | present | `app/bodies/[body]/page.tsx:245` |
| Entities tab rows → entity page | **missing** (panel; option C "Open the programme page" in panel head) | `components/redesign/OfficePanel.tsx:82-85,126-131` |
| Budget-structure rows → entity/subprogramme page | **missing** (0 programme links; table only) | `/secretariat/entities-and-programs` |
| Entity page → Documents `?entity=` | present ("See all 291 documents") | `components/look/ProgrammePage.tsx` Mandates facet |
| Entity page "Asked by" bars → filtered list | **missing** | `components/look/ProgrammePage.tsx:493-510` |
| Entity page → Reports | **missing** | `app/programme/page.tsx` |
| Entity page → Focal points | **missing** (panel only, `OfficePanel.tsx:341`) | `app/programme/page.tsx` |
| Entity page → Open UN, UN Results | present | ProgrammePage facets |
| Focal-point sheet → entity page | **missing** (only `tel:` and `mailto:`) | `components/focal-points/DirectorySummaryPanel.tsx:195,309` |
| Organization panel → entity page | **missing** (12 orgs go to the table) | `components/system-directory/OrgPanel.tsx:270`, `data/un-system.json` |
| Organization panel → Focal points | present | `components/system-directory/OrgPanel.tsx:124` |
| Comparison → document, each side | present ("Read") | `app/compare/page.tsx:117` |
| About → briefing, `/pbi`, API | **missing** (About links only to `/secretariat`, `/system/resources`) | `/about` |

## 3. Links, dead ends, duplicates, labels, way-finding

**Links of `/`.** All 38 internal links return 200. Area rows open the correct `<details>` (`id="area-…"` present, `open` from `?area=`). System rows hit existing `#group-…` anchors. Body rows open the 4 body pages. Report rows go to a Reports list with one row (`?q=S/2026/759`); the user must click again to read the report. Compare rows open the pair. "All 43,092 documents" opens the Documents tab.

**Dead ends.** Focal-point sheet. Entity page "Asked by" bars. Light body pages (`/bodies/CND` etc.) have no inbound link in D. `/pbi`.

**Duplicated paths.**
- Entity: panel (Entities tab) and page (`/programme`), with different content (panel has reports, contacts, cross-citations; page has none of them).
- Compare: `/compare`, the sheet's external Diff viewer, and the "UN Document Diff Viewer" card in Further resources on `/` (`LandingD.tsx:447` → `app/secretariat/FurtherResources.tsx:27`).
- `/secretariat/how` and `/secretariat/compare-versions` still render full pages in D (200), not redirects (`app/secretariat/how/page.tsx:22`, `compare-versions/page.tsx:22` redirect only for `scroll`).

**Wrong or misleading labels and counts.**
- "Human Rights 1 entities", "Disarmament 1 entities" (`LandingD.tsx:324`).
- "years covered 1945–2026" next to "all documents … since 1946" (`lib/en_text_contents.ts:130`).
- Compare examples: paragraph counts differ by one from the compare page (landing 46 → **57**, page "58 paragraphs in the newer version"; 76 vs 77; 82 vs 83). Landing title "Security Council resolution 2743 (2024) [on extension …]" vs page h1 "Extension of the mandate …".
- Bodies tab: "Also cited — Treaties and sources that are not UN bodies" lists "Other UN bodies" (`FamiliarView.tsx:509-523`).
- Search group "Offices" and body page "cited … by 61 offices" vs tab "Entities".
- `/bodies/CND` "Newest documents" lists GA resolutions (A/RES/66/2 non-communicable diseases, A/RES/61/3 appointment of the SG). This looks wrong; check `getBodyNewest` data (`lib/data/body-pages.ts:42-58`) before any link goes there.
- "On this page" labels differ from the h2: "UN System" / "And beyond the Secretariat?", "Whom to contact" / "Whom to contact?", "Compare versions" / "What changed in a resolution?" (`LandingD.tsx:63-72`).

**Way-finding (tab bar vs breadcrumb).**
- Tab pages: tab bar, no crumb. Correct.
- Document page: `UN Mandate Registry › UN Secretariat › Documents › A/RES/80/137`. "UN Secretariat" and "Documents" both go to `/secretariat` (`Breadcrumbs.tsx:69-70`).
- Body page (4 main): correct trail (`app/bodies/[body]/page.tsx:291-297`).
- Light body page: old trail "Mandates › Who asks" to `/secretariat#who-asks`; that anchor does not exist on the D Documents tab (`app/bodies/[body]/page.tsx:574-577`).
- Entity page: "UN Mandate Registry" goes to `/secretariat`, area has no link, no "UN Secretariat › Entities" (`app/programme/page.tsx:99`, `ProgrammePage.tsx:152-195`).
- Compare pair: `Mandate Registry › Compare versions`, last crumb without link, so no crumb back to the empty form (`Breadcrumbs.tsx:83`).
- Focal points and UN System: no crumb (`RootLayoutClient.tsx:46-48`). For Focal points, Compare, About, the header lights nothing, because they sit under "More" (`SiteHeader.tsx:177-186`).

## 4. Top 12 problems, ranked by user harm

1. **The entity is not one destination.** Entities-tab rows open a panel; document page chips, organization panel and budget-structure rows go to the table. Panel and page show different things. Fix: decide 07 §5.4. For A: rows link to `/programme?entity=` (`OfficePanel.tsx:82`), document chips to the same (`app/mandate/[...segments]/page.tsx:151`, `CitationCounts.tsx:221`), org links in `data/un-system.json`. **Large** (A); retargeting the three links only: small.
2. **The entity page is a dead end.** No reports, no contacts, "Asked by" bars without links, no cross-citations (B3, B4, B5, A3). Fix: in `app/programme/page.tsx` add "Reports of DESA" (`/secretariat/reports?office=`) and "N focal points" (`/focal-points/directory?q=`) in the children slot; pass a body link builder to `ProgrammePage.tsx:493-510` through `links` (shared component, keep the other sites unchanged). **Large.**
3. **Sheet ≠ page.** Every click opens the classic sheet: body and agenda go to the table, reports to the Digital Library, versions to the external Diff viewer. Fix now: change the targets in `MandateMetadata.tsx:95,127` (body page), `lib/text-analytics.ts:32` (`/compare?a=&b=`), add a Reports `?q=<symbol>` link next to `SgReportList`. **Small** for the targets; Reader in the modal: large.
4. **Three compare tools.** Remove the Diff viewer card from Landing D (`LandingD.tsx:447`: give `FurtherResources` a flag to drop it) and fix the sheet target (see 3). **Small.**
5. **A2 has no path.** The agenda view is gone in D and the body page has no "related items". Fix: show related items under each agenda row on the body page (data is in `getProgressiveAgendaPageData`), or keep the old view one more round. **Large.**
6. **Focal-point sheet is a dead end.** Add "Go to the DESA page" for Secretariat entities in `components/focal-points/DirectorySummaryPanel.tsx`. **Small.**
7. **Breadcrumbs disagree.** Entity page goes to `/secretariat` and lacks "UN Secretariat › Entities"; light body page has the old trail with a broken anchor; document trail has two crumbs to one URL. Fix: `app/programme/page.tsx:99` home `/`, add section crumbs; replace `app/bodies/[body]/page.tsx:574-577` with `Breadcrumbs`; set "UN Secretariat" crumb in `Breadcrumbs.tsx:69` to no link or drop it. **Small.**
8. **Budget impact is not reachable** (A4), and About does not link the briefing or the API. Add three links on `/about` (and "Budget impact" under More in `SiteHeader.tsx:89-94`). **Small.**
9. **Smaller bodies.** Bodies tab and search send them to the table, while `/bodies/<code>` exists and seems to show wrong documents (CND). Fix: check `getBodyNewest` data first; then link `FamiliarView.tsx:497` and `lib/suggest/links.ts:12` to the light page. **Large** (data check).
10. **Agenda links take a redirect hop and land in a closed group.** Point `components/reader/answers.ts:21` straight at `/bodies/<b>?session=N#item-<t>`; open the `<details>` that holds the hash target (`AgendaTable.tsx:176-180`). **Small.**
11. **Wrong or misleading labels and counts.** "1 entities" (`LandingD.tsx:324`); 1945 vs 1946; compare paragraph counts off by one (`lib/data/questions-home.ts` vs the compare count rule); raw SC title in the compare examples; "Other UN bodies" under "not UN bodies"; "Offices" in search for D (`suggestions.ts:150`). **Small.**
12. **Extra hops and stray pages.** Landing report rows open a one-row list (link to `docs.un.org` like the tab does, `LandingD.tsx:349`); `/secretariat/how` and `/secretariat/compare-versions` render in D (redirect to Reports and `/compare`); "On this page" labels differ from the h2. **Small.**
