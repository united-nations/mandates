import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { formatValue } from './format'
import styles from './look.module.css'

/* Primitives of the Results look (results/src/components/look/primitives.tsx).
 * Keep names and behaviour in step with Results. */

/** The wrapper that turns the look on: tokens are scoped to [data-look]. */
export function LookScope({ className, ...props }: ComponentProps<'div'>) {
  return <div data-look="" className={className} {...props} />
}

/** Small uppercase label above a heading. Uses `--area-ink` when set. */
export function Eyebrow({
  className,
  as: Tag = 'p',
  ...props
}: ComponentProps<'p'> & { as?: 'p' | 'span' | 'div' }) {
  return <Tag className={cn(styles.eyebrow, className)} {...props} />
}

/** A big tabular number: light by default, bold for emphasis. */
export function BigNumber({
  value,
  scale,
  size = 'md',
  weight = 'light',
  className,
}: {
  value: number
  scale?: string
  size?: 'sm' | 'md' | 'lg'
  weight?: 'light' | 'bold'
  className?: string
}) {
  return (
    <span
      className={cn(styles.bigNumber, className)}
      data-size={size}
      data-weight={weight}
    >
      {formatValue(value)}
      {scale && <span className={styles.unit}> {scale}</span>}
    </span>
  )
}

/** The one "see more" action: `primary` is a UN-blue filled pill, `secondary`
 * an area-tint pill with area ink. A link when `href` is given. */
export function ActionPill({
  variant = 'secondary',
  className,
  children,
  ...props
}: ComponentProps<'a'> & { variant?: 'primary' | 'secondary' }) {
  return (
    <a
      {...props}
      className={cn(styles.action, className)}
      data-variant={variant}
    >
      {children}
    </a>
  )
}

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div'

/** Page hero title (one per page): 300 light; `lead` is set 700 first. */
export function DisplayTitle({
  as: Tag = 'h2',
  lead,
  size = 'default',
  className,
  children,
  ...props
}: Omit<ComponentProps<'h2'>, 'ref'> & {
  as?: HeadingTag
  lead?: ReactNode
  size?: 'default' | 'hero'
}) {
  return (
    <Tag className={cn(styles.display, className)} data-size={size} {...props}>
      {lead && <span className={styles.displayLead}>{lead}</span>}
      {children}
    </Tag>
  )
}

/** In-page section title: 700; an optional `light` tail is set 300. */
export function SectionTitle({
  as: Tag = 'h2',
  light,
  className,
  children,
  ...props
}: Omit<ComponentProps<'h2'>, 'ref'> & {
  as?: HeadingTag
  light?: ReactNode
}) {
  return (
    <Tag className={cn(styles.section, className)} {...props}>
      {children}
      {light && <span className={styles.light}>{light}</span>}
    </Tag>
  )
}

/** Card and panel title: 20px/600. */
export function SubTitle({
  as: Tag = 'h3',
  className,
  ...props
}: Omit<ComponentProps<'h3'>, 'ref'> & { as?: HeadingTag }) {
  return <Tag className={cn(styles.sub, className)} {...props} />
}

/** Class names of the type scale and the card surfaces. */
export const textStyles = {
  display: styles.display,
  section: styles.section,
  sub: styles.sub,
  figure: styles.figure,
  card: styles.card,
  warmBand: styles.warmBand,
} as const
