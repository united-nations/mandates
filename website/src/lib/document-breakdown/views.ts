export const BREAKDOWN_SNAPSHOT_ID = 'registry-2026-12-28-v1'

export const BREAKDOWN_KEYS = [
  'step_by_step',
  'by_type',
  'by_citation',
  'by_subject',
  'by_shared_title',
  'by_issuing_body',
] as const

export type BreakdownKey = (typeof BREAKDOWN_KEYS)[number]

export interface ViewSettings {
  main: boolean
  besideCount: 'share' | 'cited'
  openAtFirst: string[]
  bold: string[]
  lastColumnWidths: number[]
}

export const viewSettings: Record<BreakdownKey, ViewSettings> = {
  step_by_step: {
    main: true,
    besideCount: 'share',
    openAtFirst: [
      'all_documents/not_cited_in_budget_documents',
      'all_documents/not_cited_in_budget_documents/policy_texts',
      'all_documents/not_cited_in_budget_documents/policy_texts/no_later_text_of_same_title',
    ],
    bold: ['adopted_2016_to_2025', 'adopted_in_2026'],
    lastColumnWidths: [150],
  },
  by_type: {
    main: true,
    besideCount: 'cited',
    openAtFirst: ['all_documents/resolutions'],
    bold: [],
    lastColumnWidths: [140, 140],
  },
  by_citation: {
    main: true,
    besideCount: 'share',
    openAtFirst: ['all_documents/not_cited_in_budget_documents'],
    bold: [],
    lastColumnWidths: [190, 140],
  },
  by_subject: {
    main: false,
    besideCount: 'cited',
    openAtFirst: ['all_documents/subjects_of_un_work'],
    bold: [],
    lastColumnWidths: [],
  },
  by_shared_title: {
    main: false,
    besideCount: 'cited',
    openAtFirst: ['all_documents/with_later_text_of_same_title'],
    bold: [],
    lastColumnWidths: [150],
  },
  by_issuing_body: {
    main: false,
    besideCount: 'cited',
    openAtFirst: ['all_documents/general_assembly'],
    bold: [],
    lastColumnWidths: [140, 140],
  },
}

export const isBreakdownKey = (value: unknown): value is BreakdownKey =>
  BREAKDOWN_KEYS.some((key) => key === value)
