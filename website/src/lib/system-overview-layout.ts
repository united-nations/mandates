'use client'

import { createContext, useSyncExternalStore } from 'react'

export const SystemOverviewCompactContext = createContext(false)
const compactQuery = '(max-width: 1023px)'
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(compactQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const getSnapshot = () => window.matchMedia(compactQuery).matches
const getServerSnapshot = () => false

/** One breakpoint controls real columns and spanning cells, without duplicate rows. */
export function useCompactSystemOverview() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
