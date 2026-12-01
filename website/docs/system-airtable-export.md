# Resources static Airtable export

Run from `website/`:

```sh
pnpm export:system
pnpm check:system
```

The exporter uses `AIRTABLE_ACCESS_TOKEN` from the environment, `website/.env.local`
or the repository `.env`. It only makes GET requests. It fetches all records from
**Governing Bodies** and **Resources** in **UN System Chart**
(`appJtP9H7xvsl3yAN`), then only the linked **All Entities** records and their
`entity`, `entity_long`, and `entity_link` fields. Master display flags and master
categories belong to another application and are not used. No Airtable records,
fields, links, or views are changed. No runtime API call or continuous sync exists.

## Files and authority

- `data/system-airtable.json` is the static source export. It retains all new-table
  fields, including reviewed contact scopes, but is not imported by the app.
  It is not a base backup or snapshot. There are 87 bodies (five are standalone
  contact-only organs), 239 resource records and 50 linked entities. The completed
  import was read back from saved Airtable records before generating the model.
- `src/data/un-system-presentation.json` holds the approved 50-entity roster,
  chart grouping, per-entity resource relationships/order, contextual label trimming,
  overview flags, and explicit selectors for existing visible contacts and notes.
  Shared bodies/resources remain shared Airtable records. Resource ordering is
  per entity; a single ranking on a shared resource cannot represent that.
  The generated model sorts entities alphabetically by displayed code. The page
  keeps that order except that UNCDF and UNV appear directly after UNDP with
  modest indentation; they remain distinct organizations and full cards.
  UNCDF is labelled autonomous and affiliated; UNV is labelled administered.
  Filtering precedes this presentation grouping, so either child can match alone.
  Category order is Secretariat, Specialized Agencies, Funds and Programmes,
  Related Organizations, Research and Training, Other Entities, Regional
  Commissions, Other ECOSOC Bodies.
  Governing bodies follow the **Grid view** (`viw5DKoTQWqdl2on3`) global order:
  the exporter passes `view` and no overriding `sort`, preserves the API order,
  and verifies all body IDs against a separate unfiltered fetch. A filtered
  view cannot silently omit a record. The per-entity mapping selects membership,
  not body order.
- `src/data/un-system-airtable.json` is the compiled page model. **This is the
  Resources page's sole data import.** Bodies are resolved inline, preserving all
  100 body occurrences (85 original plus 14 reviewed restorations and the approved
  UNV–GA association), 201 entity-resource occurrences and 213 purpose-specific
  placements: 213 normal and 0 marked **Needs review**.
- `src/data/un-system.json` is retained solely as the frozen pre-export parity
  baseline. Neither the exporter nor the page reads it as a data fallback.

The adapter takes body names, official URLs, selected structured contacts,
resource names/URLs, canonical purposes, scoped review notes and registry
assessments from the new tables. The imported source is fetched with fresh
Airtable GET requests after the authorized additions and updates are saved;
research files or an in-memory import payload are not a substitute for readback.
Registry assessment headings (`Documents`, `Mandates`, `Budget`, `Implementation`,
`Results`, `Interoperability`, optional `Scope`) are parsed strictly, including
entity-specific assessment sections on the shared UNDP/UNCDF/UNV tracking resource.
Unsupported formats fail the export instead of silently dropping evidence.

## Explicit presentation exceptions

Master metadata differs from the established page. Twelve overrides preserve
existing presentation without changing All Entities: World Bank and UN Women
codes; ILO, World Bank, UNV and UNAIDS long names; WMO, ITC, UNIDIR, ISA, ECLAC and
UNAIDS homepages. These are narrow intentional overrides, not a second master
catalogue. UNDP and UNV retain their contextual “Decision Tracking Tables” label,
which is also retained in the shared resource's readable assessment field.

The reviewed body `Notes` and `Governance Role` fields hold substantive context.
Explicit prefix/line selectors publish only the relevant entity's context from
shared records. Retired unqualified claims about GA governance and the procedural
IMF fetch note are no longer selected for the public model. All raw canonical
fields remain in the static export.

`Contact Details` is parsed strictly as office/link/scope tuples. Sixteen tuples
across eleven records have explicit endpoint-level presentation rules; holding
body links never determine a contact's scope. Body contacts keep scope text in
tooltips/popovers; entity-wide contacts appear separately under **Additional contacts**.
The shared Board contact appears for UNCDF, UNDP and UNFPA only, while WTO's
entity-wide contact does not appear for ITC. IFAD retains two qualified entity
contacts and ILO four November 2026 session contacts. Existing structured contact
selectors remain in use; new or changed tuple formats fail rather than disappear.
No Contacts page or source is changed. Five principal-organ contact endpoints
remain conserved in the raw export without inventing entity relationships.

## Verification and editing

`pnpm check:system` recompiles the source and checks the generated output.
The frozen pre-export model records the original resource labels, URLs and
assessments; it is a conservation baseline, not the current resource catalogue.
Reviewed governance differences are pinned separately in
`src/data/un-system-reviewed-governance.json`, including all 87 canonical body
records, each entity's governance/contact projection, the fifteen approved new
relationships and unchanged Contacts source bytes. The expanded resource import
requires a separate reviewed acceptance delta covering additions, purpose
assignments, per-entity/per-purpose review status and the explicitly supported
canonical URL updates. Previous destinations remain reachable through readable
review notes; held candidates do not overwrite the original destinations.
Acceptance fixtures are checks, not a second editable data catalogue. Do not
regenerate them to silence an unexplained delta.

The unchanged governance bar is 50 entities, 87 source body records / 100
entity-body occurrences, and all 29 original Contacts endpoint occurrences
conserved. All 24 organization endpoint occurrences are reachable; five
principal-organ endpoints remain stored. The endpoint comparison treats the one
malformed UPU `http://` mailbox link as its email identity; Contacts is untouched.
The initial resource baseline is 134 unique records / 137 entity occurrences.
Saved Airtable readback contains 239 resource records / 242 entity associations:
all 134 original record IDs remain; the initial 101 additions and a separate UNEP framework record plus three user-selected ITC links give 239 records. All 110
candidates and 14 context items are represented; these are review items, not
necessarily distinct new URLs. Three approved canonical URL updates retain the
previous destinations in readable, clickable review notes. Every original
occurrence remains accounted for. The checker
also verifies alphabetical entities and saved Grid-view body order. Body ordering
can change with the view without changing the accepted content.

The exporter validates this reviewed content before writing either output, so an
unexpected source or contact-scope edit requires explicit review. The checker
also catches stale/interrupted output pairs. Future intentional Airtable content
edits need a reviewed acceptance update; they are not silently approved by a
successful API request. API freshness is only the time of the manual export;
there is no continuous sync or mailbox/website availability check.

The view-order behavior is documented by
[Airtable](https://support.airtable.com/articles/1941464361-airtable-web-api-using-filterbyformula-or-sort-parameters).

## Canonical resource purposes and review notes

The new Airtable **Resources** table owns category and review metadata:

- **Purposes** is the canonical multiselect with seven purposes: Treaties and
  conventions, Documents, Strategic plan, Finances, Results, Annual report and
  Results framework. One canonical URL record can have several purposes.
- **Review notes** uses readable scoped blocks with `Entity`, `Purpose`, `Status`
  and `Note` entries. Status is approved or needs review for that particular
  entity/purpose association. A held framework association must not mark the
  same resource's approved strategic-plan association as uncertain, nor mark
  another entity's association as uncertain.

Airtable's existing **Type** retains its registry-assessment meaning; it is not a
competing editable purpose field. The initial classification seed is not retained as a competing source; canonical purposes are read from Airtable. The importer saves new resources, purposes and scoped notes in
Airtable first; the exporter then reads the saved state through the API. No
continuous sync is configured.

Resources uses the Editorial layout. Other prototype components remain unrendered
for comparison during development. A compact, initially closed **Jump to section**
disclosure directly below the Contacts/Resources tabs and above search lists the eight
system groupings in the approved order on demand. Its sticky bar shows the
current group while scrolling; its toggle opens the same vertical list. Manual
expansion stays open until closed or a group is selected, and Escape closes it.
The bar sits below the measured app and system headers; native anchors use stable
section IDs and measured scroll margins. Neither this navigation nor the
Contacts/Resources row relies on horizontal overflow.

Entity search matches only entity codes, full names and governing-body names,
ignoring case and surrounding whitespace. Matching cards retain all their bodies
and resources. Empty groups disappear from both the listing and contents, and
clearing search restores all 50 entities. Resource titles, URLs, notes and contacts
are not searched. Navigation and search do not fetch or change data. Group headings
are larger than entity headings, with all small governance/resource labels using
the same style.

The seven resource sections use the canonical purposes above. Documents combines
the earlier mandate/document display sections without relabelling a documents
portal as a mandate registry. Results framework is distinct from achieved
results. Editorial omits empty sections while keeping all links and qualified
contacts reachable.

Multifunctional resources appear in every applicable section using the same
canonical resource object. Unmatched or ambiguous purposes remain accessible in
**Additional resources** instead of being forced into a category. Held candidates
are included for review, not silently excluded. Only a section's scoped
`needs-review` status produces restrained amber styling and visible **Needs
review** text; approved associations retain the normal presentation. Meaningful
notes are available through the Info tooltip/popover. Previous HTTP(S)
destinations in notes are clickable in the popover, preserving query strings and
fragments. Notes contain readable review context, not migration IDs or raw
provenance payloads.

The exporter projects canonical purposes and scoped review notes into
`resourceType.categories` and `resourceType.reviewByCategory`. Static source and
compiled output must agree with actual saved Airtable GET readback. The saved
current export has 239 resource records, 242 entity associations and 213
purpose-specific placements (213 normal, 0 **Needs review**). These totals
distinguish canonical records from repeated placements of multipurpose links;
previous baseline counts describe the pre-import state. Governance
and contact content retain their separately reviewed acceptance fixture. Section
order is fixed, resource order follows the approved adapter, and governing-body
order follows the saved Airtable view.

## UNV and UNDP-associated presentation

The General Assembly record adds only UNV's entity link and an entity-specific
role bullet describing its founding mandate and overall policy authority. UNDP
administration and immediate joint Executive Board governance remain distinct.
No contact selector is added to UNV's GA occurrence. The review fixture accepts
only this new relationship and role projection; all existing contacts, entity
identities and resources remain unchanged.

Official references: [UNV founding resolution](https://www.unv.org/publications/unga-resolution-2659-establishment-united-nations-volunteers),
[UNV administration and reporting](https://www.unv.org/about-unv/who-we-are), and
[UNCDF autonomy and affiliation](https://www.uncdf.org/governance-and-funding).

## Contact/service links retained in Resources

A canonical office URL may stay in the Airtable Resources table without appearing
as a resource tile. `Type: Contact / service` and confirmed `Purpose: Additional
contacts` blocks route its Name, URL and readable scope to Additional contacts.
No endpoint is copied into another table or hardcoded by entity in the website.
The initial approved move is ICAO's Assembly and Council Secretariat office page;
both governing-body email associations and its separate Languages, Publications
and Conference Management contact remain unchanged. There are now 239 source
records and 242 entity-link associations: 201 resource occurrences, one moved
contact/service occurrence, three governing-body placements and 37 scoped exclusions. The original 137 URLs remain explicitly conserved,
including the approved contact placement. The acceptance fixture names the move
so disappearing or duplicated office links fail the check.

## Confirmations and explicit exclusions

The Secretariat annual-report hub, IFAD13 Results Management Framework and ILO
NORMLEX have confirmed purpose associations. Framework indicators and targets
remain a separate category from achieved results. NORMLEX retains its precise
query-bearing URL and standards/ratification scope.

The redundant new IMF Forty-Fourth Issue PDF has `Status: Excluded` with the
readable reason in its canonical review block. Its URL and entity link remain
in Airtable; no duplicate is silently deleted. The retained Selected Decisions
hub is unchanged and remains displayed. Excluded scopes do not enter resource
sections, while the checker still accounts for the candidate. All 110 candidate
records are accounted for: 108 displayed and two explicitly excluded (the redundant IMF PDF and reviewed UNECE Finances link). A future
export cannot resurrect the PDF without changing the reviewed source fixture.

## Reviewed placements and scoped decisions

Governing-body and office navigation pages have explicit placements rather than
being forced into a resource purpose. ITU Council's URL lives on the Council
record. UNESCO's Executive Board Secretariat URL lives in the Board's Contact
Pages; the body link uses its specific Executive Board hub. Each former Resources
row uses its existing Governing Bodies link and a placement Type; its URL cell is
empty, leaving one editable endpoint source. The checker resolves those linked
canonical endpoints and verifies the page actually exposes them.

`Status: Excluded` is scoped to an entity and purpose. UNCDF and UNV no longer
show the shared decision-tracking resource, while UNDP still does. These resource
exclusions do not change governing-body memberships, links or contacts. The UNV
knowledge portal and Board-tag resource, UNICRI Publications, UNIDO overview,
ITU session snapshot and UN Tourism session landing page are explicitly excluded
rather than deleted. All 110 candidates and 14 contexts remain accounted for;
some legacy associations are intentionally excluded and retained canonically.

UN Tourism's E-Library GA collection is confirmed Documents. WHO, IFAD PRISMA,
UNICEF and WFP frameworks and the other user-reviewed destinations use normal
styling. WHO's historical GPW alignment and ISA's draft/adoption qualifications
remain factual notes; approval does not assert a newer adopted edition.

UNEP's strategy landing page remains Strategic plan. Results framework instead
links to its explicitly linked publication for the 2026–2027 programme of work,
with the proposed-document/adoption qualification retained. This separates two
canonical resources and preserves the original plan scope.

The IOM migration-law database uses the working official root
https://imldb.iom.int/ instead of the obsolete SharePoint path. Direct HTTP checks
verified the root and a collection record (200), while the old path returned 404.
The official IOM landing page links to the root; earlier research-tool 403s were
not treated as proof of universal downtime. No browser testing was used.

## Latest scope review

The reviewed user corrections exclude 12 further entity-resource associations: standalone constitutive texts (UNIDIR, UNRISD, UNSSC, UNU and ECA), UNIDIR/UNRISD funding-support pages, UNSSC Donors, UNITAR governance overview, ITC proposed programme budget, UN Women Data Hub and UNCTAD Reform Tracker. Genuine legal-instrument collections remain. UNIDIR and UNRISD have no Finances links. UNU strategy and the three new UNCTAD legal/annual-report candidates are confirmed. UN Women strategy now points to the retrieved official UNW/2025/7 plan PDF for 2026–2029. The user supplied and confirmed three exact ITC strategic-plan, results-based-management and funding URLs; these are now Approved and replace the generic governance resource. No ITC lookup remains pending.

## Entity-specific shared-board pages and final regional review

The single joint Executive Board retains its identity, default UNDP URL, memberships and contacts. Its readable `Entity pages` field stores official UNOPS and UNFPA page URLs, one scoped line each; the compiler validates scopes against actual linked entities and uses the matching URL only for that entity. The UNOPS resource URL is transferred to this field rather than duplicated in Additional resources. The API backup/readback confirms only the new tables changed.

UNAIDS Results and Transparency Portal is approved under both Results and Results framework. UNHCR candidate resources, ECLAC annual reporting, and UNRWA strategy/annual reporting are confirmed with factual periods retained. UNAIDS/UNHCR redundant governance navigation, UNHCR Operational Data Portal, UNECE Additional resources/Finances, ECLAC evaluation/subsidiary/programme-budget links, ESCAP Additional resources, ESCWA data/committee/overview links, and UNRWA Funding Trends are explicitly excluded per entity. UNECE/ESCAP treaty collections, governing bodies and UNRWA transparency portal remain. Evaluation research is not imported.

## Completed whole-page review

Every page-visible review marker was enumerated: seven remained. Six retained resource purposes are now Approved according to the user’s completed review; UNCTAD evaluation is explicitly excluded because evaluation coverage is outside the current scope. ECE and ESCAP treaties, UNHCR planning/funding overview, UNOPS framework purpose on the strategy hub, UNEP framework, and ICC committee context no longer carry obsolete review-pending styling. Factual scope/period notes remain available: ESCAP’s earlier empty listing, UNEP’s proposed programme and unestablished subsequent adoption, UNOPS’s shared strategy/framework destination, and ICC’s contextual governance function. The checker now fails on any page-visible pending purpose or stale aggregate review flag; the current total is zero.
