# Tree test, card sort and benchmark: navigation of the Mandate Registry

Date: 11 Dec 2026. Method: expert simulation (no participants). The predictions come from the labels, the inventory (`02-inventory.md`), a curl crawl of `localhost:3017` (Landing A) and the code. Treat the scores as a comparison of trees, not as user data. Sister sites: UN Results (`/home/agent/results`, `dcb56ed`), Open UN (`/home/agent/open`, `d4f123d`).

## 1. Benchmark

| | UN Results | Open UN | Mandates (Landing A, now) |
|---|---|---|---|
| Header | UN Secretariat ▾ · UN System ▾ (each a menu of its pages, with one line each) · Search (`site/sections.ts`, `Masthead.tsx`) | UN System Financials · UN Secretariat Financials · About · Search (`SiteHeader.tsx:20`) | UN Secretariat · UN System · Focal points · Compare · More (Technical briefing, About) · Search |
| Section subnav | Shared `SecondaryHeader`, nouns: Results · Deliverables; Organizations · Country teams | Same component, nouns: Overview · Programme Budget · Peacekeeping Budget · Extrabudgetary; Organizations · Contributors · Locations · Functions · Goals · Pooled Funds; About: Methodology · Questions and answers | Nouns: Documents · Bodies · Entities · Reports. View switches in the page. UN System: no subnav |
| Overview page | None. `/secretariat` and `/system` show the first tab | Secretariat has "Overview" tab; `/system` shows Organizations ("no extra landing page that duplicates home") | None. `/secretariat` = Documents. Orphan overview `/secretariat/how` |
| h1 | One bold sentence, no eyebrow ("What the Secretariat does, for whom, …") | One bold **question** + one paragraph ("How is the programme budget allocated?", "Who is contributing?") | The tab label again ("Bodies", "Entities", "Reports"). Same h1 on two views and on two Reports pages |
| Breadcrumbs | Only on programme detail pages: Site › Priority area › Entity › Subprogramme | None | Layout trail on 5 page types; own trails on body and programme pages; three home labels |

Where Mandates diverges:
1. **h1 repeats the tab.** Both sisters use the tab for the noun and the h1 for the question or sentence. Mandates wastes the h1.
2. **Header is wider.** Sisters have two sections (plus About). Mandates puts two tools (Focal points, Compare) at the section level.
3. **Breadcrumbs are on top-level pages** (About, Briefing, Compare). Sisters use them only below the tab level.
4. **Header does not light** on detail pages (`/mandate`, `/bodies`, `/programme`).

## 2. Candidate trees

**Tree A: questions as tabs (owner header).**
Header: UN Secretariat · UN System · More ▾ (Focal points, Compare versions, Technical briefing, About) · Search.
Secretariat tabs: What is the UN asked to do? · Who asks? · Who implements? · How is it implemented?

**Tree B: noun tabs, question h1 (owner header).**
Header as A. Tabs: Documents · Bodies · Entities · Reports. h1 of each tab = the owner's question.

**Tree C: flat header.**
Header: Documents · Bodies · Entities · Reports · UN System · Focal points · More ▾ (Compare versions, Technical briefing, About) · Search. No section level.

Depth (all trees): landing → section/tab (1) → tab or view (2) → item or panel (3).

### Simulated tree test (D = direct success, I = indirect success, F = fail or wrong answer; D = 1, I = 0.5)

| # | Task | Correct place | A first click → result | B first click → result | C first click → result |
|---|---|---|---|---|---|
| 1 | Find what the Security Council asked about Haiti | Documents (SC + "Haiti") or Bodies › Agenda items › SC | Secretariat › Who asks? → D | Secretariat › Bodies → D | Bodies → D |
| 2 | Find whom to contact at OHCHR about ageing | Focal points `?q=OHCHR` | Secretariat › Who implements? › OHCHR panel › Contacts → I | Same path → I | Focal points → D |
| 3 | See which entities carry out the 2030 Agenda | Document A/RES/70/1 › Who implements | "Who implements?" (echoes "carry out"); area list has no document filter → F | Entities → same trap → F | Entities → F |
| 4 | Compare this year's climate resolution with last year's | Document › "Compare with the previous version", or Compare versions | Search → document → D | Search → D | Search → D |
| 5 | Find the reports the Secretary-General wrote on disaster risk reduction | Reports `?q=` | "How is it implemented?" does not say "reports"; many try Search → I | Reports → D | Reports → D |
| 6 | See UNICEF's governing body | UN System › UNICEF panel | UN System → D | UN System → D | "Bodies" and "UN System" are peers; ~1 in 3 tries Bodies → I |
| 7 | See what is on the General Assembly agenda this session | Bodies › Agenda items › GA | Who asks? → D | Bodies → D | Bodies → D |
| 8 | Find all documents that DESA cites in its budget | Entities › DESA panel | Who implements? → D | Entities → D | Entities → D |
| 9 | See how much DPPA spends | Entities › panel › Open UN, or By budget structure | "How is it implemented?" lures (money) → I | Entities → D | Entities → D |
| 10 | Find out what counts as a mandate | More › About | More → D | More → D | More → D |
| 11 | Download all Human Rights Council resolutions of 2025 | Documents › filter › Download | Question tab does not say "list"; many go Who asks? → I | Documents → D | Documents → D |
| 12 | See which budget programme in peace and security cites most documents | Entities › By budget structure | Who implements? → D | Entities → D | Entities → D |
| 13 | Find the founding text of WHO | UN System › WHO panel | UN System → D | UN System → D | "Entities" lures (WHO is an entity) → I |
| 14 | Watch the briefing on the registry | More › Technical briefing | More → D | More → D | More → D |
| 15 | Check if the Secretary-General reported on A/RES/79/1 | Reports `?q=A/RES/79/1` or document › reports | "How is it implemented?" weak; Search → I | Reports → D | Reports → D |

| Tree | Success (D+I) | Direct | Score |
|---|---|---|---|
| A | 14/15 | 9/14 | 11.5/15 (77 %) |
| **B** | 14/15 | 13/14 | **13.5/15 (90 %)** |
| C | 14/15 | 12/14 | 13.0/15 (87 %) |

Why: questions as tab labels are long, look alike, and do not name the content type ("reports", "documents"), so users fall back to Search. Tree C wins task 2 but puts Secretariat content beside "UN System", which makes "Bodies" and "Entities" lures for System tasks; it also breaks the family model. Task 3 fails in every tree: it is a content gap, not a tree problem (see 5).

## 3. Label audit

Rule (card sort result): **navigation labels are nouns; the h1 of a tab page is its question.** Nouns go in the header, tabs, view switches, breadcrumbs and link texts (short, the same word in each place). The question is the h1 (as Open UN). No eyebrow. No question line under the tab. Detail pages: h1 = the name of the thing. Information pages: h1 = a noun phrase.

| Place | Current | Action | Replacement |
|---|---|---|---|
| Header | UN Secretariat, UN System, More, Search | Keep | — |
| Header | Focal points (inline) | Move | More › Focal points |
| Header | Compare (inline) | Change, move | More › Compare versions |
| Header (default layout) | UN Secretariat View / UN System View | Change | UN Secretariat / UN System |
| Header badge | Beta Version | Change | Beta |
| Tabs | Documents · Bodies · Entities · Reports | Keep | — |
| View switch | The bodies \| Agenda items | Change | All bodies \| Agenda items |
| View switch | By priority area \| By budget structure | Keep | — |
| h1 `/` | See what the UN is asked to do | Keep | — |
| h1 Documents | Documents | Change | What is the UN asked to do? |
| h1 Bodies (both views) | Bodies | Change | Who asks? |
| h1 Entities (both views) | Entities | Change | Who implements? |
| h1 Reports, `/how` | Reports (twice) | Change | How is it implemented? (one page; `/how` redirects) |
| Subtab question line | What did the Secretary-General report? | Remove | (h1 carries the owner's question) |
| Hidden h2 | "1 What is the UN asked to do?" … "4 How is it implemented?" | Remove | — |
| h1 Compare (2 pages) | Compare versions / What changed in a resolution? | Merge | What changed in a resolution? (one page `/compare`) |
| h2 Compare | Compare two versions of a resolution | Remove | (repeats h1) |
| h1 System | UN System organizations | Change | Who governs each UN System organization? |
| h1 Focal points | Find the right person to talk to. | Change | Whom can I contact about a mandate? |
| h1 About | About the mandate registry | Change | About the Mandate Registry |
| h1 Briefing | Technical Briefing on the Mandate Registry 2026 | Change | Technical briefing, 2026 |
| h1 Programme | DESA Department of Economic and Social Affairs | Change | Department of Economic and Social Affairs (DESA) |
| h1 Document, Body | title / body name | Keep | — |
| Sheet h2s | Who adopted this document and its mandates? · Who cites this mandate in the budget? (twice on full page) · Which reports were submitted …? | Change | Same four questions as the Reader: Who asks? · Who implements? · How is it implemented? · What changed? · Subjects · Text |
| Landing hero entries | UN Secretariat · Reports of the Secretary-General · UN System · Compare versions | Change | UN Secretariat (with its 4 tabs) · UN System · Focal points · Compare versions (mirror the header) |
| Landing h2s | The documents cited most · Who implements, by priority area · Whom to contact · One entity, three views · What is a mandate? · Further resources | Keep | — |
| Panel link | Show these N documents in the table | Change | Show its N documents |
| Panel link | DESA programme page: all documents, resources and results | Change | DESA programme page |
| Sheet button | Copy link to this sidebar | Change | Copy link |
| Breadcrumb home | UN Mandate Registry / Mandates (→ `/secretariat`) | Change | Mandate Registry (→ `/`) |
| Breadcrumb | Compare two versions | Change | Compare versions |
| Table controls, filters, Download, Options, View PDF, Open full page, All N documents, All focal points | — | Keep | — |

## 4. Breadcrumb rule

- **No breadcrumb** where the header or a tab bar shows the place: landing, the four tab pages and their views, UN System, and the More pages (Focal points, Compare versions, Technical briefing, About). The open sheet has none.
- **Breadcrumb, no tab bar**, on detail pages below a tab: document page, body page, programme and subprogramme pages, a comparison result.
- **Format:** `Mandate Registry › <Tab or More page> › [<group> ›] <Item>`. Home → `/`. The tab crumb carries the list filters back. One optional group level. The item has no link. The header lights the section (UN Secretariat, or More) on every detail page, so the trail leaves out the section.

| Page | Trail |
|---|---|
| `/mandate/A/RES/80/137` | Mandate Registry › Documents › A/RES/80/137 |
| `/bodies/GA` | Mandate Registry › Bodies › General Assembly |
| `/programme?entity=DESA&sp=9-1` | Mandate Registry › Entities › Sustainable development › DESA › Subprogramme 1 |
| `/compare?a=…&b=…` | Mandate Registry › Compare versions › A/RES/79/206 and A/RES/80/138 |

## 5. Recommended tree (B, final)

```
/                         Landing          h1 See what the UN is asked to do
Header: UN Secretariat · UN System · More ▾ · Search
UN Secretariat  (tabs)
  Documents   /secretariat                     h1 What is the UN asked to do?
  Bodies      /secretariat/who-asks            h1 Who asks?
                views: All bodies | Agenda items (/secretariat/agenda-items)
  Entities    /secretariat/who-implements      h1 Who implements?
                views: By priority area | By budget structure (/secretariat/entities-and-programs)
  Reports     /secretariat/reports             h1 How is it implemented?
  details (breadcrumb): /mandate/<symbol>, /bodies/<code>, /programme?entity=
UN System     /system/resources  (one page)    h1 Who governs each UN System organization?
More ▾
  Focal points        /focal-points/directory  h1 Whom can I contact about a mandate?
  Compare versions    /compare                 h1 What changed in a resolution?
  Technical briefing  /technical-briefing
  About               /about
Search (dialog, also on landing)
Redirects: /secretariat/how → /reports; /secretariat/compare-versions → /compare
```

Open decisions (owner to choose):
1. **Focal points in More** (owner direction) costs directness on contact tasks (task 2: I). Keep the landing "Whom to contact" band and the panel "Contacts" links to make up for it. Option: Focal points as a third inline item (task 2: D; one more header item; differs from owner direction).
2. **URL renames** (`/secretariat/bodies`, `/secretariat/entities`, `/system`, `/focal-points`) make URLs match labels. Cost: redirects, sitemap and search-index changes. Labels work without them.
3. **Task 3 gap** (all trees fail): the Entities page cannot answer "which entities carry out document X". Option: a document field on the Entities page; or a line under its h1: "To see the entities of one document, open the document."
4. **Body pages vs Agenda items:** `/bodies/GA` and the Agenda items view show the same agenda. Choose one canonical place.
