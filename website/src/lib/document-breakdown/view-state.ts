import {
  COUNTED,
  isWithin,
  lineage,
  type Counts,
  type Tree,
} from '#lib/document-breakdown/breakdown'
import { viewSettings } from '#lib/document-breakdown/views'

export interface ViewState {
  selected: number | null
  open: ReadonlySet<number>
  excluded: readonly number[]
  lastToggled: number | null
  mapRoot: number
  search: string
  page: number
}

export interface View {
  tree: Tree
  state: ViewState
  counts: Counts[]
}

export function openingState(tree: Tree): ViewState {
  const { openAtFirst } = viewSettings[tree.key]
  return {
    selected: null,
    open: new Set([0, ...openAtFirst.map((path) => boxAt(tree, path))]),
    excluded: [],
    lastToggled: null,
    mapRoot: 0,
    search: '',
    page: 1,
  }
}

function boxAt(tree: Tree, path: string) {
  const box = tree.paths.indexOf(path)
  if (box < 0) throw new Error(`Document breakdown: no box ${tree.key} ${path}`)
  return box
}

export const viewOf = (tree: Tree, state: ViewState): View => ({
  tree,
  state,
  counts: countShown(tree, state.excluded),
})

export function countShown(tree: Tree, excluded: readonly number[]): Counts[] {
  const shown = tree.boxes.map(({ counts }) => ({ ...counts }))
  for (const box of excluded) {
    const whole = tree.boxes[box].counts
    for (const outer of lineage(tree, box).slice(0, -1))
      for (const counted of COUNTED) shown[outer][counted] -= whole[counted]
    for (let n = box; n < shown.length && isWithin(tree, n, box); n++)
      for (const counted of COUNTED) shown[n][counted] = 0
  }
  return shown
}

export const partsShown = ({ tree, counts }: View, box: number) =>
  tree.parts[box].filter((part) => counts[part].documents > 0)

export const isOpen = (view: View, box: number) =>
  view.state.open.has(box) && partsShown(view, box).length > 0

export const hasExclusions = ({ tree, state }: View, box: number) =>
  state.excluded.some((left) => isWithin(tree, left, box))

export const canExclude = ({ counts }: View, box: number) =>
  counts[box].documents > 0 && counts[box].documents < counts[0].documents

export const select = (state: ViewState, box: number | null): ViewState => ({
  ...state,
  selected: state.selected === box ? null : box,
  search: '',
  page: 1,
})

export function setOpen(
  { tree, state }: View,
  box: number,
  open: boolean
): ViewState {
  const boxes = new Set(state.open)
  if (open) boxes.add(box)
  else boxes.delete(box)
  const { selected } = state
  const hides =
    !open &&
    selected !== null &&
    selected !== box &&
    isWithin(tree, selected, box)
  return {
    ...(hides ? select(state, box) : state),
    open: boxes,
    lastToggled: box,
  }
}

export function exclude({ tree, state }: View, box: number): ViewState {
  const excluded = [
    ...state.excluded.filter((left) => !isWithin(tree, left, box)),
    box,
  ]
  const shown = countShown(tree, excluded)
  return {
    ...select(state, null),
    selected: null,
    excluded,
    lastToggled: null,
    mapRoot: shown[state.mapRoot].documents > 0 ? state.mapRoot : 0,
  }
}

export const putBack = (state: ViewState, box: number): ViewState => ({
  ...state,
  excluded: state.excluded.filter((left) => left !== box),
  page: 1,
})

export const openTo = ({ tree, state }: View, box: number): ViewState => ({
  ...state,
  open: new Set([...state.open, ...lineage(tree, box).slice(0, -1)]),
})
