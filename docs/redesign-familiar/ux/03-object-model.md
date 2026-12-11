# Mandate Registry: object model and structure (OOUX)

Evidence: `02-inventory.md`, `01-ui-audit.md`, `concept-v4-landing.md`, the code in `website/src`, the live site on port 3017 (Landing A), and the UN Results navigation (`results/src/components/site/sections.ts`). Date: 11 Dec 2026.

Main finding: the site has **objects without a home** and **homes without an object**. Body, Entity and Comparison each have two or three places. Session, Agenda item and Priority area have none of their own. The fix: one canonical place per object, the same nested form everywhere, and URLs that follow the objects.

---

## 1. Object map

| Object | Core content | Metadata | Relations (cardinality) | Data (exists?) |
|---|---|---|---|---|
| **Document** (mandate document) | title, text by paragraph, mandate verbs | symbol, type, year, body, agenda item, subjects, PDF | 1 Body; N Agenda items; N Versions (series); N Entities and Subprogrammes (budget citations); N Reports; N Subjects | Yes: `unified_documents`, `mandates.paragraphs`; 43,092 documents |
| **Version pair** | paragraph-by-paragraph changes | older and newer symbol | 2 Documents of one series | Yes: series in version history; engine `/compare` (and external diff site) |
| **Body** | name, role, figures | code, group (main / other) | 1—N Documents; 1—N Sessions (4 main bodies only); N—M Reports (submitted to); N Focal points (coverage) | Yes: `getAllOrgans`; 4 main + 15 other bodies. "Also cited" (Charter, UNCLOS, WTO, Other) are **sources, not bodies** |
| **Session** | its agenda | number or year | N—1 Body; 1—N Agenda items | Derived: GA 71–81, SC 2022–2026, ECOSOC 2023–2027, HRC 49–63 (`agenda-session-years.json`, snapshots) |
| **Agenda item** | title, documents, reports, related items in other bodies | item number, token | N—1 Session; N—M Documents; N—M Reports; N—M related Agenda items; N Focal points | Yes for the 4 main bodies only (`agenda-items.ts`, HRC/SC snapshots, AHWG related items) |
| **Entity** (Secretariat entity) | what it is asked to do, who asks, money, results, contacts | code, name, priority area, budget section | N—1 Priority area; N—1 Budget section; 1—N Subprogrammes; N—M Documents; N—M Entities (cross-citations); 0..1 UN System organization; N Focal points | Yes: `entities.ts`, `programme-backbone.json`; 107 entities, 105 with an area |
| **Subprogramme** | the same as Entity, narrower | section-number code (e.g. `9-1`), title | N—1 Entity; N—M Documents | Yes: `ppb-programme-structure-2027.json`, backbone |
| **Priority area** | intro, photo | slug, colour | 1—N Entities | Yes: backbone snapshot; 9 areas. A **grouping**, not a destination |
| **Budget part / section** | tree of programmes | number | 1—N Entities | Yes: `ppb2026` schema. A **grouping** |
| **Report** (of the Secretary-General) | title, link to text | symbol, year, series | N—M Documents (submitted under); N—1 Body; N—M Agenda items; N—M Entities | Yes: `sg_report_to_mandate_links`, page-one links; 5,797 linked reports. Text lives on docs.un.org |
| **Subject** | label | thesaurus term | N—M Documents | Yes: `subject_thesaurus.csv`. A **filter**, not a page |
| **UN System organization** | role, governing bodies, founding texts, contacts | code, type group | 0..1 Entity (12 orgs are also Secretariat entities); N Focal points; external Open UN / UN Results | Yes: `data/un-system.json`; 50 organizations |
| **Focal point** (designation) | people, e-mail, phone | entity, role (primary / alternate) | N—1 Entity; N—M Bodies, Agenda items, Documents, keywords (coverage claims) | Yes: `mandate_focal_points` schema (read-only); 67 designations. Coverage kinds: `body`, `agenda_item`, `document_symbol`, `keyword` |

Two facts change the design:

- Focal-point coverage claims point to **Bodies, Agenda items and Documents**. Thus contacts can show on those objects, not only on entities.
- Agenda items exist **only for the 4 main bodies**. An agenda is part of a Body, not a parallel section.

---

## 2. Canonical homes

Rule: an object with many relations and its own list of documents gets a **full page**. A directory entry (contact card) gets a **panel** with a URL parameter. The document keeps its **sheet** as a quick view over lists, with the **same content** as its full page.

| Object | Canonical home | Index | Nested form | Calls to action |
|---|---|---|---|---|
| Document | `/mandate/<symbol>` page; sheet = same content over lists | `/secretariat` (Documents table) | table row; symbol pill; title link | View PDF · Compare with previous · Copy link · Show reports · Contacts |
| Version pair | `/compare?a=&b=` | `/compare` (picker + examples) | "Compare with …" link in version list | Switch view · Read each document |
| Body | `/secretariat/bodies/<code>` | `/secretariat/bodies` | chip "GA" → body page; photo card on landing | Show N documents (table, filtered) · Show N reports · Choose session · Contacts |
| Session | state of the body page `?session=` | session switch on the body page | — | — |
| Agenda item | row and anchor `#item-<token>` on the body page | body page agenda | chip "Item 18: …" → body page anchor | N documents (table) · N reports (Reports) · related items |
| Entity | `/secretariat/entities/<code>` | `/secretariat/entities` | chip "DESA" → entity page; row in index | Show N documents · Open UN · UN Results · Contacts |
| Subprogramme | `/secretariat/entities/<code>/<sp>` | list on the entity page | row on entity page; budget-location chip | the same as Entity |
| Priority area | group on `/secretariat/entities?by=area#<slug>` | the same | eyebrow chip on entity page; photo tile on landing | — |
| Report | external text (docs.un.org); row in `/secretariat/reports` | `/secretariat/reports` | row (symbol, title, year, linked documents) | Read on docs.un.org · Show linked documents |
| Subject | filter `/secretariat?subject=` | facet list | chip | — |
| UN System organization | panel `/system/organizations?org=<code>` | `/system/organizations` | card | Mandates (entity page or table) · Open UN · UN Results · Contacts |
| Focal point | row + record sheet on `/focal-points?q=` | `/focal-points` | "Contacts: N focal points" line | E-mail · Phone · Go to entity page |

Route decisions:

| Current route | Decision |
|---|---|
| `/` (Landing) | **Keep** as home in all layouts. |
| `/secretariat` | **Keep** as the Documents tab (many deep links, sitemap). |
| `/secretariat/who-asks` | **Rename** to `/secretariat/bodies`; redirect. |
| `/bodies/<code>` and `/secretariat/agenda-items?agenda_body=X&agenda_session=N` | **Merge** into `/secretariat/bodies/<code>?session=N`. Take photo, facts and reports per item from the body page; take committee filter and related items from the agenda page. Redirect both. Remove the "Agenda items" view switch. |
| `/secretariat/who-implements` and `/secretariat/entities-and-programs` | **Merge** into `/secretariat/entities?by=area` (default) and `?by=budget`. One table component, the documents-table look, rows grouped and collapsible. Redirect both. |
| Office panel `?office=` and `/programme?entity=X[&sp=]` | **Merge** into the entity page `/secretariat/entities/<code>[/<sp>]`. It uses the shared `ProgrammePage` and adds the registry parts of the panel (who asks, cross-citations, contacts). Redirect `?office=X` and `/programme?entity=X`. `/programme` without params redirects to `/secretariat/entities`. |
| `/secretariat/how` | **Delete**; redirect to `/secretariat/reports`. |
| `/secretariat/reports` | **Keep**; rebuild in the documents-table look with live filters. |
| `/secretariat/compare-versions` | **Delete**; redirect to `/compare`. Move its 3 pairs into `/compare`. |
| `/compare` | **Keep** as the only comparison home. Version history uses it, not `diff.un-two-zero.org`. |
| `/system/resources` | **Rename** to `/system/organizations` (as UN Results and Open UN); redirect. |
| `/focal-points/directory` | **Rename** to `/focal-points`; redirect. |
| `/pbi`, `/openapi`, `/performance/*` | No change. Link `/openapi` from About. |

---

## 3. Navigation tree

```
Header:  [logo → /]   UN Secretariat   UN System   More ▾   Search
         More: Focal points · Compare versions · Technical briefing · About · API

/                                   Home (landing, scrolly)
/secretariat                        UN Secretariat, tab "Documents"
  Subtabs (all /secretariat/* pages, sticky):
    Documents  — What is the UN asked to do?      /secretariat
    Bodies     — Who asks?                         /secretariat/bodies
    Entities   — Who implements?                   /secretariat/entities
    Reports    — How is it implemented?            /secretariat/reports
  /secretariat/bodies/<code>?session=N#item-<t>    Body page
  /secretariat/entities?by=area | ?by=budget       view switch "By priority area | By budget structure"
  /secretariat/entities/<code>[/<sp>]              Entity / subprogramme page
/mandate/<symbol>                                  Document (tab "Documents" active)
/system/organizations[?org=<code>]                 UN System (no subtabs)
/focal-points[?q=]                                 Focal points (no subtabs)
/compare[?a=&b=]                                   Compare versions (no subtabs)
/about, /technical-briefing
```

Landing page, in this order: what a mandate is (one paragraph, figures) and the search field; Documents (5 most cited, "All N documents"); Bodies (4 chamber tiles + "All bodies"); Entities (9 area tiles); Reports (3 latest, "All reports"); Compare versions (prominent band with 3 pairs and the form); UN System (group list); Focal points (search field). Each block has one exit to its canonical index.

The header must render the final set on the server (today SSR shows the default set).

Breadcrumb rule: every page except `/` has a breadcrumb. First crumb "Home" → `/`. Then section, then index, then object, then sub-object. The last crumb is the current page, with no link. The mandate sheet has none (it is an overlay).

| Page type | Trail |
|---|---|
| Secretariat index | Home › UN Secretariat › Bodies |
| Body | Home › UN Secretariat › Bodies › General Assembly |
| Entity | Home › UN Secretariat › Entities › DESA |
| Subprogramme | Home › UN Secretariat › Entities › DESA › Subprogramme 1 |
| Document page | Home › UN Secretariat › Documents › A/RES/80/137 |
| UN System | Home › UN System › Organizations |
| Focal points | Home › Focal points |
| Compare | Home › Compare versions [› A/RES/79/206 → A/RES/80/138] |
| About, briefing | Home › About |

The priority area is an eyebrow chip on the entity page, not a crumb (an entity can be in the budget view too).

---

## 4. Flows that change (before → after)

1. **What did the General Assembly adopt under item 18 in session 80?**
   Before: UN Secretariat › Bodies › "Agenda items" switch › pick GA › pick session › count → table. `/bodies/GA` with reports per item is an orphan.
   After: Home › GA tile → `/secretariat/bodies/GA?session=80` › item row › "N documents" (table) or "N reports" (Reports). One page, reachable.

2. **What is DESA asked to do, with what money and results, and whom do I call?**
   Before: Entities › open area › row → panel (no history) › programme page (other breadcrumb). Search "DESA" goes to the table.
   After: search "DESA" → `/secretariat/entities/DESA`: documents, bodies that ask, subprogrammes, Open UN, UN Results, contacts. One page, one URL.

3. **Open A/RES/80/137 and see its follow-up.**
   Before: the sheet shows Classic sections; the full page shows Reader answers. Content depends on the way in.
   After: sheet and page show the same sections. "Reports under this mandate" → `/secretariat/reports?mandate=A/RES/80/137`.

4. **Was a report issued for UNEP in 2025?**
   Before: Reports with native selects and a Search button; a different list look; `/how` is an orphan with the same h1.
   After: Reports tab in the documents-table look, live filters, chips, same pager.

5. **Compare two versions of a resolution.**
   Before: header Compare → `/secretariat/compare-versions` → `/compare`; the version list sends to the external diff site.
   After: landing band or More › Compare versions → `/compare`; the version list → `/compare?a=&b=`. One engine.

6. **Whom do I contact about a Human Rights Council item?**
   Before: landing search form → directory; no contacts on bodies or documents; the directory is a dead end.
   After: body page, agenda item row and document page show "Contacts: N focal points" from coverage claims; each directory row links to its entity page.

---

## 5. Risks and open choices

1. **Entity: page or panel.**
   A (proposed): full page, panel deleted. One home, shareable, works without JS. Cost: list browsing needs more clicks back.
   B: page + panel as preview (same component, top part). Fast browsing. Cost: two places to keep in sync.
   C: panel only. Matches UN Results `?by=entity:`. Cost: no room for subprogrammes and full document list.

2. **Shared `ProgrammePage` contract.** UN Results and Open UN link to `/programme?entity=`. A new URL needs a permanent redirect, and the three sites must agree on the path. Option: keep `/programme?entity=` as canonical and accept a URL outside `/secretariat` (breadcrumb still follows the rule).

3. **URL migration.** `/secretariat/agenda-items` and `/secretariat/entities-and-programs` are in the sitemap. Redirects must map `agenda_body`/`agenda_session` and keep `#item-<token>`. The search index already has `/bodies/` hrefs; remove the rewrite in `suggestions.ts`.

4. **Two comparison engines.** The internal `/compare` needs parsed paragraphs. If a pair has none, it fails where the diff site works. Options: internal only (one look, gaps), internal with fallback link (honest, two tools), external only (no work, off-site). Check coverage before the switch.

5. **Sheet vs page content.** One content model is needed. Options: Reader everywhere (rich, but only where text is parsed) or Classic in the sheet with a Reader section added when text exists.

6. **Bodies index scope.** The 4 "also cited" sources are not bodies. Options: show them as a filter line only (proposed), or give them light pages (they have no agenda and today give 404).

7. **Entity key.** UN System and the registry use different codes (`UN-Women` vs `UN Women`, empty table). A single code map is a precondition for the System → entity links.

8. **Focal-point record URL.** The record sheet has no URL by design. Keep it; deep links use `?q=<code>`. Ask the owner before you add a record id.

9. **Budget view size.** 188–204 rows in one table. Use the same collapsible grouping as the area view, or the two views will not look the same.

10. **Counts.** 2,754 / 2,656 / 2,637 cited-document counts appear without a definition. Each count needs a label that says what it counts.
