'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from 'react'
import type { Edges } from '@/lib/document-breakdown/card-place'

const FIRST_WAIT_MS = 350
const NEXT_WAIT_MS = 90

export interface CardTarget {
  box: number
  around: Edges
  pointer: { x: number; y: number }
}

function edgesOf(elements: Element[]): Edges {
  const all = elements.map((element) => element.getBoundingClientRect())
  return {
    left: Math.min(...all.map(({ left }) => left)),
    top: Math.min(...all.map(({ top }) => top)),
    right: Math.max(...all.map(({ right }) => right)),
    bottom: Math.max(...all.map(({ bottom }) => bottom)),
  }
}

export function useHoverCard(selected: number | null) {
  const [card, setCard] = useState<CardTarget | null>(null)
  const timer = useRef<number>(undefined)
  const waitingFor = useRef<Element>(undefined)
  const pointer = useRef({ x: 0, y: 0 })
  const quietAt = useRef<{ x: number; y: number }>(undefined)

  const hide = useCallback(() => {
    window.clearTimeout(timer.current)
    waitingFor.current = undefined
    setCard(null)
  }, [])

  const quiet = useCallback(() => {
    quietAt.current = pointer.current
    hide()
  }, [hide])

  useEffect(() => {
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      window.removeEventListener('scroll', hide)
      window.clearTimeout(timer.current)
    }
  }, [hide])

  const showSoon = (target: EventTarget, at?: { x: number; y: number }) => {
    const source =
      target instanceof Element ? target.closest('[data-box]') : null
    if (!source) return hide()
    const box = Number(source.getAttribute('data-box'))
    if (box === selected) return hide()
    if (waitingFor.current === source) return
    window.clearTimeout(timer.current)
    waitingFor.current = source
    const area = source.getAttribute('data-card-area') ?? String(box)
    const chart = source.closest('[data-chart]')
    timer.current = window.setTimeout(
      () => {
        const parts = [
          ...(chart?.querySelectorAll(`[data-card-area="${area}"]`) ?? []),
        ]
        if (!source.isConnected || parts.length === 0) return hide()
        const around = edgesOf(parts)
        setCard({
          box,
          around,
          pointer: at ?? { x: around.left + 40, y: around.top + 24 },
        })
      },
      card ? NEXT_WAIT_MS : FIRST_WAIT_MS
    )
  }

  const handlers = {
    onPointerMove: ({ clientX: x, clientY: y }: PointerEvent) => {
      pointer.current = { x, y }
    },
    onPointerOver: ({
      pointerType,
      target,
      clientX: x,
      clientY: y,
    }: PointerEvent) => {
      if (pointerType === 'touch') return
      const still = quietAt.current
      if (still && still.x === x && still.y === y) return
      quietAt.current = undefined
      showSoon(target, { x, y })
    },
    onPointerLeave: hide,
    onFocus: ({ target }: FocusEvent) => {
      if (target.matches(':focus-visible')) showSoon(target)
    },
    onBlur: hide,
  }

  return { card, hide, quiet, handlers }
}
