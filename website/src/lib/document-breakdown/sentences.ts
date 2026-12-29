import { isWithin, lineage, type Tree } from '#lib/document-breakdown/breakdown'
import { hasExclusions, type View } from '#lib/document-breakdown/view-state'
import { viewSettings } from '#lib/document-breakdown/views'
import {
  boxWords,
  boxWordsInPlace,
  divisions,
  GROUP_WORD_ORDER,
  howToRead,
  page,
  type BoxWords,
} from '#lib/document-breakdown/words'

export type ChartForm = 'flow' | 'treeMap'

export const formatCount = (count: number) => count.toLocaleString('en-GB')

export function formatShare(count: number, of: number) {
  const percent = of ? (count / of) * 100 : 0
  return count && percent < 1 ? 'under 1%' : `${Math.round(percent)}%`
}

export function wordsFor(tree: Tree, box: number): BoxWords {
  const { meaning, parent } = tree.boxes[box]
  const place =
    parent === null ? '' : `${tree.key}/${tree.boxes[parent].meaning}/`
  const words = boxWordsInPlace[place + meaning] ?? boxWords[meaning]
  if (!words)
    throw new Error(
      `Document breakdown: no words for ${tree.key} ${tree.paths[box]}`
    )
  return words
}

export function divisionOf(tree: Tree, box: number): string {
  const key = tree.boxes[box].dividedBy
  if (!key || !divisions[key])
    throw new Error(
      `Document breakdown: no words for the parts of ${tree.key} ${tree.paths[box]}`
    )
  return divisions[key]
}

export function divisionInLine(tree: Tree, box: number) {
  const words = divisionOf(tree, box)
  return words[0].toLowerCase() + words.slice(1)
}

export const groupName = (tree: Tree, box: number) => {
  const named: BoxWords['group'] = Object.assign(
    {},
    ...lineage(tree, box).map((n) => wordsFor(tree, n).group)
  )
  return GROUP_WORD_ORDER.flatMap((part) => named[part] ?? []).join(' ')
}

export const boxName = ({ tree, state }: View, box: number) =>
  box === 0 && state.excluded.length > 0
    ? page.documentsShown
    : wordsFor(tree, box).label

export function countText(view: View, box: number) {
  const count = formatCount(view.counts[box].documents)
  if (!hasExclusions(view, box)) return count
  return box === 0
    ? `${count} of ${formatCount(view.tree.boxes[0].counts.documents)}`
    : `${count} shown`
}

export function besideCount({ tree, state, counts }: View, box: number) {
  const { parent } = tree.boxes[box]
  const { documents, cited } = counts[box]
  if (viewSettings[tree.key].besideCount === 'share')
    return parent === null
      ? ''
      : formatShare(documents, counts[parent].documents)
  if (box === 0 && state.excluded.length > 0) return ''
  return cited === 0 || cited === documents
    ? ''
    : `${formatCount(cited)} ${page.citedSuffix}`
}

const SINGULAR: Record<string, string> = { are: 'is', have: 'has', were: 'was' }

function verbFor(tree: Tree, box: number, count: number) {
  const { verb } = wordsFor(tree, box)
  if (!verb)
    throw new Error(
      `Document breakdown: no verb for ${tree.key} ${tree.paths[box]}`
    )
  return count === 1
    ? verb.replace(/^(are|have|were)/, (word) => SINGULAR[word])
    : verb
}

export function describe(view: View, box: number) {
  const { tree, counts, state } = view
  const { documents, cited, withLaterText, neitherCited } = counts[box]
  const { parent } = tree.boxes[box]
  const { note = '' } = wordsFor(tree, box)
  const total = formatCount(tree.boxes[0].counts.documents)
  const count = formatCount(documents)
  if (parent === null)
    return {
      main: state.excluded.length
        ? `${count} of ${total} documents are shown`
        : `All ${total} documents`,
      more: note,
    }

  const around = counts[parent].documents
  const group = `${formatCount(around)} ${groupName(tree, parent)}${hasExclusions(view, parent) ? ' shown' : ''}`
  const verb = verbFor(tree, box, documents)
  const ofAll = `${formatShare(documents, counts[0].documents)} of ${
    state.excluded.length
      ? `the ${formatCount(counts[0].documents)} documents shown`
      : `all ${total} documents`
  }`
  const leftOut = state.excluded
    .filter((left) => isWithin(tree, left, box))
    .reduce((sum, left) => sum + tree.boxes[left].counts.documents, 0)

  return {
    main:
      documents === around
        ? `All ${group} ${verb}`
        : `Of the ${group}, ${count} ${verb}`,
    more: [
      parent !== 0 && documents < around
        ? `That is ${formatShare(documents, around)} of the ${formatCount(around)}, and ${ofAll}.`
        : `That is ${ofAll}.`,
      withLaterText === documents &&
        neitherCited > 0 &&
        neitherCited < documents &&
        `${formatCount(neitherCited)} of the ${count} ${cited ? 'are not cited and ' : ''}have no later text that is cited.`,
      cited > 0 && cited < documents && `${formatCount(cited)} are cited.`,
      leftOut > 0 && `${formatCount(leftOut)} more are excluded.`,
      note,
    ]
      .filter(Boolean)
      .join(' '),
  }
}

export interface CardWords {
  name: string
  group?: string
  figures: string
  examples?: string
}

export function cardWords(view: View, box: number): CardWords {
  const { tree, counts } = view
  const { documents, cited } = counts[box]
  const { parent, examples } = tree.boxes[box]
  const alsoCited =
    viewSettings[tree.key].besideCount === 'cited' &&
    cited > 0 &&
    cited < documents
      ? `; ${formatCount(cited)} cited`
      : ''
  const name = boxName(view, box)
  if (parent === null)
    return { name, figures: `${countText(view, box)} documents${alsoCited}` }

  const around = counts[parent].documents
  const leftOut = hasExclusions(view, box)
  const unit = `document${documents === 1 ? '' : 's'}${leftOut ? ' shown' : ''}`
  return {
    name,
    group: `Part of: ${boxName(view, parent)}, ${countText(view, parent)}`,
    figures: `${formatCount(documents)} ${unit}, ${formatShare(documents, around)} of the ${formatCount(around)}${hasExclusions(view, parent) ? ' shown' : ''}${alsoCited}`,
    examples: leftOut ? undefined : (examples ?? undefined),
  }
}

export function readingLine(view: View, form: ChartForm | 'list') {
  const { state, counts, tree } = view
  const leftOut = state.excluded.length > 0
  const inside = form === 'treeMap' && state.mapRoot > 0
  const whole = inside
    ? howToRead.treeMapInsideBox
    : howToRead[leftOut ? (`${form}WithExclusions` as const) : form]
  const count = counts[inside ? state.mapRoot : 0].documents
  return [
    whole.replace('{n}', formatCount(count)),
    viewSettings[tree.key].besideCount === 'share' &&
      (leftOut ? howToRead.sharesWithExclusions : howToRead.shares),
  ]
    .filter(Boolean)
    .join(' ')
}

export function excludedName(tree: Tree, box: number) {
  const { counts, parent } = tree.boxes[box]
  const name = `${wordsFor(tree, box).label}, ${formatCount(counts.documents)}`
  return parent ? `${name}, from “${wordsFor(tree, parent).label}”` : name
}

export const openingSentence = (total: number) =>
  page.opening.replace('{n}', formatCount(Math.round(total / 1000) * 1000))

export const preliminaryNote = (asAt: string) =>
  `Preliminary figures from the Mandate Registry, as at ${new Date(
    `${asAt}T00:00:00Z`
  ).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })}.`
