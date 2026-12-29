'use client'

import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { CardTarget } from '@/components/document-breakdown/use-hover-card'
import { placeCard } from '@/lib/document-breakdown/card-place'
import { cardWords } from '@/lib/document-breakdown/sentences'
import type { View } from '@/lib/document-breakdown/view-state'

const EDGE = 8

export function BoxCard({
  view,
  target,
  headerHeight,
  detailsTop,
}: {
  view: View
  target: CardTarget
  headerHeight: () => number
  detailsTop: () => number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { name, group, figures, examples } = cardWords(view, target.box)

  useLayoutEffect(() => {
    const card = ref.current
    if (!card) return
    card.style.left = card.style.top = '0'
    const place = placeCard(
      target.around,
      { width: card.offsetWidth, height: card.offsetHeight },
      target.pointer,
      {
        left: EDGE,
        top: headerHeight() + EDGE,
        right: document.documentElement.clientWidth - EDGE,
        bottom: Math.min(window.innerHeight, detailsTop()) - EDGE,
      }
    )
    card.style.visibility = place ? 'visible' : 'hidden'
    if (!place) return
    card.style.left = `${place.x}px`
    card.style.top = `${place.y}px`
  }, [target, headerHeight, detailsTop])

  return createPortal(
    <div
      ref={ref}
      aria-hidden
      data-card
      className="pointer-events-none invisible fixed z-40 w-max max-w-112 rounded-md border border-border bg-popover p-3 text-sm text-popover-foreground shadow-md"
    >
      <p className="font-medium">{name}</p>
      {group && <p className="text-muted-foreground">{group}</p>}
      <p>{figures}</p>
      {examples && <p className="text-muted-foreground">{examples}</p>}
    </div>,
    document.body
  )
}
