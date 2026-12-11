/** One colour per main body, the same as the dots of the agenda page (UN
 * brand tokens); all other bodies share one grey. */
export const BODY_COLORS: Record<string, string> = {
  GA: 'var(--color-un-green)',
  SC: 'var(--color-un-orange)',
  ECOSOC: 'var(--color-un-blue)',
  HRC: 'var(--color-un-purple)',
}
export const OTHER_BODY_COLOR =
  'color-mix(in oklab, var(--muted-foreground) 45%, white)'

export const bodyColor = (code: string | null) =>
  (code && BODY_COLORS[code]) || OTHER_BODY_COLOR
