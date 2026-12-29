import {
  BREAKDOWN_KEYS,
  isBreakdownKey,
  type BreakdownKey,
} from '#lib/document-breakdown/views'

export interface BoxRow {
  breakdown_key: string
  box_path: string
  parent_box_path: string | null
  box_meaning_key: string
  box_divided_by_key: string | null
  document_count: number
  cited_document_count: number
  documents_with_later_text_of_same_title_count: number
  documents_neither_cited_nor_later_text_cited_count: number
  examples_of_contents: string | null
  box_position: number
  last_position_inside_box: number
}

export const COUNTED = [
  'documents',
  'cited',
  'withLaterText',
  'neitherCited',
] as const

export type Counts = Record<(typeof COUNTED)[number], number>

export interface Box {
  meaning: string
  parent: number | null
  dividedBy: string | null
  counts: Counts
  examples: string | null
}

export type Breakdowns = Record<BreakdownKey, Box[]>

export interface Tree {
  key: BreakdownKey
  boxes: Box[]
  paths: string[]
  parts: number[][]
  depths: number[]
}

export function readBreakdowns(rows: readonly BoxRow[]): Breakdowns {
  const breakdowns = Object.fromEntries(
    BREAKDOWN_KEYS.map((key) => [key, [] as Box[]])
  ) as Breakdowns
  const places = new Map<string, number>()
  for (const row of rows) {
    const { breakdown_key: key, box_path: path, parent_box_path } = row
    if (!isBreakdownKey(key))
      throw new Error(`Document breakdown: unknown breakdown ${key}`)
    const boxes = breakdowns[key]
    if (row.box_position !== boxes.length)
      throw new Error(`Document breakdown: ${key} ${path} is out of order`)
    const parent =
      parent_box_path === null ? null : places.get(`${key} ${parent_box_path}`)
    if (parent === undefined || (parent === null) !== (boxes.length === 0))
      throw new Error(`Document breakdown: ${key} ${path} has no parent`)
    places.set(`${key} ${path}`, boxes.length)
    boxes.push({
      meaning: row.box_meaning_key,
      parent,
      dividedBy: row.box_divided_by_key,
      counts: {
        documents: row.document_count,
        cited: row.cited_document_count,
        withLaterText: row.documents_with_later_text_of_same_title_count,
        neitherCited: row.documents_neither_cited_nor_later_text_cited_count,
      },
      examples: row.examples_of_contents,
    })
  }
  for (const key of BREAKDOWN_KEYS) checkSums(growTree(key, breakdowns[key]))
  return breakdowns
}

function checkSums({ key, boxes, parts, paths }: Tree) {
  if (boxes.length === 0) throw new Error(`Document breakdown: no ${key}`)
  parts.forEach((inside, n) => {
    if (inside.length > 0 !== (boxes[n].dividedBy !== null))
      throw new Error(`Document breakdown: ${key} ${paths[n]} is half divided`)
    if (inside.length === 0) return
    for (const counted of COUNTED) {
      const sum = inside.reduce((t, m) => t + boxes[m].counts[counted], 0)
      if (sum !== boxes[n].counts[counted])
        throw new Error(
          `Document breakdown: the parts of ${key} ${paths[n]} hold ${sum} ${counted}, not ${boxes[n].counts[counted]}`
        )
    }
  })
}

export function growTree(key: BreakdownKey, boxes: Box[]): Tree {
  const paths: string[] = []
  const depths: number[] = []
  const parts: number[][] = boxes.map(() => [])
  boxes.forEach(({ parent, meaning }, n) => {
    paths.push(parent === null ? meaning : `${paths[parent]}/${meaning}`)
    depths.push(parent === null ? 0 : depths[parent] + 1)
    if (parent !== null) parts[parent].push(n)
  })
  return { key, boxes, paths, parts, depths }
}

export function lineage(tree: Tree, box: number): number[] {
  const { parent } = tree.boxes[box]
  return parent === null ? [box] : [...lineage(tree, parent), box]
}

export const isWithin = (tree: Tree, box: number, outer: number): boolean => {
  if (box === outer) return true
  const { parent } = tree.boxes[box]
  return parent !== null && isWithin(tree, parent, outer)
}
