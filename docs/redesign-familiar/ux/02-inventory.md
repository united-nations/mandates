# Mandate Registry: inventory of pages and navigation

Source of evidence:

- Crawl of the dev server `http://localhost:3017` with `curl`, on 2026-12-11. One crawl with cookie `mandates-home=landing` ("Landing A"). One crawl with cookie `mandates-home=scroll` (the default layout). `<!-- -->` removed before parsing. Raw HTML and link lists are in `~/.cache/claude-dev/crawl/{landing,scroll}/`.
- Code of `/home/agent/worktrees/mandates-redesign-familiar/website` (commit `4551cebd`). All file paths below are relative to `website/src/` unless they start with `website/`.
- The crawl sees only server-rendered (SSR) HTML. For links that only the browser makes (client components, panels, sheets, popovers), the source is the code, with `file:line`.

Terms:

- **Landing** = layout `landing` ("Landing A"). Layout `landing-d` ("Landing D") uses the same code paths: no file has a branch for `landing-d` (`isLanding()` in `lib/home-layout.ts:26` is true for both).
- **Scroll** = layout `scroll`, the default (`DEFAULT_HOME_LAYOUT`, `lib/home-layout.ts:17`).
- **Tabs** = layout `tabs`. Not crawled. It is noted only where it changes reachability.
- The layout comes from `?home=` first, then cookie `mandates-home`, then `scroll` (`lib/home-layout-server.ts`). `LayoutBand` writes the cookie when the URL has `?home=` (`components/familiar/LayoutBand.tsx:123-127`).
- "Soft redirect" = the server answers HTTP 200 and the body has `NEXT_REDIRECT;replace;<target>;307` and `<meta http-equiv="refresh">`. This occurs when a page calls `redirect()` while it streams. Real HTTP 307/308 redirects come from `website/next.config.ts`.

---

## 0. Global chrome (on every page)

### 0.1 Site header (`components/SiteHeader.tsx`, client component)

The header is a client component. The server always renders the **default** set. In Landing, the browser changes the items after hydration (`SiteHeader.tsx:159-160`, `lib/home-layout-client.ts:36-41`). Thus the SSR HTML of the Landing crawl shows the default items. The table gives what the reader sees after hydration.

| Item | Scroll (default) | Landing / Landing D |
|---|---|---|
| Logo "United Nations / Mandate Registry" | `/secretariat` | `/` (`SiteHeader.tsx:193`) |
| "Beta Version" badge, tooltip link "About page" | `/about` | `/about` (`SiteHeader.tsx:212-217`) |
| Inline items (lg and up) | "UN Secretariat View" `/secretariat`; "UN System View" `/system/resources` | "UN Secretariat" `/secretariat`; "UN System" `/system/resources`; "Focal points" `/focal-points/directory`; "Compare" `/secretariat/compare-versions` (`SiteHeader.tsx:73-79`) |
| "More" menu (below lg: "Menu", it also holds the inline items) | "Technical briefing" `/technical-briefing`; "Focal points" `/focal-points/directory`; "About" `/about` (`SiteHeader.tsx:69-71`) | "Technical briefing" `/technical-briefing`; "About" `/about` (`SiteHeader.tsx:80`) |
| Search button (also keys `/`, Ctrl+K, Cmd+K) | opens the search dialog (0.3) | same |

Active item: `/secretariat/*` lights "UN Secretariat"; `/system/*` lights "UN System". In Landing, `/secretariat/compare-versions` and `/compare*` light "Compare" (`SiteHeader.tsx:161-170`). `/`, `/bodies/*`, `/programme`, `/mandate/*`, `/about` light nothing in the inline row.

### 0.2 Site footer (`components/SiteFooter.tsx`, shared `@un-eosg/ui` footer)

- "For AI agents" → `/llms.txt` (`SiteFooter.tsx:29`).
- "Donate" → `https://www.un.org/en/about-us/how-to-donate-to-the-un-system`.
- UN links → `www.un.org/en/...` (A-Z Site Index, Contact, Copyright, FAQ, Fraud Alert, Privacy Notice, Terms of Use), "United Nations" → `https://www.un.org/en/`.
- Social → YouTube, Instagram, Flickr, Facebook, Twitter (UN accounts).
- No link to any registry page except `/llms.txt`.

### 0.3 Search dialog (`components/search/HeaderSearch.tsx`, client only)

Opened by the header search button, by keys `/`, Ctrl+K, Cmd+K, and by the large search field (`HomeSearchField.tsx:23`) on `/` (Landing), on `/secretariat` (Scroll) and on every Secretariat page in Tabs. Data from `GET /api/suggest?q=` (`components/search/suggestions.ts:42-46`).

The suggestion index (`lib/suggest/load.ts`, `lib/suggest/search-index.ts`) gives raw hrefs. The dialog changes some of them with `onSitePages()` (`HeaderSearch.tsx:55`, `suggestions.ts:126-150`) before it navigates (`HeaderSearch.tsx:116-119, 258`). Final targets:

| Row | Raw href in index | Final target after the dialog |
|---|---|---|
| "Search all documents for “…”" (first row) | — | `/secretariat?keyword=…#mandates` (`suggestions.ts:83-87`, `HeaderSearch.tsx:125`) |
| Document (one row per series) | `/mandate/<symbol>` (`search-index.ts:321, 341`) | same → mandate sheet (soft navigation) |
| Year chips of a document row | `/mandate/<symbol>` (`search-index.ts:344-346`) | same → mandate sheet |
| Body, one of GA, SC, ECOSOC, HRC | `/secretariat/agenda-items?agenda_body=X` (`lib/suggest/links.ts:9-13`, `load.ts:95`) | same |
| Body, other | `/secretariat?organ=X#mandates` | same |
| Entity ("office") | `/programme?entity=X` (`load.ts:109`) | **changed** to `/secretariat?entity=X#mandates` (`suggestions.ts:104-109, 140-147`) |
| Subject | `/secretariat?view=current&subject=…` (`load.ts:122`) | `view` removed: `/secretariat?subject=…#mandates` (`suggestions.ts:158-163`) |
| Agenda item | `/bodies/<BODY>?session=N#item-T` (`load.ts:153, 168, 180`) | **changed** to `/secretariat/agenda-items?agenda_body=BODY&agenda_session=N` (`suggestions.ts:114-123`); the `#item-` anchor is dropped |
| Report of the Secretary-General | `/secretariat/reports?q=<symbol>` (`load.ts:190`) | same |
| Example words (empty dialog: "A/RES/79/1", "climate", "Haiti", "DESA", "pattern of conferences") | — | fill the field only (`HeaderSearch.tsx:29-35, 208`) |

Result: search suggestions **never** lead to `/bodies/*` or `/programme`.

### 0.4 Prototype bands (tooling, not part of the design)

- `LayoutBand` (`components/familiar/LayoutBand.tsx`): dark band with "Scrolling", "Tabs", "Landing A", "Landing D". Each link is the same page and query with `?home=<id>` (`LayoutBand.tsx:128-136`). Plus a "Sources" switch (`?sources=1`, `components/look/SourceOverlay.tsx:104-131`). Shown on `/` (Landing) and on every page that uses `SecretariatHeader` (all `/secretariat*` pages).
- `PrototypeBar` (`components/versions/PrototypeBar.tsx`): "New page" badge and "Sources" switch. No links. Shown on `/bodies/*` and `/programme`.
- No band on `/system/resources`, `/focal-points/directory`, `/mandate/*`, `/compare`, `/about`, `/technical-briefing`, `/pbi`.

### 0.5 Global breadcrumb rule (`components/RootLayoutClient.tsx:32-70`, `components/familiar/Breadcrumbs.tsx:55-71`)

The layout shows a breadcrumb above `<main>` when all of these are true: no mandate sheet is open, the path is not a "section page", the path is not `/diff`, and `trailFor()` returns a trail. Section pages (no layout breadcrumb): `/secretariat`, `/secretariat/{entities-and-programs, agenda-items, reports, who-asks, who-implements, how, compare-versions}`, `/system`, `/system/resources`, `/focal-points/directory`, `/programme`, `/bodies/*`. Details in section 4.

---

## 1. Pages

Legend for "Linked from":

- **H** = site header (inline or More menu), **T** = tab bar or subtab bar of a layout, **C** = within content of other pages only, **S** = search suggestions only, **O** = orphan (no link on the site; only typed URL, redirect, sitemap or prototype band).
- Layout columns give what differs. Where no layout is named, the page is the same in both.

### 1.1 Home and Secretariat pages

| Route (typical params) | h1 (Landing / Scroll) | Purpose | Main components | Linked from |
|---|---|---|---|---|
| `/` | Landing: "See what the UN is asked to do". Scroll: soft redirect to `/secretariat` (keeps `?home=`) (`app/page.tsx:31-38`). | Landing page: entry to the four sections. | `LayoutBand`, `LandingPage` → `HeroEntries` (figures, 4 entry cards, `HomeSearchField`), `DocumentsTable` (5 most-cited documents), `AreaMosaic` (9 priority areas), "Whom to contact" (`FocalSearch` form), `SisterSites` ("One entity, three views"), "What is a mandate?", `FurtherResources` without sister sites (`components/familiar/landing/LandingPage.tsx`, `parts.tsx`). | Landing: H (logo). Scroll: not a page. |
| `/secretariat` (`keyword`, `organ`, `entity`, `subject`, `start_year`, `end_year`, `document_type`, `agenda_item`, `agenda_scope`, `related_scope`, `budget_location`, `crossCitingEntity`, `cited`, `section`, `subprogramme`, `budget_document`, `ppb_version`, `group`, `sort_by`, `page`, `limit`, `mode`, `office`, `area`, `table`; legacy `view=current` is ignored; `#mandates`, `#mandate=<symbol>`) | Landing: "Documents". Scroll: "See what the UN is asked to do." | Landing: subtab "Documents" = the documents table. Scroll: the whole home on one page: questions 1-4, Compare band, Further resources. | `FamiliarView` (`components/familiar/FamiliarView.tsx`): `SecretariatHeader`, `OpenSharedMandate`, `ScrollToTable`, `SentenceFilter`, `MandateExplorerServer` (table + `ExportMenu`, `SortToggle`), "What is a mandate?" + `SidebarExamples` carousel. Scroll adds `HomeSearchField`, `ScrollSpyNav` "On this page", sections 2 (`ChamberCards`, other bodies), 3 (priority areas with `OfficeRows` + office panel), 4 (latest 5 linked reports), `CompareBand`, `FurtherResources`. | H, T (Landing subtab "Documents"), C (many). |
| `/secretariat/who-asks` | Landing: "Bodies". Scroll: soft redirect to `/secretariat#who-asks` (keeps `home`, `ppb_version`, `office`) (`app/secretariat/who-asks/page.tsx:22-30`). | Landing: subtab "Bodies", view "The bodies": the 4 main bodies, other bodies, "Also cited". | `FamiliarView tab="who-asks"`: `ChamberCards` (href overridden to agenda page, `FamiliarView.tsx:470-476`), lists of other bodies. | Landing: T. Scroll: C (anchor only). |
| `/secretariat/agenda-items` (`agenda_body`=GA/SC/ECOSOC/HRC, `agenda_session`; `#item-<token>`) | Landing: "Bodies". Scroll: "Agenda items of the four main bodies". | Agenda of one body and session; mandates and related items per item. | `SecretariatHeader`, `AgendaItemsView` (client: body picker, session picker, table, `RelatedItemsCell`). In Tabs the body picker is hidden (`app/secretariat/agenda-items/page.tsx:88`). | Landing: T (view "Agenda items"), C. Scroll: C. Also S (bodies, agenda items). |
| `/secretariat/who-implements` (`area=<slug>`, `office=<code>`, `#area-<slug>`) | Landing: "Entities". Scroll: soft redirect to `/secretariat#who-implements` (keeps `home`, `ppb_version`, `office`, `area`). | Landing: subtab "Entities", view "By priority area": entities by priority area; a row opens the office panel. | `FamiliarView tab="who-implements"`: `<details>` per area, `OfficeRows` + `SidePanel` (office panel, 2.2). | Landing: T, C (`/` area tiles, "All 107 entities"). Scroll: C (anchor). |
| `/secretariat/entities-and-programs` | Landing: "Entities". Scroll: "Entities and their programmes". | Budget structure (parts, sections, programmes, subprogrammes) with citation counts and expenditure. | `SecretariatHeader`, `EntitiesProgrammesTable` (client). | Landing: T (view "By budget structure"), C. Scroll: C ("Browse by budget structure"; mandate sheet "Implementing entities"). |
| `/secretariat/how` | Landing: "Reports". Scroll: soft redirect to `/secretariat#how` (keeps `home`, `ppb_version`, `office`). | Overview: figures and the latest 5 linked reports. | `FamiliarView tab="how"`. | Landing: **O** (it is in the "Reports" subtab paths, but no link points to it; only `LayoutBand` self-links). Tabs: T. Scroll: C (anchor). |
| `/secretariat/reports` (`q`, `body`, `office`, `year`, `series`, `agenda`, `item`, `page`) | Landing: "Reports". Scroll: "Reports of the Secretary-General". | All linked reports of the Secretary-General, filterable, 50 per page. | `SecretariatHeader`, `FilterForm` (GET form to itself), filter chips, report rows, pager (`app/secretariat/reports/page.tsx`). | Landing: T (subtab "Reports"), C (`/` hero entry). Scroll: C. Also S. Redirect `/reports` → here. |
| `/secretariat/compare-versions` | Landing: "Compare versions". Scroll: soft redirect to `/secretariat#compare`. | 3 example pairs (GA, SC, HRC) and a form to compare any two symbols. | `SecretariatHeader` (title only, no subtabs), `CompareBand` (`components/redesign/CompareBand.tsx`). | Landing: H ("Compare"), C (`/` hero entry). Tabs: T. Scroll: C (anchor `#compare`). |

### 1.2 Bodies, programme, documents, comparison

| Route (typical params) | h1 | Purpose | Main components | Linked from |
|---|---|---|---|---|
| `/bodies/GA` (`session=71..81`, `#agenda-title`, `#item-<token>`) | "General Assembly" | Body page: chamber photo, facts, agenda of one session with mandates and reports per item, the other 3 main bodies. | `PrototypeBar`, own breadcrumb, `AgendaTable`, `ChamberCards` (default href `/bodies/X`) (`app/bodies/[body]/page.tsx:133-345`). | **O** in effect: only from the other `/bodies/*` pages (`ChamberCards.tsx:16`). Search index has the links but the dialog rewrites them (0.3). Not in sitemap. |
| `/bodies/SC` (`session=2022..2026`) | "Security Council" | Same; "What the Council considered in 2026", no Reports column. | Same. | Same as GA. |
| `/bodies/ECOSOC` (`session=2023..2027`) | "Economic and Social Council" | Same; opens at 2027 session. | Same. | Same as GA. |
| `/bodies/HRC` (`session=49..63`) | "Human Rights Council" | Same; opens at 63rd session. | Same. | Same as GA. |
| `/bodies/CSW` (any other mandating body, e.g. CND, CPD, ECA) | "Commission on the Status of Women" | Light body page: figures, newest documents (12 for CSW), entities that cite them. | `PrototypeBar`, own breadcrumb, `LightBodyPage` (`app/bodies/[body]/page.tsx:351-445`). | **O** (no link anywhere). Lower case (`/bodies/csw`, `/bodies/ga`) soft-redirects to the canonical code. Non-mandating codes (`/bodies/Charter`, `WTO`, `Other`) give 404. |
| `/programme?entity=DESA` | "DESA Department of Economic and Social Affairs" | Shared programme page (same on 3 sites): mandates, resources, results, subprogrammes, all cited documents. | `PrototypeBar`, `ProgrammePage` (`components/look/ProgrammePage.tsx`) with its own breadcrumb, `CitedDocuments` (`app/programme/page.tsx`). | C only: office panel link (ppb entities only), light body page chips (orphan), programme page itself. Not S (rewritten). Not in sitemap. |
| `/programme?entity=DESA&sp=9-1` | "Subprogramme 1 Intergovernmental support and coordination for sustainable development" | Same for one subprogramme. | Same. | C: entity programme page subprogramme cards; office panel subprogramme rows (`AcrossSitesInline`). |
| `/programme` (no or unknown `entity`) | "Choose a programme" | List of all entities in the budget snapshot; picker. | `Missing` (`app/programme/page.tsx:225-276`). | **O**. `/programme/?…` → 308 to `/programme?…`. |
| `/mandate/<symbol>` (hard load; `ppb_version`, plus list params kept) | Document title, e.g. "Disaster risk reduction" | Full page of one document. Two forms: **Reader** (parsed text exists: answers "Who asks / Who implements / How: latest report / What changed", text with change badges, "In this registry" details) or **Classic** (header, metadata, registry sections, paragraphs). | `ReaderView` (`components/reader/ReaderView.tsx`) or `MandateDetailHeader` + `MandateMetadata` + `MandateVersionHistory` + `CitationCountsWithExpenditure` + `MandatedSgReportsBlock` + `MandateTopics` + `ParagraphsSection` (`app/mandate/[...segments]/page.tsx`). | C (very many); hard loads; "Open full page" in the sheet; S (documents) only as a sheet. `/mandate/<symbol>.json` is rewritten to the API. |
| `/mandate/<symbol>` (soft navigation) = **mandate sheet** | Sheet heading h2 = title (page behind keeps its h1) | Same document as a right-side sheet over the current page. See 2.1. | `app/@modal/(.)mandate/[...segments]/{layout,page}.tsx`, `MandateDetailSheet`. | Every in-app `/mandate/` link with a soft navigation, from any page. |
| `/compare` (no params) | "What changed in a resolution?" | Comparison start page: symbol picker, 3 examples (HRC, GA, SC; other pairs than `/secretariat/compare-versions`). | `SymbolPicker`, example cards (`app/compare/page.tsx:99-149`). | **O** as a target with no params. Also shown, with an error line, when a symbol is not found. |
| `/compare?a=<older>&b=<newer>` (`view=side\|inline\|changes`, `#b-<para>`); `?b=` alone takes the previous version; `?a=` alone takes the newer one | Title of the newer document | Paragraph-by-paragraph comparison. | `SymbolPicker` (with "Read" links per document), `CompareView`, `MiniMap`. | C: `CompareBand` pairs and form, `/compare` examples, mandate Reader ("Compare with …", "See what changed", "Reworded" badges). |

### 1.3 System, focal points, information pages

| Route | h1 | Purpose | Main components | Linked from |
|---|---|---|---|---|
| `/system/resources` (`org=<code>`, `#group-<key>`) | "UN System organizations" | Directory of 50 UN System organizations by type; principal organs band; org panel. | `SystemDirectory`, `DirectoryExplorer` (search, group jump list, cards), `OrgPanel` (2.3), `PrincipalOrgans` (`components/system-directory/*`). | H, C (`/` hero entry "UN System"). Redirects `/system`, `/system-new` (soft), `/contact`, `/contacts`, `/system/contacts` (307). |
| `/focal-points/directory` (`q=<text or entity code>`) | "Find the right person to talk to." | Table of entity focal points; search; record sheet. | `DirectorySummaryTable`, `DirectorySummaryPanel` (2.4) (`app/focal-points/directory/page.tsx`). | H, C (`/` "All focal points" and `FocalSearch` form `?q=`, office panel `?q=CODE`, org panel `?q=CODE`). Not in sitemap. |
| `/about` | "About the mandate registry" | Purpose, methodology and data sources. | Static text with external links (`app/about/page.tsx`). | H (More), header Beta tooltip, C ("How the registry is made" on `/` and `/secretariat`), `/openapi` back link. Redirect `/methodology`. |
| `/technical-briefing` | "Technical Briefing on the Mandate Registry 2026" | Video with chapter list. | `TechnicalBriefingVideo` (YouTube embed; chapter links `youtube.com/watch?v=…&t=Ns`, `TechnicalBriefingVideo.tsx:62`). | H (More) only. |
| `/pbi` | "Programme Budget Implications" (client render; SSR shows "Loading PBI data...") | Table of PBI amounts per resolution, by year, from `/data/pbi_dashboard.json`. | `app/pbi/page.tsx` ('use client'). | **O** (no link on the site, not in sitemap). |

### 1.4 Routes that are not pages for readers

| Route | What it is |
|---|---|
| `/performance/secretariat`, `/performance/mandate/<symbol>` | Benchmark pages. Without `ENABLE_PERFORMANCE_BENCHMARK=1` they give a 404 body with HTTP 200. Dev server: 404. **O**. |
| `/llms.txt` | Text for AI agents. Footer link. Redirect `/developers` → here. Points to `mandates.un.org/mandate/…`, `/secretariat`, `/api/v1/documents`. |
| `/openapi` (HTML, Swagger UI), `/openapi.json` | API reference. One link back to `/about`. **O** (no link from the site). |
| `/api/v1/{documents, documents/<symbol>, exports, agendas, programmes, reference}` | Public API. `/api/v1/exports?…&format=` is the target of the Download menu of the table (`components/ExportMenu.tsx:48-56, 89`). |
| `/api/suggest`, `/compare/suggest`, `/api/secretariat/directories`, `/api/performance/result/<id>`, `/api/health` | Data endpoints for client components. |
| `/og/mandate` | Open Graph image. |
| `/sitemap.xml`, `/sitemap/<n>.xml` | Sitemap. Non-document entries: `/secretariat`, `/secretariat/agenda-items`, `/secretariat/entities-and-programs`, `/about`, `/technical-briefing`, `/system/resources`. Then about 44,000 `/mandate/…` entries. |

### 1.5 Redirects (`website/next.config.ts`)

| From | To | Kind |
|---|---|---|
| `/reports` | `/secretariat/reports` | 307 |
| `/contact`, `/contacts`, `/system/contacts` | `/system/resources` | 307 |
| `/secretariat/analytics` | `/secretariat` | 307 |
| `/organs`, `/entities`, `/subjects` | `/secretariat#organs`, `#entities`, `#subjects` | 307 (the anchors do not exist in any layout) |
| `/resources` | `/secretariat#resources` | 307 (anchor exists only in Scroll) |
| `/methodology` | `/about` | 307 |
| `/developers` | `/llms.txt` | 307 |
| `/ppb2027` | `https://mandate-housekeeping.un-two-zero.dev/` | 308 |
| `/diff` (query kept) | `https://diff.un-two-zero.org/` | 308 |
| `/system`, `/system-new` | `/system/resources` | soft (page `redirect()`) |
| `/` (Scroll, Tabs) | `/secretariat` | soft |
| `/secretariat/{who-asks, who-implements, how, compare-versions}` (Scroll) | `/secretariat#{who-asks, who-implements, how, compare}` | soft |
| `/bodies/<lower case>` | `/bodies/<code>` | soft |
| `/programme/?…` | `/programme?…` | 308 (trailing slash) |

---

## 2. Overlays that act like pages

### 2.1 Mandate sheet (intercepting route `@modal/(.)mandate/[...segments]`)

- **Opens by:** any soft navigation to `/mandate/<symbol>` from any page: table rows and symbols (`components/table/MandateDataTable.tsx:175-181, 260, 296`; `MandateCompactList.tsx:43-52, 120`), landing "documents cited most", sidebar example card (`ExampleCarousel.tsx:46-47`, href from `SidebarExamples.tsx:146`), report rows, body pages, programme pages, Reader links, search dialog documents. Also a shared link `/secretariat?…#mandate=<symbol>` on `/secretariat`: `OpenSharedMandate` pushes `/mandate/<symbol>?…` (`components/OpenSharedMandate.tsx:9-27`, `lib/sidebar-link.ts:3-7`). A hard load of `/mandate/<symbol>` gives the full page, not the sheet.
- **URL state:** the address bar shows `/mandate/<symbol>?<params of the list>`; `getMandateUrl()` keeps the list params (`components/table/MandateColumns.tsx:294-314`). The page behind stays rendered. No layout breadcrumb while the sheet is open (`RootLayoutClient.tsx:31-51`).
- **Header controls** (`components/MandateDetailSheet.tsx`): "View PDF" → `mandate.link` (`documents.un.org/api/symbol/access?...`) (`:141`); "Copy link to this sidebar" → copies `/secretariat?<qs>#mandate=<symbol>` (`:95-110`); "Open full page" → plain `<a>` to the same `/mandate/…?qs`, a hard navigation to the full page (`:176-180`); "Close" → `router.back()` (`:113, 183`).
- **Content and out-links** (classic sections, not the Reader):
  - "Who adopted this document and its mandates?" (`MandateMetadata.tsx:41-42, 85, 95, 127, 153`): document type → `/secretariat?document_type=…`; body → `/secretariat?organ=…`; agenda item → `/secretariat?agenda_item=…`; year → `/secretariat?start_year=Y&end_year=Y`.
  - "What other versions does this mandate have?" (`MandateVersionHistory.tsx:104-105, 172`): each version → `/mandate/<symbol>` (stays in the sheet); "Compare" → **external** `https://diff.un-two-zero.org/?symbol1=…&symbol2=…` (`DocumentTextMetrics.tsx:35, 69`, `lib/text-analytics.ts:24-32`).
  - "Who cites this mandate in the budget?" (`CitationCounts.tsx:112, 329-330`): arrow per entity/subprogramme → `/secretariat?budget_location=…[&ppb_version=]`; "Implementing entities" → `/secretariat/entities-and-programs`; expenditure evidence → source URL (Open UN) (`ExpenditureAmount.tsx:110, 125`).
  - "Which reports were submitted under this mandate?" (`SgReportList.tsx:56-57, 118, 205`): report symbol → `https://digitallibrary.un.org/record/<recid>`; linked mandate symbol → `/mandate/<symbol>`.
  - "What subjects does this mandate have?" (`MandateTopics.tsx:71`): each subject → `/secretariat?subject=…`.
  - "What's in this document?" (`ParagraphsSection.tsx:1999, 2100, 2367, 3037`): in-page paragraph anchors; external links inside paragraph text; "View source document" → `documents.un.org`.
- A link to `/secretariat?…` closes the sheet (the `@modal` slot falls back to `app/@modal/default.tsx`).

### 2.2 Office (entity) panel, `?office=<code>`

- **Opens by:** a row button in a priority area of "Who implements" (`components/redesign/OfficePanel.tsx:84`). Pages: `/secretariat` (Scroll, `#who-implements`), `/secretariat/who-implements` (Landing, Tabs). No other page renders `OfficeRows`.
- **URL state:** `?office=<code>` with `history.replaceState` (no history entry) (`OfficePanel.tsx:41-57`). A link with `?office=` opens it. `?area=<slug>` opens the `<details>` of one area (`FamiliarView.tsx:565-568`).
- **Container:** `SidePanel` (Radix Dialog) (`components/look/SidePanel.tsx`); title = entity name; eyebrow = priority area.
- **Out-links:**
  - "Show these N documents in the table" → `/secretariat?entity=<code>#mandates` (`:173, 187`).
  - "Who asks": bar list of bodies, no links (`:195-220`).
  - "Cross-citations": each other entity → `/secretariat?entity=<code>&crossCitingEntity=<other>#mandates` (`:238-244`).
  - "Resources": "Open UN" → `https://open.un-two-zero.org/secretariat/programme-budget/#regular-budget=<node>` (ppb only) (`:281`).
  - "Results": "What <code> reports it achieved, on UN Results" → `https://results.un-two-zero.org/secretariat/results/?by=entity:<id>` (`:293`).
  - "Contacts": "N focal points of <code>" → `/focal-points/directory?q=<code>` (`:305-311`).
  - "N subprogrammes": per subprogramme `AcrossSitesInline` (`components/redesign/AcrossSites.tsx:91-108`): documents → `/secretariat?ppb_version=…&budget_location=…#mandates`; resources → Open UN node; results → `…/secretariat/results/?by=programme:<id>:<sp>`.
  - "<code> programme page: all documents, resources and results" → `/programme?entity=<code>` (ppb entities only; peacekeeping entities have none) (`:357-365`).

### 2.3 System organization panel, `?org=<code>`

- **Opens by:** a card in `/system/resources` (`components/system-directory/DirectoryExplorer.tsx:126, 138`).
- **URL state:** `?org=<code>` with `history.replaceState` (`DirectoryExplorer.tsx:17-27, 44`); close removes it (`:152`).
- **Card out-links** (also in SSR): "Mandates" pill → `/secretariat` (UN Secretariat card) or `/secretariat?entity=<code>#mandates` (`:255`, `lib/system-directory.ts:162-165`); "UN Results" → `https://results.un-two-zero.org/system/organizations/?org=<code>` (`:262`); "Open UN" → `https://open.un-two-zero.org/system/organizations/?year=<y>#entity=<code>` (`:272`).
- **Panel out-links** (`components/system-directory/OrgPanel.tsx`): governing bodies → their official URLs (`:177`); contacts → `mailto:` or URLs (`:216`); founding texts and plans/finances/results → external resource URLs (`:239`); "N focal points of <code>" → `/focal-points/directory?q=<code>` (`:123-124`); "Across the sites": Mandates → as the pill (`:270`), Open UN (`:282`), UN Results (`:296`); "Official website of …" (`:158`).
- **Defect:** the UN Women card and panel link to `/secretariat?entity=UN-Women#mandates`. That filter gives "No mandates found matching the current filters." The registry code is `UN Women` (with a space); `/secretariat?entity=UN+Women` gives rows. Source: `data/un-system.json:1232`.

### 2.4 Focal-point record sheet

- **Opens by:** a click on a row of the table on `/focal-points/directory` (`components/focal-points/DirectorySummaryTable.tsx:116-118, 306`).
- **URL state:** none. React state only (`DirectorySummaryTable.tsx:81`). No expand control, no shareable URL (by design, `DirectorySummaryPanel.tsx:36-50`). `?q=` sets only the first search text.
- **Out-links:** `mailto:` (`DirectorySummaryPanel.tsx:309`), `tel:` (`:195`). Coverage claims are chips without links. Close only.

### 2.5 Other overlays and popovers

| Overlay | Where | Opens by | URL state | Out-links |
|---|---|---|---|---|
| Search dialog | all pages | header button, `/`, Ctrl/Cmd+K, `HomeSearchField` | none | see 0.3 |
| "More" / "Menu" dropdown | all pages | header button | none | see 0.1 |
| Beta tooltip | all pages | hover/focus on badge | none | `/about` |
| Download menu | documents table | "Download" | none | `/api/v1/exports?<filters>&format=<csv…>` |
| Column picker, column header filters, sentence-filter selects, sort toggle | documents table | buttons | change `/secretariat?…` params | same page |
| "On this page" bar (Scroll) | `/secretariat` | shows after question 1 scrolls away | none | `#what`, `#who-asks`, `#who-implements`, `#how`, `#compare` (`FamiliarView.tsx:99-105`, `QuestionNav.tsx:33`) |
| Agenda body and session pickers | `/secretariat/agenda-items` | selects | `router.push` to `/secretariat/agenda-items?agenda_body=&agenda_session=` (`AgendaItemsView.tsx:56-57, 198, 215`) | same page |
| Related-items popover | `/secretariat/agenda-items` | "related items" cell | none | `/secretariat?related_scope=…&group=0` (`RelatedItemsCell.tsx:148, 182`, `lib/related-agenda.ts:78-79`) |
| Compare view switch and row jump | `/compare?a&b` | buttons | `?view=` and `#<row>` with `replaceState` (`CompareView.tsx:110-115, 174-176`) | none |
| Compare symbol pickers | `/compare` | typing | none | suggestions from `/compare/suggest`; submit → `/compare?a=&b=[&view=]` or `/compare?b=` (`SymbolPicker.tsx:58, 191`) |

---

## 3. Link table (edges)

Format: From → To | link text | position. Repeats are collapsed. Header and footer edges (section 0) apply to every page and are not repeated. "LB" = `LayoutBand` self-links `?home=…` on every `/secretariat*` page and on `/` (Landing).

### 3.1 `/` (Landing only)

| To | Link text | Position |
|---|---|---|
| `/secretariat` | "UN Mandate Registry" | breadcrumb (defect, see 4) |
| `/secretariat` | "UN Secretariat …" | hero entry card |
| `/secretariat/reports` | "Reports of the Secretary-General — 5,797 reports …" | hero entry card |
| `/system/resources` | "UN System — 50 organizations …" | hero entry card |
| `/secretariat/compare-versions` | "Compare versions …" | hero entry card |
| search dialog | "Search by symbol, title, …" field | hero |
| `/secretariat` | "All 43,092 documents" | section "The documents cited most" head |
| `/mandate/<symbol>` (5 rows) → sheet | document title | section row |
| `/secretariat/who-implements` | "All 107 entities" | section "Who implements, by priority area" head |
| `/secretariat/who-implements?area=<slug>#area-<slug>` (9 tiles) | area name + count | section tile |
| `/focal-points/directory?q=<text>` | "Search" (form) | section "Whom to contact" |
| `/focal-points/directory` | "All focal points" | section "Whom to contact" |
| `https://open.un-two-zero.org` | "Open UN" | section "One entity, three views" |
| `https://results.un-two-zero.org` | "UN Results" | section "One entity, three views" |
| `/about` | "How the registry is made" | section "What is a mandate?" |
| transcripts.un.org, diff.un-two-zero.org, digitallibrary.un.org, un.org/un80-initiative | resource cards | section "Further resources" |

### 3.2 Secretariat tab bars

| From | To | Link text | Position |
|---|---|---|---|
| Landing: `/secretariat`, `/who-asks`, `/agenda-items`, `/who-implements`, `/entities-and-programs`, `/how`, `/reports` | `/secretariat`, `/secretariat/who-asks`, `/secretariat/who-implements`, `/secretariat/reports` (keep `ppb_version`) | "Documents", "Bodies", "Entities", "Reports" | sticky subtab bar (`LandingSectionNav.tsx:113-145`) |
| Landing: `/who-asks`, `/agenda-items` | `/secretariat/who-asks`, `/secretariat/agenda-items` | "The bodies", "Agenda items" | view switch in page header (`LandingSectionNav.tsx:155-176`) |
| Landing: `/who-implements`, `/entities-and-programs` | `/secretariat/who-implements`, `/secretariat/entities-and-programs` | "By priority area", "By budget structure" | view switch |
| Landing: `/secretariat/how` | `/secretariat/reports` | "All linked reports" | page header (`LandingSectionNav.tsx:178-185`) |
| Landing: `/secretariat/compare-versions` | — | no subtab bar (title only) | — |
| Tabs: all `/secretariat*` | the 5 tab pages; subtabs "Overview"/"Agenda items"/"Entities and programmes"/"All reports"; level 3 GA/SC/ECOSOC/HRC on agenda page | — | tab bars (`HomeTabs.tsx:109-180`) |
| Scroll: `/secretariat` | `#what`, `#who-asks`, `#who-implements`, `#how`, `#compare` | "1 What is the UN asked to do?" … "Compare versions" | "On this page" bar |

### 3.3 `/secretariat` content (Landing shows only part 1; Scroll shows all)

| To | Link text | Position | Layout |
|---|---|---|---|
| search dialog | search field | hero | Scroll |
| `/mandate/<symbol>` → sheet | each row, symbol | table row | both |
| `/secretariat?<facet>=…` | facet chips in rows, sentence filter, column filters | table | both |
| `/api/v1/exports?…&format=` | "Download" menu | table toolbar | both |
| `/about` | "How the registry is made" | "What is a mandate?" | both |
| `/mandate/A/RES/80/137` (and 3 more in the carousel: `S/RES/1325(2000)`, `A/HRC/RES/59/15`, `A/RES/80/138`) → sheet | example card | "What a document shows when you open it" | both |
| `/secretariat/agenda-items` | "All agenda items, with related items in other bodies" | section 2 head | Scroll (in Landing HTML on `/who-asks` but `hidden`) |
| `/secretariat/agenda-items?agenda_body=GA\|SC\|ECOSOC\|HRC` | chamber card (photo, name, count) | section 2 | Scroll; Landing on `/who-asks` |
| `/secretariat?organ=<code>#mandates` (15 other bodies + 4 "Also cited": Charter, Other, UNCLOS, WTO) | body name | section 2 lists | Scroll; Landing on `/who-asks` |
| `/secretariat/entities-and-programs` | "Browse by budget structure" | section 3 head | Scroll (hidden in Landing) |
| office panel `?office=<code>` | entity row (code, name, count, spend) | section 3, per area | Scroll; Landing on `/who-implements` |
| `https://docs.un.org/en/<symbol>` | report title | section 4 "Latest linked reports" | Scroll; Landing on `/how` |
| `/mandate/<symbol>` → sheet | linked mandate symbol (up to 2 per report) | section 4 rows | Scroll; Landing on `/how` |
| `/secretariat/reports` | "All linked reports, by body, entity and year" | section 4 foot | Scroll; Landing on `/how` |
| `/compare?a=<older>&b=<newer>` (A/RES/79/206→80/138; S/RES/2692→2743; A/HRC/RES/51/9→59/15) | pair card | Compare band | Scroll; Landing on `/compare-versions` |
| `/compare?a=&b=` | "Or compare any two" form | Compare band | same |
| open.un-two-zero.org ("UN Transparency Portal"), results.un-two-zero.org ("Programme Budget Results"), transcripts, diff, Digital Library, UN80 | resource cards | Further resources | Scroll |

### 3.4 Other Secretariat pages

| From | To | Link text | Position |
|---|---|---|---|
| `/secretariat/agenda-items` | `/secretariat/agenda-items?agenda_body=&agenda_session=` | body and session selects | toolbar (client) |
| `/secretariat/agenda-items` | `/secretariat?agenda_scope=<json>&group=0` | count per item | row (client, `AgendaItemsView.tsx:515`) |
| `/secretariat/agenda-items` | `/secretariat?related_scope=<json>&group=0` | related item / cluster | row popover (client) |
| `/secretariat/entities-and-programs` | `/secretariat?ppb_version=&budget_location=<id>` | arrow per row (161 rows in SSR) | row (`EntitiesProgrammesTable.tsx:186-189, 274-275`) |
| `/secretariat/reports` | `https://docs.un.org/en/<symbol>` | report symbol/title | row |
| `/secretariat/reports` | `/mandate/<symbol>` → sheet | "Linked to <symbols>" | row |
| `/secretariat/reports` | `/secretariat/reports?<filter removed>` | filter chips | above list |
| `/secretariat/reports` | `/secretariat/reports?page=N` | "Previous", "Next" | pager |
| `/secretariat/reports` | `/secretariat/reports?q=&body=&office=&year=&series=` | filter form | toolbar |
| `/secretariat/compare-versions` | `/compare?a&b` (3 pairs), form | as Compare band | section |

### 3.5 Body pages

| From | To | Link text | Position |
|---|---|---|---|
| `/bodies/GA\|SC\|ECOSOC\|HRC` | `/secretariat`, `/secretariat#who-asks` | "Mandates", "Who asks" | own breadcrumb |
| same | `/secretariat?view=current&organ=<code>` | documents count | facts |
| same | `/secretariat?view=current&organ=<code>&cited=1` | cited count | facts |
| same | `/secretariat/reports?body=<code>` | reports count | facts |
| same | `/bodies/<code>?session=<n>#agenda-title` | session number | "Sessions" nav |
| same | `/secretariat?agenda_scope=<json>&group=0` | mandates count per item | agenda row |
| GA, ECOSOC, HRC | `/secretariat/reports?agenda=<doc>&item=<token>` | reports count per item | agenda row |
| SC | `/secretariat/reports?body=SC` | "Reports" | source note |
| same | `/bodies/<other 3>` | chamber card | "The other main bodies" |
| same | chamber photo source (UN Photo) | credit | banner caption |
| `/bodies/<small>` | `/secretariat`, `/secretariat#who-asks` | "Mandates", "Who asks" | own breadcrumb |
| same | `/secretariat?view=current&organ=<code>[&cited=1]` | counts; "All N documents" | facts; section foot |
| same | `/mandate/<symbol>` → sheet | newest document titles (12 for CSW) | "Newest documents" |
| same | `/programme?entity=<code>` | "<code> · N" chips | "Who implements" |

### 3.6 Programme pages

| From | To | Link text | Position |
|---|---|---|---|
| `/programme?entity=X[&sp=]` | `/secretariat` | "UN Mandate Registry" | own breadcrumb |
| `?entity=X&sp=Y` | `/programme?entity=X` | entity code; entity name | breadcrumb; page header |
| both | `/secretariat?ppb_version=…&budget_document=ppb&cited=1&group=0&section=…&entity=X[&subprogramme=…]` | "See all N documents" | Mandates facet |
| both | `https://open.un-two-zero.org/secretariat/programme-budget/#regular-budget=<node>` | "Open on Open UN" | Resources facet |
| both | `https://results.un-two-zero.org/secretariat/results/?by=entity:<id>` or `…by=programme:<id>:<sp>` | "Open on UN Results" | Results facet |
| both | `/mandate/<symbol>` → sheet | 5 newest; all cited documents | Mandates facet; "All cited documents" |
| `?entity=X` | `/programme?entity=X&sp=<n-m>` | subprogramme card | "N subprogrammes" |
| `/programme` (missing) | `/programme?entity=<code>[&sp=]` | entity list | section |

### 3.7 Mandate full page

Reader form (`components/reader/ReaderView.tsx`, answers built in `app/mandate/[...segments]/page.tsx:137-160`):

| To | Link text | Position |
|---|---|---|
| `/secretariat`, `/secretariat#mandates` | "UN Mandate Registry", "Documents" | layout breadcrumb |
| `documents.un.org/api/symbol/access?s=…&t=pdf` | PDF pill | header actions (`:143`) |
| `/compare?a=<prev>&b=<this>` | "Compare with the previous version" | header actions (`:147`) |
| `/secretariat/agenda-items?agenda_body=<GA\|SC\|ECOSOC\|HRC>` or `/secretariat?organ=<code>#mandates` | body name | "Who asks" (`:159`, `lib/suggest/links.ts:9-13`) |
| `/secretariat/agenda-items?agenda_body=&agenda_session=#item-<token>` | "Item N: title" (only for A/<n>/251, E/<y>/100, A/HRC/<n>/1) | "Who asks" (`:168`, `components/reader/answers.ts:20-36`) |
| `/secretariat?entity=<code>#mandates` | entity code chips | "Who implements" (`:177`) |
| `/secretariat/reports?q=<symbol>` | report symbol | "How: latest report" (`:192`) |
| `/compare?a&b`, `/mandate/<prev>` | "Compare with …", previous symbol | "What changed" (`:204, 217`) |
| `/compare?a&b&view=inline#b-<para>` | "Reworded", "Reworded (was OP n)" | paragraph badges (`:315-320`) |
| `/mandate/<cited symbol>` | cited resolution number | inside paragraph text (`ParagraphText.tsx:33-35`) |
| `#part-…`, `#<para>` | part map, "requests a report" jump, paragraph number | in-page (`:247-253, 300`; `ReaderMap.tsx:68`) |
| `https://digitallibrary.un.org/record/<recid>` | note records | "Notes" (`:337`) |
| same targets as the sheet (2.1) | version history, budget citations, reports, subjects | "In this registry" details |

Classic form: layout breadcrumb; "View PDF" (`MandateDetailUi.tsx:312`); then the same sections and out-links as the sheet (2.1).

### 3.8 Compare, system, focal points, information pages

| From | To | Link text | Position |
|---|---|---|---|
| `/compare` | `/secretariat` | "UN Mandate Registry" | layout breadcrumb |
| `/compare` | `/compare?a&b` (A/HRC/RES/50/13→59/7; A/RES/77/29→78/120; S/RES/2723→2771) | example card | "Examples" |
| `/compare?a&b` | `/mandate/<a>`, `/mandate/<b>` → sheet | "Read" | header, per document |
| `/compare?a&b` | `/compare?a=&b=[&view=]` | picker submit, suggestions | header (client) |
| `/system/resources` | `#group-<key>` | 6 group names | "Types of organization" jump list |
| `/system/resources` | org panel, card links | see 2.3 | cards |
| `/system/resources` | main.un.org, ecosoc.un.org, icj-cij.org, `mailto:` | organ pages and contacts | "The principal organs" band |
| `/focal-points/directory` | `https://mandate-focal-points.un-two-zero.org` | "here (opens in new tab)" | intro line |
| `/focal-points/directory` | record sheet; `mailto:`, `tel:` | row; e-mail, phone cells | table (client) |
| `/about` | `/secretariat` | "UN Mandate Registry" | layout breadcrumb |
| `/about` | un.org/un80-initiative, docs.un.org (A/RES/80/251, A/HRC/63/1), digitallibrary.un.org (home, search, record 4081209), documents.un.org, igov.un.org, main.un.org/securitycouncil, mandate-focal-points.un-two-zero.org/ | source names | text |
| `/technical-briefing` | `/secretariat` | "UN Mandate Registry" | layout breadcrumb |
| `/technical-briefing` | youtube.com chapter times | chapter list | below video |
| `/pbi` | `/secretariat` | "UN Mandate Registry" (label of crumb 2: "Pbi") | layout breadcrumb |
| `/pbi` | `https://docs.un.org/en/<symbol>` | resolution and stage symbols | rows (client, `pbi/page.tsx:291, 347`) |
| `/pbi` | `/diff?symbol1=&symbol2=` → 308 → diff.un-two-zero.org | compare icon | rows (client, `pbi/page.tsx:367`) |

---

## 4. Breadcrumbs

| Page | Breadcrumb source | Trail (last item = current page, no link) |
|---|---|---|
| `/` (Landing) | layout (`trailFor("/")`) | "UN Mandate Registry" → `/secretariat` › "" (empty label). **Defect:** `/` is not in the section-page list (`RootLayoutClient.tsx:32-48`), so the landing page gets a crumb with an empty last item, and the home crumb points to `/secretariat`, not `/`. |
| `/mandate/<symbol>` (full page) | layout | "UN Mandate Registry" `/secretariat` › "Documents" `/secretariat#mandates` › `<symbol>` (decoded path) |
| `/compare` and `/compare?a&b` | layout | "UN Mandate Registry" `/secretariat` › "Compare two versions". It does not pass through `/secretariat/compare-versions`. |
| `/about` | layout | "UN Mandate Registry" › "About" |
| `/technical-briefing` | layout | "UN Mandate Registry" › "Technical briefing" |
| `/pbi` | layout | "UN Mandate Registry" › "Pbi" (label made from the path) |
| `/performance/*`, unknown paths (404) | layout | "UN Mandate Registry" › last path segment |
| `/secretariat/agenda-items` (Scroll) | `SubpageHeader.tsx:52-65` | "UN Mandate Registry" `/secretariat[?ppb_version]` › "Who asks?" `/secretariat#who-asks` › "Agenda items of the four main bodies" |
| `/secretariat/entities-and-programs` (Scroll) | `SubpageHeader` | "UN Mandate Registry" › "Who implements?" `/secretariat#who-implements` › "Entities and their programmes" |
| `/secretariat/reports` (Scroll) | `SubpageHeader` | "UN Mandate Registry" › "How is it implemented?" `/secretariat#how` › "Reports of the Secretary-General" |
| `/bodies/<4 main>` | own (`app/bodies/[body]/page.tsx:221-227`) | "Mandates" `/secretariat` › "Who asks" `/secretariat#who-asks` › body name. In Landing, `#who-asks` does not exist on `/secretariat` (dead anchor). |
| `/bodies/<small>` | own (`:363-368`) | same pattern › long name |
| `/programme?entity=X` | own (`ProgrammePage.tsx:152-215`) | "UN Mandate Registry" `/secretariat` › priority area (text, no link: `links.area` is not set) › entity code |
| `/programme?entity=X&sp=Y` | own | "UN Mandate Registry" › priority area (text) › entity code `/programme?entity=X` › subprogramme |

Pages with **no** breadcrumb: `/secretariat` (both layouts); every `/secretariat/*` page in Landing (they have the subtab bar and an eyebrow "UN Secretariat · <question>" as text, `LandingSectionNav.tsx:149-152`); every `/secretariat/*` page in Tabs; `/system/resources`; `/focal-points/directory`; `/programme` without a valid entity (`Missing` has none, and `trailFor` returns null); the mandate sheet (the page behind keeps its own state).

Inconsistencies: three different home labels and targets ("UN Mandate Registry" → `/secretariat`; "Mandates" → `/secretariat` on body pages; logo → `/` in Landing). No breadcrumb anywhere points to `/` in Landing.

---

## 5. Structure findings

### 5.1 Dead ends (only the header, footer or breadcrumb lead onward)

- `/about`: only external links and the breadcrumb.
- `/technical-briefing`: only YouTube chapter links and the breadcrumb.
- `/focal-points/directory`: only the external designation app and `mailto:`/`tel:` in the table and the record sheet. No link to entities, documents or the system panel.
- Focal-point record sheet: no out-links except `mailto:`/`tel:`.
- `/pbi`: only external links.
- `/secretariat/compare-versions`: only the 3 pairs and the form (both to `/compare`).
- `/compare?a&b`: only "Read" for the two documents; no link to the document list, the body or `/secretariat/compare-versions`.
- 404 pages (`/bodies/Charter`, `/performance/*`): breadcrumb only.

### 5.2 Loops

- `/bodies/GA` ⇄ `/bodies/SC` ⇄ `/bodies/ECOSOC` ⇄ `/bodies/HRC` (ChamberCards). A closed island: no page outside it links in.
- `/mandate/X` (Reader) → `/compare?a=prev&b=X` → "Read" → `/mandate/prev` → "Compare with …" → `/compare?a=prevprev&b=prev` …
- Mandate sheet → version → `/mandate/Y` (same sheet) → version → `/mandate/X` (history grows; Close = Back only one step).
- `/programme?entity=X` ⇄ `/programme?entity=X&sp=Y` (cards, breadcrumb, header).
- `/secretariat/who-implements` → office panel → "Show these documents in the table" `/secretariat?entity=X#mandates` → row → sheet → "Implementing entities" → `/secretariat/entities-and-programs` → Landing view switch → `/secretariat/who-implements`.
- `/focal-points/directory` is reached from the office panel and the org panel, but it has no link back to either.

### 5.3 Duplicate routes to the same content

| Content | Routes | Note |
|---|---|---|
| Agenda of a main body, per session, with mandates per item | `/secretariat/agenda-items?agenda_body=GA&agenda_session=N` and `/bodies/GA?session=N` | Same data (`getAgendaPageData`). Agenda page has related items and committee filter; body page has photo, facts, reports per item. Both link counts to `/secretariat?agenda_scope=…`. Search and the Reader send to the agenda page; only body pages link to body pages. |
| Documents of a smaller body | `/secretariat?organ=CSW#mandates` (who-asks list, search) and `/bodies/CSW` (orphan) | |
| One entity | office panel `?office=X`; `/programme?entity=X`; `/secretariat?entity=X#mandates`; row in `/secretariat/entities-and-programs`; org panel `?org=X` (for ECA, ECE, ECLAC, ESCAP, ESCWA, UN-Habitat, UNEP, ITC, UN Women, UNCTAD, UNHCR, UNRWA) | Entity links go to different places by origin: search → table; Reader "Who implements" → table; light body page → programme; office panel → table, programme, focal points; system card → table. |
| Linked reports | `/secretariat/how` (latest 5) and `/secretariat/reports` (all) and section 4 of `/secretariat` (Scroll) | In Landing both pages have h1 "Reports" and the same subtab. |
| Comparison start | `/secretariat/compare-versions` (3 pairs + form) and `/compare` (3 other pairs + picker) | Header "Compare" goes to the first; the breadcrumb of `/compare` names "Compare two versions" but links to `/secretariat`. |
| Version comparison engine | internal `/compare?a&b` (Reader, CompareBand) and external `https://diff.un-two-zero.org/?symbol1&symbol2` (version history "Compare" in sheet and full page, `/pbi`, `/diff` redirect, Further resources) | Two different tools for the same task. |
| One document | full page (Reader or Classic) and sheet (Classic sections, no Reader answers, no text badges) at the same URL | The content depends on how the reader arrives. |
| "What is a mandate?" | `/` section and `/secretariat#what-is-a-mandate` | Same text. |
| Same h1 on several pages (Landing) | "Bodies" (`/who-asks`, `/agenda-items`), "Entities" (`/who-implements`, `/entities-and-programs`), "Reports" (`/how`, `/reports`) | |
| Focal points | `/focal-points/directory?q=X` from office panel, org panel, `/` search form | One page; fine, but no reverse link. |

### 5.4 Pages that exist but are unreachable or hard to reach

| Page | Status |
|---|---|
| `/bodies/*` (GA, SC, ECOSOC, HRC, all light body pages) | Orphan island. The suggestion index contains `/bodies/` hrefs (`lib/suggest/load.ts:153, 168, 180`), but `HeaderSearch` rewrites them (`suggestions.ts:114-123`). Not in the sitemap. |
| `/programme` without params | Orphan. |
| `/programme?entity=X` | Reachable only from the office panel (client, ppb entities only) and from the orphan light body pages. Search rewrites office suggestions away from it. Not in the sitemap. |
| `/secretariat/how` | Landing: orphan (only `LayoutBand`). Scroll: soft redirect. Tabs: reachable. |
| `/secretariat/who-asks`, `/who-implements`, `/compare-versions` | Scroll: soft redirects to anchors. |
| `/compare` without params | No link points to it. |
| `/pbi` | Orphan; not in the sitemap. |
| `/openapi` | Orphan (only `/openapi.json` and `/about` from it). |
| `/performance/*` | 404 unless an env flag is set. |
| Anchors `#organs`, `#entities`, `#subjects` | Targets of redirects; they do not exist. `#resources` exists only in Scroll. `#who-asks`, `#who-implements`, `#how`, `#compare` exist only in Scroll (Landing body-page breadcrumb uses `#who-asks`). |
| Not in sitemap but linked | `/secretariat/reports`, `/focal-points/directory`, `/secretariat/compare-versions`, `/compare?…`, `/` (Landing). |

### 5.5 Other defects and surprises found during the crawl

- **UN Women filter is empty.** `/system/resources` card and panel link to `/secretariat?entity=UN-Women#mandates`. The page shows "No mandates found matching the current filters." `/secretariat?entity=UN+Women` gives rows (`data/un-system.json:1232`).
- **Empty breadcrumb on `/` (Landing)** (section 4).
- **SSR header is always the default set.** In Landing, a crawler or a no-JS reader sees "UN Secretariat View / UN System View" and a logo to `/secretariat`; "Focal points" and "Compare" are not in the SSR header.
- **Soft redirects return HTTP 200.** `/` (Scroll), `/system`, `/system-new`, Scroll `/secretariat/{who-asks,who-implements,how,compare-versions}`, lower-case `/bodies/*`. 404s inside the stream also return 200 (`/bodies/Charter`, `/performance/*`).
- **Legacy `view=current`** is still in body-page and subject-suggestion links; `/secretariat` ignores it. `fullSearchHref()` without an anchor builds `/secretariat?view=search&…` for a "Search first" prototype that no longer exists (`suggestions.ts:83-87`); no caller uses that branch now.
- **Sister-site names differ.** Scroll "Further resources" says "UN Transparency Portal" and "Programme Budget Results"; Landing and panels say "Open UN" and "UN Results" (the decided names in `components/look/sites.ts`).
- **Copy link from the sheet** always builds a `/secretariat?…#mandate=` URL, also when the sheet is open over another page. `OpenSharedMandate` acts only on `/secretariat`.
- `landing-d` has no own code: "Landing D" renders the same as "Landing A".

---

## 6. Cross-site links

| Host | Name on the site | Where it appears | Source |
|---|---|---|---|
| `open.un-two-zero.org` | "Open UN" / "UN Transparency Portal" (Scroll Further resources) | `/` SisterSites; Scroll `/secretariat` Further resources; office panel Resources + subprogramme rows (`/secretariat/programme-budget/#regular-budget=<node>`); system cards and org panel (`/system/organizations/?year=<y>#entity=<code>`); programme page "Open on Open UN"; expenditure evidence in mandate citations | `lib/sister-sites.ts:5-8, 25-39`; `components/look/programme-backbone.ts:165-169` |
| `results.un-two-zero.org` | "UN Results" / "Programme Budget Results" (Scroll) | `/` SisterSites; Scroll Further resources; office panel Results (`/secretariat/results/?by=entity:<id>`) and subprograms (`?by=programme:<id>:<sp>`); system cards and org panel (`/system/organizations/?org=<code>`); programme page "Open on UN Results" | `lib/sister-sites.ts:11-34` |
| `digitallibrary.un.org` | "UN Digital Library", "Dag Hammarskjöld Library" | Further resources (both layouts); `/about`; mandate SG reports rows and Reader notes (`/record/<recid>`); `llms.txt`; API limit messages | `SgReportList.tsx:56-57`, `ReaderView.tsx:19`, `lib/api-limits.ts` |
| `docs.un.org` | document symbols | report titles on `/secretariat` section 4 and `/secretariat/reports`; `/about`; `/pbi` | `FamiliarView.tsx:119-120`, `pbi/page.tsx:291, 347` |
| `documents.un.org` | "View PDF", "View source document", "Official Document System" | mandate sheet header, full page (Reader PDF pill, Classic header), paragraphs fallback, `/about` | `mandate.link`, `lib/data/source-links.ts` |
| `diff.un-two-zero.org` | "UN Document Diff Viewer", "Compare" | Further resources (both); version history "Compare" in sheet and full page; `/pbi` via `/diff`; `/diff` redirect | `lib/text-analytics.ts:24-32`, `website/next.config.ts` |
| `mandate-focal-points.un-two-zero.org` | external focal-point (designation) app | `/focal-points/directory` intro; `/about` ("Mandate Focal Points") | `app/focal-points/directory/page.tsx:72`, `lib/en_text_contents.ts:180` |
| `mandate-housekeeping.un-two-zero.dev` | — | redirect `/ppb2027` only | `website/next.config.ts` |
| `transcripts.un.org` | "UN Meeting Transcripts" | Further resources (both) | `app/secretariat/FurtherResources.tsx:21` |
| `www.un.org` | UN80 Initiative; footer links; Donate | Further resources, `/about`, footer | — |
| `main.un.org`, `ecosoc.un.org`, `www.icj-cij.org`, other organization sites | organ pages, governing bodies, contacts, resources | `/system/resources` principal organs band and org panel | `data/un-system.json`, `public/data/organ_contacts.json` |
| `igov.un.org` | "iGov" | `/about` | `lib/en_text_contents.ts` |
| `www.youtube.com`, `www.youtube-nocookie.com` | video, chapters; footer social | `/technical-briefing`; footer | `TechnicalBriefingVideo.tsx:6-7, 62` |
| `mandates.un.org` | canonical and JSON alternate | `<link rel=canonical/alternate>` on pages; `llms.txt`; sitemap | `lib/seo.ts` |

Note: `lib/sister-sites.ts:1-4` says both sister hosts are draft hosts; production is `open.un.org` and `results.un.org`.
