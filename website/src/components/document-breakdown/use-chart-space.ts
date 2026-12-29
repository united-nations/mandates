'use client'

import { useEffect, useState, type RefObject } from 'react'
import { LABEL_SIZE, type Measure } from '@/lib/document-breakdown/text-measure'

export interface ChartSpace {
  width: number
  measure: Measure
}

function measureWith(family: string): Measure {
  const pen = document.createElement('canvas').getContext('2d')!
  const known = new Map<string, number>()
  return (text, size = LABEL_SIZE, weight = 500) => {
    const font = `${weight} ${size}px ${family}`
    const key = `${font} ${text}`
    let width = known.get(key)
    if (width === undefined) {
      pen.font = font
      width = pen.measureText(text).width
      known.set(key, width)
    }
    return width
  }
}

export function useChartSpace(
  ref: RefObject<HTMLElement | null>
): ChartSpace | null {
  const [space, setSpace] = useState<ChartSpace | null>(null)

  useEffect(() => {
    const area = ref.current
    if (!area) return
    const family = getComputedStyle(area).fontFamily
    let measure = measureWith(family)
    const update = () => {
      const width = area.clientWidth
      setSpace(width > 0 ? { width, measure } : null)
    }
    const observer = new ResizeObserver(update)
    observer.observe(area)
    let current = true
    document.fonts.ready.then(() => {
      if (!current) return
      measure = measureWith(family)
      update()
    })
    return () => {
      current = false
      observer.disconnect()
    }
  }, [ref])

  return space
}
