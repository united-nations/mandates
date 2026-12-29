import type { BreakdownKey } from '#lib/document-breakdown/views'

export const GROUP_WORD_ORDER = [
  'adj',
  'noun',
  'by',
  'on',
  'date',
  'title',
] as const

export interface BoxWords {
  label: string
  narrowLabel?: string
  verb?: string
  group: Partial<Record<(typeof GROUP_WORD_ORDER)[number], string>>
  note?: string
}

export const page = {
  title: 'Documents in the Mandate Registry',
  opening:
    'The Registry holds about {n} documents. This page shows what they are, and which of them the 2027 budget documents cite.',
  otherViews: 'Other views',
  viewsLabel: 'Views',
  formLabel: 'Show as',
  forms: {
    flow: 'Flow',
    list: 'List',
    treeMap: 'Tree map',
  },
  reset: 'Reset',
  termsHeading: 'What the terms mean',
  terms: [
    'Cited in 2027 budget documents: named in the proposed programme budget for 2027, the plan outline or a peacekeeping budget. Work may still take place under texts that are not cited.',
    'Budget and procedural texts: budgets, elections, agendas, membership, reports noted and arrangements for meetings. Policy texts are all the others.',
    'Same title: texts are grouped by shared title. A shared title usually marks a series, but does not prove one, or show that a later text replaced an earlier one. Later means adopted in a later year.',
    'Security Council statements are not grouped, since their titles name a meeting.',
  ],
  cited: 'Cited in 2027 budget documents',
  notCited: 'Not cited',
  citedSuffix: 'cited',
  documentsShown: 'Documents shown',
  excluded: 'Excluded:',
  undo: 'Undo',
  tooSmallToLabel: 'Too small to label:',
  tooSmallToOpen: 'Open, but too small here to show its parts:',
  hint: {
    point:
      'Point at a box for a summary. Click it to list its documents below. Click',
    tap: 'Tap a box to list its documents below. Tap',
    parts: 'to see its parts.',
  },
  open: 'Open',
  close: 'Close',
  documents: 'Documents',
  exclude: 'Exclude',
  clear: 'Clear',
  clearLabel: 'Clear the selection',
  search: 'Search symbol, title, body or year',
  noResults: 'No documents found.',
  loading: 'Loading documents',
  failed: 'The documents could not be loaded.',
  retry: 'Try again',
  columns: {
    symbol: 'Symbol',
    title: 'Title',
    body: 'Body',
    year: 'Year',
  },
  missingTitle: '(no title recorded)',
  missingBodyOrYear: 'Not recorded',
  relatedPage: 'Related page:',
}

export const howToRead = {
  flow: 'The height of a bar is its number of documents; the first is all {n}.',
  list: 'The length of a bar is its number of documents; the first is all {n}.',
  listWithExclusions: 'The first bar is the {n} documents shown.',
  flowWithExclusions: 'The first bar is the {n} documents shown.',
  treeMap: 'The whole area is all {n} documents.',
  treeMapWithExclusions: 'The whole area is the {n} documents shown.',
  treeMapInsideBox: 'The whole area is the {n} named above.',
  shares: 'Percentages are of the box each part comes from.',
  sharesWithExclusions: 'Percentages are of what each box still shows.',
}

export const views: Record<BreakdownKey, { tab: string; title: string }> = {
  step_by_step: {
    tab: 'Step by step',
    title: 'From all documents to recent uncited policy texts',
  },
  by_type: {
    tab: 'By type',
    title: 'Documents by type',
  },
  by_citation: {
    tab: 'By citation',
    title: 'Documents by citation',
  },
  by_subject: {
    tab: 'By subject',
    title: 'Documents by subject',
  },
  by_shared_title: {
    tab: 'By shared title',
    title: 'Documents by shared title',
  },
  by_issuing_body: {
    tab: 'By body',
    title: 'Documents by body',
  },
}

export const divisions: Record<string, string> = {
  by_citation: 'By citation',
  by_subject: 'By subject',
  by_kind_of_text: 'By kind of text',
  by_kind_of_budget_or_procedural_text: 'By kind',
  by_later_text_of_same_title: 'By later text of the same title',
  by_citation_of_later_text: 'By citation of the later text',
  by_year_adopted: 'By year adopted',
  by_issuing_body: 'By body',
  by_document_type: 'By type of document',
  by_subject_area: 'By subject area',
  by_number_of_texts_a_year: 'By number of texts a year',
  by_citation_and_later_text_of_same_title: 'By citation',
}

export const boxWords: Record<string, BoxWords> = {
  all_documents: {
    label: 'All documents',
    group: {
      noun: 'documents',
    },
    note: 'Every document in the Registry, counted once.',
  },
  cited_in_budget_documents: {
    label: 'Cited',
    verb: 'are cited in 2027 budget documents',
    group: {
      adj: 'cited',
    },
    note: 'Named as a basis for work in the proposed programme budget for 2027, the plan outline or a peacekeeping budget.',
  },
  not_cited_in_budget_documents: {
    label: 'Not cited',
    verb: 'are not cited in 2027 budget documents',
    group: {
      adj: 'uncited',
    },
    note: 'Work may still take place under these texts.',
  },
  budget_and_procedural_texts: {
    label: 'Budget and procedural texts',
    verb: 'are on budget or procedural matters',
    group: {
      on: 'on budget or procedural matters',
    },
    note: 'Budgets and financing, elections and credentials, agendas and reports noted, and membership.',
  },
  policy_texts: {
    label: 'Policy texts',
    verb: 'are policy texts',
    group: {
      noun: 'policy texts',
    },
    note: "All texts that are not budget or procedural: those on the subjects of the Organization's work and on its administration, which can carry requests that last.",
  },
  budget_and_financing: {
    label: 'Budget and financing',
    verb: 'are on budget and financing',
    group: {
      on: 'on budget and financing',
    },
    note: 'Budgets, financing of missions and tribunals, scales of assessment, accounts and audit, and texts adopted under a budget agenda item.',
  },
  elections_and_credentials: {
    label: 'Elections and credentials',
    verb: 'are on elections and credentials',
    group: {
      on: 'on elections and credentials',
    },
    note: 'Texts that elect, appoint or confirm people or members of bodies, or accept credentials.',
  },
  agendas_and_reports_noted: {
    label: 'Agendas and reports noted',
    verb: 'are on agendas and reports noted',
    group: {
      on: 'on agendas and reports noted',
    },
    note: 'Agendas, dates and arrangements for meetings, working methods, and decisions that take note of reports on any subject.',
  },
  membership_and_observers: {
    label: 'Membership and observers',
    verb: 'are on membership and observers',
    group: {
      on: 'on membership and observers',
    },
    note: 'Admission of members, observer and consultative status, and the size of bodies.',
  },
  administration_and_management: {
    label: 'Administration and management',
    verb: 'are on administration or management',
    group: {
      on: 'on administration or management',
    },
    note: 'Staff, pay, internal justice, oversight, programme planning, buildings and conference services.',
  },
  with_later_text_of_same_title: {
    label: 'With a later text of the same title',
    verb: 'have a later text of the same title',
    group: {
      title: 'with a later text of the same title',
    },
    note: 'The later text is of the same body.',
  },
  no_later_text_of_same_title: {
    label: 'No later text of the same title',
    verb: 'have no later text of the same title',
    group: {
      title: 'with no later text of the same title',
    },
    note: 'Some were renewed under another title.',
  },
  later_text_of_same_title_cited: {
    label: 'A later text is cited',
    verb: 'have a later text of the same title that is cited',
    group: {
      title: 'with a later text of the same title that is cited',
    },
    note: 'The 2027 budget documents cite a later text of the same title.',
  },
  later_texts_of_same_title_not_cited: {
    label: 'Later texts, none cited',
    verb: 'have later texts of the same title, none of them cited',
    group: {
      title: 'with later texts of the same title, none of them cited',
    },
    note: 'Later texts have the same title, and none of them is cited in the 2027 budget documents.',
  },
  not_cited_with_later_text_of_same_title: {
    label: 'Not cited, with a later text',
    verb: 'are not cited, and have a later text of the same title',
    group: {
      adj: 'uncited',
      title: 'with a later text of the same title',
    },
    note: 'The later text is of the same body.',
  },
  not_cited_no_later_text_of_same_title: {
    label: 'Not cited, no later text',
    verb: 'are not cited, and have no later text of the same title',
    group: {
      adj: 'uncited',
      title: 'with no later text of the same title',
    },
    note: 'Some were renewed under another title.',
  },
  latest_text_of_repeated_title: {
    label: 'Latest text of a repeated title',
    verb: 'are the latest text of a repeated title',
    group: {
      title: 'that are the latest of a repeated title',
    },
    note: 'The title was used in two or more years, and this text is from the last of them.',
  },
  title_used_in_one_year_only: {
    label: 'Title used in one year only',
    verb: 'have a title used in one year only',
    group: {
      title: 'with a title used in one year only',
    },
    note: 'No text of the same body and type used this title in another year.',
  },
  title_not_compared: {
    label: 'Title not compared',
    verb: 'have a title that is not compared',
    group: {
      title: 'with a title that is not compared',
    },
    note: 'Security Council statements, whose titles name a meeting, documents of other bodies, and texts recorded without a title.',
  },
  one_text_a_year_under_title: {
    label: 'One text a year',
    verb: 'have a title used by one text a year',
    group: {
      title: 'with a later text of the same title, one text a year',
    },
    note: 'The title is usually used once a year, as when a resolution is adopted again at a later session.',
  },
  several_texts_a_year_under_title: {
    label: 'Several texts a year',
    verb: 'have a title used by several texts a year',
    group: {
      title: 'with a later text of the same title, several texts a year',
    },
    note: 'The title covers several texts in the same year.',
  },
  adopted_before_2016: {
    label: 'Before 2016',
    verb: 'are from before 2016',
    group: {
      date: 'from before 2016',
    },
    note: 'Adopted from 1945 to 2015. A mandate stays valid until it is implemented, expires or is changed by Member States, whatever its age.',
  },
  adopted_2016_to_2025: {
    label: '2016 to 2025',
    verb: 'are from 2016 to 2025',
    group: {
      date: 'from 2016 to 2025',
    },
  },
  adopted_in_2026: {
    label: '2026',
    verb: 'are from 2026',
    group: {
      date: 'from 2026',
    },
    note: 'Dated 2026. Most were adopted after the 2027 budget documents were prepared.',
  },
  adopted_1945_to_1999: {
    label: '1945 to 1999',
    verb: 'are from 1945 to 1999',
    group: {
      date: 'from 1945 to 1999',
    },
  },
  adopted_2000_to_2021: {
    label: '2000 to 2021',
    verb: 'are from 2000 to 2021',
    group: {
      date: 'from 2000 to 2021',
    },
  },
  adopted_2022_to_2026: {
    label: '2022 to 2026',
    verb: 'are from 2022 to 2026',
    group: {
      date: 'from 2022 to 2026',
    },
  },
  adoption_year_not_recorded: {
    label: 'Year not recorded',
    verb: 'have no year recorded',
    group: {
      date: 'with no year recorded',
    },
    note: 'The Registry records no year for these.',
  },
  general_assembly: {
    label: 'General Assembly',
    verb: 'were adopted by the General Assembly',
    group: {
      by: 'of the General Assembly',
    },
  },
  security_council: {
    label: 'Security Council',
    verb: 'were adopted by the Security Council',
    group: {
      by: 'of the Security Council',
    },
  },
  economic_and_social_council: {
    label: 'Economic and Social Council',
    verb: 'were adopted by the Economic and Social Council',
    group: {
      by: 'of the Economic and Social Council',
    },
  },
  human_rights_council: {
    label: 'Human Rights Council',
    verb: 'were adopted by the Human Rights Council',
    group: {
      by: 'of the Human Rights Council',
    },
  },
  other_issuing_bodies: {
    label: 'Other bodies, all cited',
    verb: 'are from other bodies, all of them cited',
    group: {
      by: 'of other bodies',
    },
    note: 'Documents of regional commissions, the Environment Assembly and others. The Registry holds them only because a budget document cites them.',
  },
  resolutions: {
    label: 'Resolutions',
    verb: 'are resolutions',
    group: {
      noun: 'resolutions',
    },
    note: 'Resolutions of the General Assembly, the Security Council, the Economic and Social Council and the Human Rights Council.',
  },
  decisions: {
    label: 'Decisions',
    verb: 'are decisions',
    group: {
      noun: 'decisions',
    },
    note: 'Decisions of the General Assembly and the Economic and Social Council.',
  },
  presidential_statements: {
    label: 'Presidential statements',
    verb: 'are presidential statements',
    group: {
      noun: 'presidential statements',
    },
    note: 'Statements by the President of the Security Council or of the Human Rights Council.',
  },
  other_document_types: {
    label: 'Other documents, all cited',
    verb: 'are other documents, all of them cited',
    group: {
      noun: 'other documents',
    },
    note: 'Resolutions of other bodies, reports, letters and treaties. The Registry holds them only because a budget document cites them.',
  },
  running_the_organization_except_budget: {
    label: 'Running the Organization, except budget',
    verb: 'are on running the Organization, except budget',
    group: {
      on: 'on running the Organization, except budget',
    },
    note: 'Administration, elections, agendas and reports noted, and membership.',
  },
  subjects_of_un_work: {
    label: 'Subjects of UN work',
    verb: 'are on subjects of UN work',
    group: {
      on: 'on subjects of UN work',
    },
    note: 'Peace and security, human rights, development and the other fields in which the Organization works.',
  },
  no_subject_assigned: {
    label: 'No subject assigned',
    verb: 'have no subject assigned',
    group: {
      on: 'with no subject assigned',
    },
    note: 'The recorded title, agenda item and subjects do not say enough to tell what these are about.',
  },
  peace_and_disarmament: {
    label: 'Peace and disarmament',
    verb: 'are on peace or disarmament',
    group: {
      on: 'on peace or disarmament',
    },
    note: 'Peace and security, including the question of Palestine and Security Council texts, and disarmament.',
  },
  human_rights_and_humanitarian_aid: {
    label: 'Human rights and humanitarian aid',
    verb: 'are on human rights or humanitarian aid',
    group: {
      on: 'on human rights or humanitarian aid',
    },
    note: 'Human rights, and humanitarian aid, refugees and disasters.',
  },
  development_social_issues_and_environment: {
    label: 'Development, social issues and environment',
    verb: 'are on development, social issues or the environment',
    group: {
      on: 'on development, social issues or the environment',
    },
    note: 'Economic and sustainable development, social questions, health and culture, and the environment.',
  },
  law_crime_decolonization_and_cooperation: {
    label: 'Law, crime, decolonization, cooperation',
    verb: 'are on law, crime, decolonization or cooperation',
    group: {
      on: 'on law, crime, decolonization or cooperation',
    },
    note: 'International law, oceans and outer space; crime, drugs and terrorism; decolonization and apartheid; and cooperation and public information.',
  },
  peace_and_security: {
    label: 'Peace and security',
    verb: 'are on peace and security',
    group: {
      on: 'on peace and security',
    },
    note: 'Conflicts, country and regional situations, peace operations, sanctions, and the question of Palestine. Includes every Security Council text not placed in a kind above.',
  },
  disarmament: {
    label: 'Disarmament',
    verb: 'are on disarmament',
    group: {
      on: 'on disarmament',
    },
    note: 'Nuclear, chemical, biological and conventional arms, and arms control bodies and treaties.',
  },
  decolonization_and_apartheid: {
    label: 'Decolonization and apartheid',
    verb: 'are on decolonization and apartheid',
    group: {
      on: 'on decolonization and apartheid',
    },
    note: 'Trust and Non-Self-Governing Territories, self-determination, Namibia, and apartheid in South Africa.',
  },
  human_rights: {
    label: 'Human rights',
    verb: 'are on human rights',
    group: {
      on: 'on human rights',
    },
    note: 'Human rights standards, treaties, themes and country situations. Includes every Human Rights Council text not placed in a kind above.',
  },
  social_issues_health_and_culture: {
    label: 'Social issues, health and culture',
    verb: 'are on social issues, health and culture',
    group: {
      on: 'on social issues, health and culture',
    },
    note: 'Women, children, youth, ageing, disability, population, health, education, culture and sport.',
  },
  humanitarian_aid_and_refugees: {
    label: 'Humanitarian aid and refugees',
    verb: 'are on humanitarian aid and refugees',
    group: {
      on: 'on humanitarian aid and refugees',
    },
    note: 'Emergency relief, refugees and displaced people, disaster response, and special assistance to named countries.',
  },
  economic_and_sustainable_development: {
    label: 'Economic and sustainable development',
    verb: 'are on economic and sustainable development',
    group: {
      on: 'on economic and sustainable development',
    },
    note: 'Development, trade, finance, technology, statistics, operational activities, groups of countries in special situations, and regional economic cooperation.',
  },
  environment_energy_and_resources: {
    label: 'Environment, energy and resources',
    verb: 'are on environment, energy and resources',
    group: {
      on: 'on environment, energy and resources',
    },
    note: 'Climate, biodiversity, water, energy, minerals, pollution and environmental bodies.',
  },
  law_oceans_and_outer_space: {
    label: 'Law, oceans and outer space',
    verb: 'are on law, oceans and outer space',
    group: {
      on: 'on law, oceans and outer space',
    },
    note: 'Courts, treaties, codification, the law of the sea, outer space, Antarctica and founding texts.',
  },
  crime_drugs_and_terrorism: {
    label: 'Crime, drugs and terrorism',
    verb: 'are on crime, drugs and terrorism',
    group: {
      on: 'on crime, drugs and terrorism',
    },
    note: 'Crime prevention, corruption, trafficking, drug control and counter-terrorism outside the Security Council.',
  },
  cooperation_coordination_and_public_information: {
    label: 'Cooperation, coordination and public information',
    verb: 'are on cooperation, coordination and public information',
    group: {
      on: 'on cooperation, coordination and public information',
    },
    note: 'Cooperation with other organizations, coordination and reform of the system, public information, and commemorations of the United Nations.',
  },
}

export const boxWordsInPlace: Record<string, BoxWords> = {
  'by_citation/all_documents/cited_in_budget_documents': {
    label: 'Cited in 2027 budget documents',
    narrowLabel: 'Cited',
    verb: 'are cited in 2027 budget documents',
    group: {
      adj: 'cited',
    },
    note: 'Named as a basis for work in the proposed programme budget for 2027, the plan outline or a peacekeeping budget.',
  },
  'step_by_step/all_documents/cited_in_budget_documents': {
    label: 'Cited in 2027 budget documents',
    narrowLabel: 'Cited',
    verb: 'are cited in 2027 budget documents',
    group: {
      adj: 'cited',
    },
    note: 'Named as a basis for work in the proposed programme budget for 2027, the plan outline or a peacekeeping budget.',
  },
  'by_citation/all_documents/not_cited_in_budget_documents': {
    label: 'Not cited in 2027 budget documents',
    verb: 'are not cited in 2027 budget documents',
    group: {
      adj: 'uncited',
    },
    note: 'Work may still take place under these texts.',
  },
  'step_by_step/all_documents/not_cited_in_budget_documents': {
    label: 'Not cited in 2027 budget documents',
    verb: 'are not cited in 2027 budget documents',
    group: {
      adj: 'uncited',
    },
    note: 'Work may still take place under these texts.',
  },
  'step_by_step/not_cited_in_budget_documents/budget_and_procedural_texts': {
    label: 'Budget and procedural texts',
    verb: 'are budget or procedural texts',
    group: {
      noun: 'budget and procedural texts',
    },
    note: 'Budgets and financing, elections and credentials, agendas and reports noted, and membership. Most concern one year, one meeting or one appointment.',
  },
  'by_subject/running_the_organization_except_budget/agendas_and_reports_noted':
    {
      label: 'Agendas and reports noted',
      verb: 'are on agendas and reports noted',
      group: {
        on: 'on agendas and reports noted',
      },
      note: "Texts that organize an organ's own work: agendas, dates, participation, working methods, and decisions that take note of reports or documents.",
    },
  'by_subject/running_the_organization_except_budget/membership_and_observers':
    {
      label: 'Membership and observers',
      verb: 'are on membership and observers',
      group: {
        on: 'on membership and observers',
      },
      note: 'Texts that admit members, grant observer or consultative status, or settle representation and the size of a body.',
    },
  'by_subject/running_the_organization_except_budget/administration_and_management':
    {
      label: 'Administration and management',
      verb: 'are on administration and management',
      group: {
        on: 'on administration and management',
      },
      note: 'Texts on how the Secretariat is run: staff, pay and pensions, internal justice, oversight, programme planning, buildings and conference services. Many carry requests.',
    },
  'step_by_step/policy_texts/with_later_text_of_same_title': {
    label: 'With a later text of the same title',
    verb: 'have a later text of the same title',
    group: {
      title: 'with a later text of the same title',
    },
    note: 'Recent texts with a later text of the same title are counted here, and not under the years.',
  },
  'by_citation/not_cited_in_budget_documents/no_later_text_of_same_title': {
    label: 'No later text',
    verb: 'have no later text of the same title',
    group: {
      title: 'with no later text of the same title',
    },
    note: 'Some were renewed under another title.',
  },
  'step_by_step/no_later_text_of_same_title/adopted_2016_to_2025': {
    label: '2016 to 2025',
    verb: 'are from 2016 to 2025',
    group: {
      date: 'from 2016 to 2025',
    },
    note: 'Recent texts that do have a later text of the same title are in the box of that name, not here.',
  },
  'step_by_step/no_later_text_of_same_title/adopted_in_2026': {
    label: '2026',
    verb: 'are from 2026',
    group: {
      date: 'from 2026',
    },
    note: 'Most were adopted after the 2027 budget documents were prepared.',
  },
  'by_issuing_body/all_documents/general_assembly': {
    label: 'General Assembly',
    verb: 'are from the General Assembly',
    group: {
      by: 'of the General Assembly',
    },
    note: 'Resolutions and decisions of the General Assembly, and a few other Assembly documents that are cited.',
  },
  'by_issuing_body/all_documents/security_council': {
    label: 'Security Council',
    verb: 'are from the Security Council',
    group: {
      by: 'of the Security Council',
    },
    note: 'Resolutions, presidential statements and letters of the Security Council.',
  },
  'by_issuing_body/all_documents/economic_and_social_council': {
    label: 'Economic and Social Council',
    verb: 'are from the Economic and Social Council',
    group: {
      by: 'of the Economic and Social Council',
    },
    note: 'Resolutions and decisions of the Economic and Social Council, and a few of its other documents that are cited.',
  },
  'by_issuing_body/all_documents/human_rights_council': {
    label: 'Human Rights Council',
    verb: 'are from the Human Rights Council',
    group: {
      by: 'of the Human Rights Council',
    },
    note: 'Resolutions, decisions and statements of the Human Rights Council.',
  },
}
