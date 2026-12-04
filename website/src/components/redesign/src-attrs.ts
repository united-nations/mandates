import type { SrcKind } from '@/components/look/SourceOverlay'

/** The data-src-* attributes of the Sources overlay, for Server Components
 * (srcAttrs in look/SourceOverlay.tsx is in a client module). Kinds:
 * quote (literal text of a document), data (a field or number from a
 * dataset), ai, repo (text already in the repository), agent (draft copy
 * written for these prototypes). */
export function src(kind: SrcKind, from: string, note?: string) {
  return {
    'data-src-kind': kind,
    'data-src-from': from,
    ...(note ? { 'data-src-note': note } : {}),
  } as Record<string, string>
}
