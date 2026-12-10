import { BODY_COLORS, OTHER_BODY_COLOR } from './body-colors'
import { bodyName, type BodyNames } from './bodies'

/** The key to the body colours of the bars. */
export function BodyLegend({
  names,
  className,
}: {
  names: BodyNames
  className?: string
}) {
  const entries = [
    ...Object.entries(BODY_COLORS).map(([code, color]) => ({
      label: bodyName(code, names),
      color,
    })),
    { label: 'other bodies', color: OTHER_BODY_COLOR },
  ]
  return (
    <ul
      aria-label="Colours of the bodies that ask"
      className={`flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground ${className ?? ''}`}
    >
      {entries.map((entry) => (
        <li key={entry.label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="size-2.5 rounded-full"
            style={{ background: entry.color }}
          />
          {entry.label}
        </li>
      ))}
    </ul>
  )
}
