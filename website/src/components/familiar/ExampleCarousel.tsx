'use client'

import { ChevronLeft, ChevronRight, PanelRightOpen } from 'lucide-react'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'

type Slide = { symbol: string; title: string; href: string; body: ReactNode }

/**
 * One example sidebar at a time, with arrows to the others. The panel is
 * one link that opens the document in the real sidebar.
 */
export function ExampleCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0)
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
      {/* The panel looks like the sidebar (white, a shadow on its left)
          and is one link: it opens the document in the real sidebar. */}
      <Link
        href={slide.href}
        scroll={false}
        aria-label={`See all of it: open ${slide.symbol} in the sidebar`}
        className="group relative mt-3 block rounded-lg border bg-white shadow-[-8px_0_24px_-12px_rgb(0_0_0/0.25)] transition-shadow hover:shadow-[-8px_0_28px_-10px_rgb(0_0_0/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-un-blue"
      >
        {/* A preview: the label names the link, the real sidebar has the
            content. */}
        <div aria-hidden>{slide.body}</div>
        <span className="flex items-center gap-1.5 border-t px-5 py-3 text-sm font-medium text-un-blue-text group-hover:underline">
          <PanelRightOpen aria-hidden className="size-4" />
          See all of it: open {slide.symbol} in the sidebar
        </span>
      </Link>
    </div>
  )
}
