import type { Tree } from '#lib/document-breakdown/breakdown'
import {
  canExclude,
  countShown,
  exclude,
  openingState,
  viewOf,
  type ViewState,
} from '#lib/document-breakdown/view-state'
import {
  BREAKDOWN_KEYS,
  isBreakdownKey,
  type BreakdownKey,
} from '#lib/document-breakdown/views'
import type { ChartForm } from '#lib/document-breakdown/sentences'
import { normalizePagination } from '#lib/pagination'

export const MAX_SEARCH_LENGTH = 200

export interface PageState {
  breakdown: BreakdownKey
  form: ChartForm
  limit: number
  views: Record<BreakdownKey, ViewState>
}

export type Trees = Record<BreakdownKey, Tree>

const DEFAULT_LIMIT = normalizePagination().limit

const openingViews = (trees: Trees) =>
  Object.fromEntries(
    BREAKDOWN_KEYS.map((key) => [key, openingState(trees[key])])
  ) as PageState['views']

export function readAddress(
  params: URLSearchParams,
  trees: Trees,
  otherViews = openingViews(trees)
): PageState {
  const key = params.get('view')
  const breakdown = isBreakdownKey(key) ? key : BREAKDOWN_KEYS[0]
  const tree = trees[breakdown]
  const boxes = (name: string) =>
    params
      .getAll(name)
      .map((path) => tree.paths.indexOf(path))
      .filter((box) => box >= 0)

  let state = openingState(tree)
  for (const box of boxes('exclude'))
    if (canExclude(viewOf(tree, state), box))
      state = exclude(viewOf(tree, state), box)
  const shown = countShown(tree, state.excluded)
  const box = (name: string) =>
    boxes(name).find((n) => shown[n].documents > 0) ?? null
  const selected = box('box')
  const { page, limit } = normalizePagination(
    params.get('page'),
    params.get('limit')
  )
  return {
    breakdown,
    form: params.get('form') === 'tree-map' ? 'treeMap' : 'flow',
    limit,
    views: {
      ...otherViews,
      [breakdown]: {
        ...state,
        open: params.has('open') ? new Set([0, ...boxes('open')]) : state.open,
        selected,
        mapRoot: box('inside') ?? 0,
        search:
          selected === null
            ? ''
            : (params.get('search') ?? '').slice(0, MAX_SEARCH_LENGTH),
        page: selected === null ? 1 : page,
      },
    },
  }
}

export function writeAddress(
  { breakdown, form, limit, views }: PageState,
  trees: Trees
): string {
  const tree = trees[breakdown]
  const opening = openingState(tree)
  const state = views[breakdown]
  const params = new URLSearchParams()
  if (breakdown !== BREAKDOWN_KEYS[0]) params.set('view', breakdown)
  if (form === 'treeMap') params.set('form', 'tree-map')
  if (state.selected !== null) params.set('box', tree.paths[state.selected])
  if (form === 'treeMap' && state.mapRoot > 0)
    params.set('inside', tree.paths[state.mapRoot])
  const { open } = state
  if ([...open].sort().join() !== [...opening.open].sort().join()) {
    const boxes = [...open].filter((box) => box > 0).sort((a, b) => a - b)
    if (boxes.length === 0) params.set('open', '')
    for (const box of boxes) params.append('open', tree.paths[box])
  }
  for (const box of state.excluded) params.append('exclude', tree.paths[box])
  if (state.search) params.set('search', state.search)
  if (state.page > 1) params.set('page', String(state.page))
  if (limit !== DEFAULT_LIMIT) params.set('limit', String(limit))
  const query = params.toString().replaceAll('%2F', '/')
  return query && `?${query}`
}
