import {
  growTree,
  readBreakdowns,
  type BoxRow,
  type Tree,
} from '#lib/document-breakdown/breakdown'
import type { Trees } from '#lib/document-breakdown/address'
import { LABEL_SIZE, type Measure } from '#lib/document-breakdown/text-measure'
import { BREAKDOWN_KEYS } from '#lib/document-breakdown/views'
import snapshot from './data/snapshot-boxes.json' with { type: 'json' }

export const testSnapshotId = snapshot.snapshotId

export const testRows: BoxRow[] = Object.entries(snapshot.boxes).flatMap(
  ([breakdown_key, boxes]) => {
    const paths = boxes.map(([path]) => path as string)
    return paths.map((path, n) => {
      const [, dividedBy, documents, cited, later, neither, examples] = boxes[n]
      const cut = path.lastIndexOf('/')
      return {
        breakdown_key,
        box_path: path,
        parent_box_path: cut < 0 ? null : path.slice(0, cut),
        box_meaning_key: path.slice(cut + 1),
        box_divided_by_key: dividedBy as string | null,
        document_count: documents as number,
        cited_document_count: cited as number,
        documents_with_later_text_of_same_title_count: later as number,
        documents_neither_cited_nor_later_text_cited_count: neither as number,
        examples_of_contents: examples as string | null,
        box_position: n,
        last_position_inside_box:
          n + paths.filter((inside) => inside.startsWith(`${path}/`)).length,
      }
    })
  }
)

const breakdowns = readBreakdowns(testRows)

export const testTrees = Object.fromEntries(
  BREAKDOWN_KEYS.map((key) => [key, growTree(key, breakdowns[key])])
) as Trees

export const boxNamed = (tree: Tree, ending: string) => {
  const found = tree.paths.filter((path) => path.endsWith(ending))
  if (found.length !== 1) throw new Error(`${found.length} boxes ${ending}`)
  return tree.paths.indexOf(found[0])
}

export const testMeasure: Measure = (text, size = LABEL_SIZE) =>
  text.length * size * 0.5
