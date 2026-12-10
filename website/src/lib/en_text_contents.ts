/**
 * Centralized explainer texts for the UN80 Mandate Registry
 * This file contains all help text, tooltips, and explanations used throughout the app
 */

export const explainerTexts = {
  pageTitles: {
    sources: 'Mandate Registry — Mandate sources',
    agendas: 'Mandate Registry — Intergovernmental agendas',
    entities: 'Mandate Registry — UN entities and programmes',
    mandate: '{symbol} — Mandate Registry',
    about: 'About the Mandate Registry',
  },
  siteMenu: {
    label: 'Menu',
    more: 'More',
    about: 'About',
    technicalBriefing: 'Technical briefing',
  },
  secretariatNavigation: {
    label: 'Secretariat navigation',
    aboutView: 'About {view}',
    mandateSources: 'Mandate sources',
    entitiesAndPrograms: 'Implementing entities',
    agendaItems: 'Mandating bodies',
    reports: 'Implementation reports',
    cards: {
      documents: 'Documents',
      cited: 'cited as mandates for 2027',
      bodiesDescription: 'issuing the documents',
      entities: 'Entities',
      entitiesDescription: 'implementing the mandates',
      reports: 'Reports',
      reportsDescription: 'on mandate implementation',
      outOf: 'out of {total}',
      sourcesAction: 'Search documents',
      bodiesAction: 'Browse agendas',
      entitiesAction: 'View their mandates',
      reportsAction: 'See them in context',
      loading: 'Loading registry totals',
    },
    scope: {
      budget: 'Citation budget',
      budgetShort: 'Budget {year}',
      citedOnly: 'Cited in the budget only',
    },
    explainers: {
      sources: {
        overview:
          'This table provides an overview of all mandate documents that have been adopted by the General Assembly, Security Council, Economic and Social Council and Human Rights Council from 1946 to today. You can see which ones are under implementation, and which entities implement them.',
        guidance: [
          'Click on a document to read it, explore its versions and how they have changed over time, learn about the entities and programmes that implement them, and find reports about their implementation.',
          'Add additional columns and filters to systematically explore the universe of mandates.',
        ],
      },
      agendas: {
        overview:
          'This page provides an overview of the four largest mandating bodies and their agendas. It lists agenda items of their sessions and links to the mandates that have been adopted under them. It also connects similar agenda items that are considered by multiple bodies.',
        guidance: [],
      },
      entities: {
        overview:
          'This page provides an overview of the structure of the budget documents (Programme Budget and Budget of Peacekeeping Operations) where entities cite what mandates their work is based on.',
        guidance: [
          'You can zoom into the parts, sections and programmes of the budget, the entities and subprogrammes that sit in them, and their mandate citations and historical expenditure.',
          'Use search and filters to see related programmes at one glance.',
        ],
      },
    },
  },
  secretariatReports: {
    heading: 'Reports',
    workInProgress: 'A dedicated reports overview is coming soon.',
    interim: 'In the meantime, explore reports through their',
    link: 'mandate documents',
  },
  entitiesAndProgrammes: {
    clusterDisclaimer:
      'These clusters group entities and programmes to help you explore. They do not represent official UN structures or reporting relationships.',
    search: 'Search entities and programmes',
    cluster: 'Filter by cross-cutting topics',
    allClusters: 'No filters',
    searchClusters: 'Search cross-cutting topics',
    clearClusterSearch: 'Clear topic search',
    noClusterOptions: 'No matching topics.',
    clusterUnavailable:
      '{count} programme entries have no verified binding in this budget cycle.',
    unverifiedCluster:
      'No exact same-cycle source-to-row binding is available.',
    noResults: 'No matching budget locations.',
    location: 'Budget location',
    documents: 'Mandate documents',
    openMandates: 'View mandates cited at this budget location',
    peacekeepingGroup: 'Peacekeeping group',
    groups: { missions: 'Missions', support: 'Support account' },
    expenditure: 'Expenditure',
    unavailable: 'Unavailable',
    unavailableScope:
      'No matching historical expenditure breakdown is published for this location.',
    empty: 'No budget locations recorded for this citation budget cycle.',
    coverage:
      'Counts are distinct mandate source documents cited at each location. Bars compare each count with the largest count in this table. The official 2027 programme structure includes locations with no recorded mandate citations; existing citation locations are retained. Counts overlap: parent counts need not equal child sums.',
    moneyNote:
      'Historical expenditure is shown only for matched entity and subprogramme scopes. Bars compare each amount with the largest displayed amount; figures cover reported funding sources and may have different financial scopes. Amounts must not be added across hierarchy levels or repeated locations and are not allocated to mandates. Reporting periods are 2025 for programme-budget expenditure and 2024/25 for peacekeeping accounts, independently of the citation budget cycle. Open an amount for its period, funding breakdown and source documents.',
    part: 'Part',
    section: 'Section',
    programme: 'Programme',
    subprogramme: 'Subprogramme',
    expand: 'Expand',
    collapse: 'Collapse',
  },

  // Main page and overview
  mainHeader: {
    title: 'UN Mandate Registry',
    headline: 'See what the UN is asked to do.',
    versionTag: 'Beta Version',
    shortDescription:
      'Member States establish mandates for UN entities by adopting resolutions and other documents.\nExplore these mandates, see who implements them, and find reports on their implementation.',
    shortDescriptionPlain:
      'Member States establish mandates for UN entities by adopting resolutions and other documents. Explore these mandates, see who implements them, and find reports on their implementation.',
    /** The same intro as two lines, one per sentence (home). */
    introLines: [
      'Member States establish mandates for UN entities by adopting resolutions and other documents.',
      'Explore these mandates, see who implements them, and find reports on their implementation.',
    ],
    learnMore: 'Learn more',
    /** Intro of the "Familiar" home: what a mandate is, in plain words. */
    whatIsAMandate:
      'A mandate is a decision of a UN body, such as the General Assembly or the Security Council, that asks the UN to do something: hold a meeting, write a report, run a mission, help countries. This registry collects all such decisions since 1946. Each year, the entities of the Secretariat cite some of them in the proposed programme budget as the mandates behind their work. The registry shows who adopted each decision, which entities cite it, and the reports on what was done.',
    un80Link: 'https://www.un.org/un80-initiative/en',
    mandateImplementationLink:
      'https://www.un.org/un80-initiative/en/report-mandate-implementation-review',
    fullDescription: [
      'This version of the registry provides access to mandate source documents cited by UN Entities in support of resource requirements in the Proposed UN Programme Budget for 2026 and 2027 and the Peacekeeping Budget for 2025/2026 and 2026/2027. The Registry serves as a technical reference to assist Member States in assessing current mandate implementation arrangements across the UN System.',
    ],
    disclaimer:
      'As the list of UN Entities in this registry is derived from the budget submissions to the General Assembly, it includes Entities that are independent of the Secretariat and the Secretary-General. The inclusion of these Entities here is for reference only and is not intended to indicate that they are within the scope of the UN80 Initiative.',
  },

  about: {
    heading: 'About the mandate registry',
    links: [
      {
        label: 'UN80 Initiative',
        href: 'https://www.un.org/un80-initiative/en',
      },
      {
        label: 'General Assembly resolution 80/251',
        href: 'https://docs.un.org/en/A/RES/80/251',
      },
      {
        label: 'Dag Hammarskjöld Library',
        href: 'https://digitallibrary.un.org/',
      },
      { label: 'Official Document System', href: 'https://documents.un.org/' },
      {
        label: 'Proposed Programme Budget of the UN Secretariat',
        href: 'https://www.un.org/en/ga/fifth/81/ppb2027.shtml',
      },
      {
        label: 'proposed peacekeeping budgets',
        href: 'https://digitallibrary.un.org/search?ln=en&p=A/80/604/Add.*&f=&action_search=Search&c=Resource+Type&c=UN+Bodies&sf=year&so=d&rg=50&fti=0',
      },
      {
        label: 'Plan Outline',
        href: 'https://digitallibrary.un.org/record/4081209?ln=en&v=pdf',
      },
      { label: 'iGov', href: 'https://igov.un.org/home-page' },
      {
        label: 'agenda and annotations',
        href: 'https://docs.un.org/en/A/HRC/63/1',
      },
      {
        label: 'matters considered',
        href: 'https://main.un.org/securitycouncil/en/content/highlights-2025',
      },
      {
        label: 'Mandate Focal Points',
        href: 'https://mandate-focal-points.un-two-zero.org/',
      },
    ],
    introduction:
      'The mandate registry has been developed to support the work of the UN80 Initiative, workstream 2: mandate implementation review, and in response to paragraphs 4, 29 and 30 of General Assembly resolution 80/251 of 31 March 2026. It gives detailed insights into the mandates of the UN Secretariat and an overview of governing bodies across the UN System, as well as focal points for Member States to contact about mandate design.',
    methodologyHeading: 'Methodology and scope',
    scope:
      'The mandate registry includes more than 40,000 resolutions and other mandate source documents from 1946 to today. These cover all resolutions, decisions, and presidential statements of the four largest mandating bodies: General Assembly, Security Council, Economic and Social Council, and Human Rights Council. Nineteen other mandating bodies and other sources are also included, to the extent that their documents are cited by entities as mandates.',
    sourcesIntroduction: 'The specific data sources are:',
    sources: [
      'The metadata for these documents is retrieved from the Dag Hammarskjöld Library, along with full texts from the Official Document System.',
      'Information about which entities are implementing mandates is based on the Proposed Programme Budget of the UN Secretariat and proposed peacekeeping budgets, complemented by resolutions relating to the UN Secretariat’s priority areas in its Plan Outline. The proposed programme budget includes both sections about “Mandates and background” that explain why programmes exist, and about “Legislative mandates” that explain why specific programmes and subprogrammes require resources (see infographic below). Some entities covered by the proposed programme budget are independent of the Secretariat and the Secretary-General. They appear in the registry because they are included in those budget proposals; their inclusion does not imply that they fall within the scope of the UN80 Initiative.',
      'Links to reports are established using metadata from the Dag Hammarskjöld Library and references extracted from the full texts.',
      'Agendas of intergovernmental bodies are integrated via iGov for the General Assembly and the Economic and Social Council, and via its agenda and annotations for the Human Rights Council; for the Security Council, its matters considered are integrated.',
      'Focal point contacts are designated by their entities via the Mandate Focal Points data entry portal.',
    ],
    infographicAlt: 'How mandate source documents are identified',
  },

  focalPoints: {
    heading: 'Find the right person to talk to.',
    introduction:
      'To support Member States during the design of mandates, UN entities have designated focal points.\nSearch by keyword to find relevant contact points across entities, and click on an entry for more details.',
    designationIntroduction: 'UN entities can designate their focal points',
    designationLink: 'here',
  },

  technicalBriefing: {
    // Page heading, metadata title and the player's accessible title.
    title: 'Technical Briefing on the Mandate Registry 2026',
    introduction:
      'A recorded briefing on how to use the Mandate Registry, prepared as part of the UN80 Initiative. It walks through specific examples of what the registry can be used for and how to get the most from it.',
    chaptersHeading: 'Chapters',
    chapters: [
      { seconds: 0, title: 'Introduction' },
      { seconds: 361, title: 'Demonstration' },
      {
        seconds: 414,
        title: 'Filtering by mandating bodies and implementing entities',
      },
      { seconds: 462, title: 'Searching resolutions and their evolution' },
      { seconds: 556, title: 'Finding programmes citing the resolution' },
      { seconds: 661, title: 'Finding reports related to the resolution' },
      { seconds: 690, title: 'Searching the full text of the resolution' },
      { seconds: 738, title: 'Other features' },
      { seconds: 791, title: 'Comparing text of successive resolutions' },
      { seconds: 886, title: 'Finding Focal Points' },
      { seconds: 962, title: 'Filtering by programmes and agenda' },
      { seconds: 1119, title: 'Other tools' },
    ],
  },

  // Shared UN system header and navigation
  systemHeader: {
    headline: 'Understand mandates across the UN system',
    introduction: 'Beyond the',
    secretariat: 'UN Secretariat',
    description:
      ', the UN system comprises dozens of funds, programmes, specialized agencies, related organizations, and other entities. Explore their governing bodies, find contact information, and access resources that provide transparency over mandates, finances and results.',
  },

  systemResources: {
    overview: {
      viewLabel: 'Resources view',
      details: 'Details',
      table: 'Overview',
      entity: 'Entity',
      entry: 'entry',
      entries: 'entries',
      noEntries: 'No entries',
      caption:
        'UN system entities, governing bodies and resource coverage by category',
    },
    categoryNavigation: 'UN system categories',
    jumpToSection: 'Jump to section',
    searchLabel: 'Search entities and governing bodies',
    searchPlaceholder: 'Search entities or governing bodies',
    clearSearch: 'Clear search',
    matchingEntities: 'matching entities',
    noMatches: 'No matching entities or governing bodies.',
    governingBodies: 'Governing bodies',
    entityContacts: 'Additional contacts',
    contactScope: 'Contact scope',
    undpAssociates: 'Associated with UNDP',
    undpRelationships: {
      UNCDF: 'Autonomous organization affiliated with UNDP',
      UNV: 'Programme administered by UNDP',
    },
    resources: 'Resources',
    treaties: 'Treaties and conventions',
    documents: 'Mandate sources',
    strategicPlan: 'Strategic plan',
    budget: 'Finances',
    results: 'Results',
    annualReport: 'Annual report',
    resultsFramework: 'Results framework',
    needsReview: 'Needs review',
    resourceNotes: 'Resource details and review notes',
    additional: 'Additional resources',
    categoryDescriptions: {
      governingBodies:
        'Bodies responsible for an entity’s governance, oversight or intergovernmental direction.',
      treaties:
        'Treaties and conventions relevant to an entity’s mandate, including collections and status information.',
      mandates:
        'Sources for finding the resolutions, decisions and other official texts that establish or guide an entity’s mandate.',
      strategicPlan:
        'Multiyear priorities and plans that guide an entity’s work.',
      budget:
        'Budgets, financial reports and portals showing how an entity’s resources are allocated or spent.',
      resultsFramework:
        'Expected results and the indicators, baselines or targets used to measure progress.',
      results:
        'Reporting on what an entity has delivered or achieved against its plans.',
      annualReport:
        'Yearly reports summarizing an entity’s activities and performance.',
      additional:
        'Other institutional resources that provide context beyond the categories above.',
    },
  },

  systemNavigation: {
    label: 'UN system navigation',
    contacts: 'Contacts',
    resources: 'Resources',
  },

  // Page metadata (reuses mainHeader content)
  get pageMetadata() {
    return {
      title: this.mainHeader.title,
      description: this.mainHeader.shortDescriptionPlain,
    }
  },

  // Data Cards (Summary Statistics)
  dataCards: {
    sectionTitle: 'Mandate Source Documents',
    sourceDocuments: {
      title: 'Source Documents',
      description:
        'The total number of unique resolutions, decisions, presidential statements, and other formal documents containing mandates for UN Entities.',
    },
    unOrgans: {
      title: 'UN Organs & Bodies',
      description:
        'The competent principal organs (including the General Assembly, the Security Council, and the Economic and Social Council) and subsidiary organs of the United Nations and other bodies that have given mandates to UN Entities.',
    },
    unEntities: {
      title: 'UN Entities',
      description:
        'The UN Entities that cite, in their budget submissions, documents containing mandates.',
    },
    citations: {
      title: 'Citations',
      description:
        'The total number of times these source documents are cited by UN Entities in their budget documents.',
    },
    citationsByEntity: {
      title: 'Citations by Entity',
      description:
        'The total number of times these source documents are cited by the selected UN Entity in their budget documents.',
    },
  },

  // Filter Controls
  filters: {
    keywordSearch: {
      label: 'Keyword Search',
      betaTag: 'new',
      placeholder: 'Search titles, symbols, subjects...',
      tooltip:
        'Search for specific terms to find mandate source documents. Press Enter to search.',
    },
    unOrgan: {
      label: 'UN Organ & Body',
      placeholder: 'Filter by UN Organ or Body...',
      searchPlaceholder: 'Search organs...',
      emptyPlaceholder: 'No organs found.',
      tooltip:
        'Filter by the organs and other bodies that have given mandates to UN Entities. These include the six principal UN organs, their subsidiary organs, and other governing bodies that issue mandates through resolutions and other documents.',
    },
    unEntity: {
      label: 'UN Entity',
      placeholder: 'Filter by UN Entity citing a document...',
      searchPlaceholder: 'Search Entities...',
      emptyPlaceholder: 'No Entities found.',
      tooltip:
        'Filter by entity citing the documents in their budget submissions.',
    },
  },

  // Advanced Filters
  advancedFilters: {
    programme: {
      label: 'Programme',
      placeholder: 'Filter by Programme...',
      searchPlaceholder: 'Search Programmes...',
      emptyPlaceholder: 'No programmes found.',
      tooltip: 'Filter by programmes in the proposed UN programme budget.',
    },
    subjects: {
      label: 'UN Library Subjects',
      placeholder: 'Filter by Subject...',
      searchPlaceholder: 'Search subjects...',
      emptyPlaceholder: 'No subjects found.',
      tooltip:
        'Filter by subject headings from the UN Bibliographic Information System. These describe the main topics and themes of each document.',
    },
    budgetDocument: {
      label: 'Budget Document',
      placeholder: 'Select Budget Document Type...',
      tooltip:
        'Filter by the budget document where the entity cites the mandate.',
    },
    documentType: {
      label: 'Document Type',
      placeholder: 'Filter by Document Type...',
      searchPlaceholder: 'Search document types...',
      emptyPlaceholder: 'No document types found.',
      tooltip:
        'Filter by the type of document, such as Resolution or Decision.',
    },
    agendaItem: {
      label: 'Agenda Item',
      placeholder: 'Filter by Agenda Item...',
      searchPlaceholder: 'Search agenda items...',
      emptyPlaceholder: 'No agenda items found.',
      tooltip:
        'Filter by the UN agenda item under which the document was adopted.',
    },
    yearRange: {
      label: 'Year Range',
      tooltip:
        'Filter documents by the year they were issued. Use this to focus on recent mandate sources or track how mandate patterns have evolved over time.',
    },
  },

  // The query grammar every search field over prose shares — the documents
  // table search and the paragraph search on the detail page. Each field
  // documents it behind a "?"; one copy here so the two cannot describe
  // different rules.
  searchSyntax: {
    title: 'How search works',
    rules: [
      'Terms separated by spaces must all appear.',
      'Use "quotes" to match an exact phrase.',
      'Start a term with a minus to exclude it.',
      'Only a typed minus excludes. A dash pasted from a document is searched as text.',
    ],
  },

  // Sorting and UI Elements
  sorting: {
    placeholder: 'Sort by...',
  },

  // Common UI placeholders
  ui: {
    select: {
      default: 'Select an option...',
      search: 'Search...',
      empty: 'No options found.',
    },
  },

  // Download menu under the document table
  exportMenu: {
    // {limit} is replaced with the export limit, e.g. 1,000.
    overLimit:
      'Downloads are limited to {limit} documents. Narrow the filters to download this list.',
  },

  // Mandate List
  mandateList: {
    sectionTitle: 'Document List',
    sectionTooltip:
      'Each document shown below contains formal mandates that instruct UN Entities to perform specific tasks. Click on any document to see detailed information about what the mandate is about and which Entities cite it in their budget submissions.',
    documentSymbol:
      'Document symbol - the official UN identifier for this source document',
    issuingOrgan: {
      title: 'Issuing Organ',
      description: 'The organ that issued this source document.',
    },
    year: 'Year this mandate document was issued',
    searchRelevance:
      'Search relevance score - how closely this document matches your search terms',
    citationCount:
      'Citation count shows how often this mandate document is cited by UN Entities in their budget submissions.',
  },

  // Version matching: concise toggle guidance and the detailed methodology disclaimer.
  entityExpenditure: {
    heading: 'Entity expenditure',
    loading: 'Loading expenditure…',
    note: 'Historical expenditure covers the complete programme or subprogramme, not this mandate.',
    overview: 'For an overview of all UN entities and programmes, see',
    period: 'Reporting period',
    source: 'Source data',
    detailHeading: 'Historical expenditure (USD)',
    breakdown: 'By funding source',
    sources: 'Source documents',
    document: 'Source document',
    dataset: 'Data (JSON)',
    portal: 'Open UN',
    open: 'Open expenditure in Open UN',
    funding: {
      regular_budget: 'Regular budget',
      other_assessed: 'Other assessed',
      extrabudgetary: 'Extrabudgetary',
    },
    unavailable: {
      dco_scope:
        'DCO expenditure unavailable: the Resident Coordinator System has a different financial scope.',
      unsoh_period:
        'Unavailable: UNSOH was established after the 2024/25 expenditure reporting period.',
      not_matched:
        'Entity expenditure unavailable: no matching amount is published in the selected data.',
      ambiguous:
        'Entity expenditure unavailable: the financial scope could not be matched unambiguously.',
      source_unavailable: 'Expenditure data is temporarily unavailable.',
    },
  },
  focalPointGrouping: {
    unclassified: 'Other / Unclassified',
  },
  versionMatching: {
    groupTooltip:
      'Show recurring resolutions as one row per series, displaying the most recent version matching your filters. Expand a row to see earlier versions. Versions are grouped automatically by title and mandating body.',
    disclaimer:
      'Versions are identified automatically by matching titles within the same mandating body (~97% accuracy on a manual audit).',
  },

  // Mandate Detail Page — the disclaimers behind the `i` beside each section
  // heading, off the page until asked for. They used to render as their own
  // always-visible line; the `i` keeps a caveat about how content was derived
  // distinguishable from the `?`, which says what a section does.
  mandateDetail: {
    paragraphs: {
      title: 'Paragraphs',
      betaDisclaimer:
        'Paragraph content is machine-extracted from UN documents. For authoritative content, please refer to the official UN document.',
    },
    citationCounts: {
      programmeTitle: 'Title',
      title: 'Who cites this mandate in the budget?',
      location: 'Entity',
      programme: '(Sub-)Programme',
      mandates: 'Total mandates cited',
      expenditure: 'Expenditure',
      howTo:
        'Each entity is followed by its cited subprogrammes. General budget citations are included in entity totals without a separate row. Counts are distinct mandate documents cited by the entity or at that location; entity totals are counted independently, not added from the children.',
      general: 'General budget citations',
      noLocation: 'No budget location recorded',
      showAll: 'Show all',
      showFewer: 'Show fewer',
      entity: 'entity',
      entities: 'entities',
      disclaimer:
        'Extracted automatically from each entity’s budget submission.',
    },
    sgReports: {
      title: 'Title',
      symbol: 'Symbol',
      year: 'Year',
      resolution: 'Mandate resolution',
      disclaimer:
        'Identified automatically from the metadata in each report’s UN Digital Library catalogue record. This can be an incomplete picture of which reports were submitted under this mandate.',
    },
    sgReportsPageOne: {
      title: 'Which reports state they were submitted under this mandate?',
      disclaimer:
        'Read automatically from what each report states, in its opening pages, it was submitted under. Only reports that have been read are included, and a report that does not state this in its opening pages is not listed.',
      notAccepted:
        'No reports are listed here yet: links read from the reports themselves have not been approved for display.',
    },
    sgReportsUnion: {
      title: 'Which reports were submitted under this mandate?',
      disclaimer:
        'Identified automatically from each report and its UN Digital Library record. Each row shows the mandate documents it was linked to.',
      statedInReport: 'Stated in the report',
      perCatalogueNotes: 'Per catalogue notes',
      notAccepted:
        'Links read from the reports themselves have not been approved for display yet, so only reports found through the catalogue notes are listed.',
      annexChipTitle:
        'Per the catalogue notes, an annex to this report, rather than the report itself, was submitted pursuant to this resolution.',
      annexNotePrefix: 'Per the catalogue notes:',
    },
    versionHistory: {
      collectionDisclaimer:
        'Grouped automatically by matching titles within the same mandating body.',
    },
    relatedMandates: {
      disclaimer:
        'Experimental. Suggested automatically from shared UN Library subject headings, weighted by how rare each shared heading is; no editorial review. Documents in this document’s own version history are excluded.',
    },
  },
  agendaItems: {
    clusterDisclaimer:
      'These clusters group related agenda items to help you explore. They are not official classifications of intergovernmental work.',
    sessionWithYears: '{session} {years}',
    body: 'Agenda body',
    search: 'Search agenda items',
    committee: 'Committee',
    allCommittees: 'All committees',
    noCommitteeTag: 'No committee tag',
    searchCommittees: 'Search committees',
    clearCommitteeSearch: 'Clear committee search',
    noCommitteeOptions: 'No matching committees.',
    noResults: 'No matching agenda items.',
    ga: 'General Assembly',
    ecosoc: 'Economic and Social Council',
    hrc: 'Human Rights Council',
    sc: 'Security Council',
    year: 'Year',
    matters: 'Matters considered',
    meetings: 'Meetings',
    scExplanation:
      'These are matters considered at formal Security Council meetings in {year}, rather than a single annual numbered agenda.',
    scCoverageComplete:
      'Complete annual coverage; latest sourced meeting: {date}.',
    scCoveragePartial:
      'Partial coverage through {date}; unresolved source gaps remain.',
    scSearch: 'Search matters considered',
    noMatters: 'No matching matters considered.',
    scError: 'Matters considered could not be loaded. Please try again later.',
    scPermission:
      'Security Council mandate document counts unavailable: read access to the document catalogue has not been configured.',
    hrcPermission:
      'HRC mandate document counts unavailable: read access to the document catalogue has not been configured.',
    session: 'Session',
    item: 'Agenda item',
    resolutions: 'Mandate documents',
    openResolutions: 'Open mandate documents',
    countsLoading: 'Loading mandate document counts',
    countsUnavailable:
      'Some mandate document counts are temporarily unavailable.',
    retryCounts: 'Try again',
    relatedItems: 'Related items',
    currentItem: 'Current item',
    viewClusterResolutions: 'View cluster mandate documents',
    viewResolutions: 'View mandate documents',
    unavailable: 'Unavailable',
    filter: 'Agenda',
    committeeAbbreviations: {
      'First Committee': 'C1',
      'Second Committee': 'C2',
      'Third Committee': 'C3',
      'Fourth Committee': 'C4',
      'Fifth Committee': 'C5',
      'Sixth Committee': 'C6',
    },
    permission:
      'Agenda items unavailable: read access to the agenda mirror has not been configured. An administrator needs to grant schema access and read access to the agenda items table.',
    error: 'Agenda items could not be loaded. Please try again later.',
    empty: 'No agenda snapshot is available for this body.',
    sessionUnavailable: 'Session unavailable',
    sourceNotes: 'Source notes',
    snapshot: 'Mirror updated',
    rows: 'Source rows',
    nodes: 'Agenda items',
    duplicates: 'Repeated allocations combined',
    exclusions:
      'Rows excluded because their source body, session or item did not match',
    unresolved: 'Catalogue references without an unambiguous mirrored item',
    titleDifferences: 'Items with different catalogue titles',
    provisional:
      'This view uses the available mirror snapshot; source completeness has not been certified.',
    expand: 'Expand',
    collapse: 'Collapse',
    unclassifiedTitle: 'Title unavailable',
  },
} as const
