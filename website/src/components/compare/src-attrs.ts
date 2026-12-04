import type { SrcKind } from '@/components/look/SourceOverlay'

/** Server-safe copy of srcAttrs() from look/SourceOverlay (that file is a
 * client module, so Server Components cannot call its functions). Same
 * attributes; drop this when the helper moves to a shared module. */
export function srcAttrs(kind: SrcKind, from: string, note?: string) {
  return {
    'data-src-kind': kind,
    'data-src-from': from,
    ...(note ? { 'data-src-note': note } : {}),
  } as Record<string, string>
}
