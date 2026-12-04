'use client'

import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import styles from './look.module.css'

export type PillToggleOption<T extends string> = {
  value: T
  label: ReactNode
  icon?: LucideIcon
}

/** Segmented choice between a few options: thin outline track, ink thumb
 * with white text. ARIA radiogroup with roving focus. */
export function PillToggle<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: PillToggleOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const track = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState<{ x: number; width: number }>()
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  )

  useLayoutEffect(() => {
    const measure = () => {
      const button = refs.current[index]
      if (button) setThumb({ x: button.offsetLeft, width: button.offsetWidth })
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (track.current) observer.observe(track.current)
    return () => observer.disconnect()
  }, [index, options.length])

  const move = (event: KeyboardEvent, current: number) => {
    const last = options.length - 1
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? current === last
          ? 0
          : current + 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? current === 0
            ? last
            : current - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      ref={track}
      role="radiogroup"
      aria-label={label}
      className={cn(styles.toggle, className)}
      data-tone="light"
    >
      {thumb && (
        <span
          aria-hidden
          className={styles.thumb}
          style={{ width: thumb.width, transform: `translateX(${thumb.x}px)` }}
        />
      )}
      {options.map((option, optionIndex) => {
        const Icon = option.icon
        const checked = optionIndex === index
        return (
          <button
            key={option.value}
            ref={(element) => {
              refs.current[optionIndex] = element
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className={styles.toggleOption}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => move(event, optionIndex)}
          >
            {Icon && <Icon aria-hidden />}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
