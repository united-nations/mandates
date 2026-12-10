'use client'

import { ChevronLeft, ChevronRight, PanelRightOpen } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'

type Slide = { symbol: string; title: string; href: string; body: ReactNode }

/**
 * One example sidebar at a time, with arrows to the others. A click on the
 * panel (not on one of its own links) opens the document in the sidebar.
 */
export function ExampleCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0)
  const router = useRouter()
  const slide = slides[index]
  const go = (step: number) =>
    setIndex((i) => (i + step + slides.length) % slides.length)
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Example {index + 1} of {slides.length}:{' '}
          <span className="text-foreground">{slide.symbol}</span>
        </p>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous example"
            className="grid size-9 place-items-center rounded-full border hover:bg-accent focus-visible:outline-2 focus-visible:outline-un-blue"
          >
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next example"
            className="grid size-9 place-items-center rounded-full border hover:bg-accent focus-visible:outline-2 focus-visible:outline-un-blue"
          >
            <ChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      {/* The panel looks like the sidebar: white, a shadow on its left. */}
      <div
        className="relative mt-3 max-h-[34rem] cursor-pointer overflow-hidden rounded-lg border bg-white shadow-[-8px_0_24px_-12px_rgb(0_0_0/0.25)]"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a, button, summary'))
            return
          router.push(slide.href, { scroll: false })
        }}
      >
        {slide.body}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white" />
      </div>
      <Link
        href={slide.href}
        scroll={false}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-un-blue hover:underline"
      >
        <PanelRightOpen aria-hidden className="size-4" />
        Open {slide.symbol} in the sidebar
      </Link>
    </div>
  )
}
