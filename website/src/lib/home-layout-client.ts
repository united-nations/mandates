'use client'

import { useSyncExternalStore } from 'react'
import {
  DEFAULT_HOME_LAYOUT,
  HOME_LAYOUT_COOKIE,
  HOME_LAYOUT_PARAM,
  parseHomeLayout,
  type HomeLayout,
} from './home-layout'

/** Fired when the layout cookie changes (LayoutBand). */
export const HOME_LAYOUT_EVENT = 'mandates-home-layout'

function read(): HomeLayout {
  const requested = parseHomeLayout(
    new URLSearchParams(window.location.search).get(HOME_LAYOUT_PARAM)
  )
  if (requested) return requested
  const stored = document.cookie
    .split('; ')
    .find((part) => part.startsWith(`${HOME_LAYOUT_COOKIE}=`))
    ?.split('=')[1]
  return parseHomeLayout(stored) ?? DEFAULT_HOME_LAYOUT
}

function subscribe(onChange: () => void) {
  window.addEventListener(HOME_LAYOUT_EVENT, onChange)
  window.addEventListener('popstate', onChange)
  return () => {
    window.removeEventListener(HOME_LAYOUT_EVENT, onChange)
    window.removeEventListener('popstate', onChange)
  }
}

/** The prototype layout in client components outside the Secretariat pages
 * (the site header). The server render uses the default; the browser
 * switches to the stored layout after hydration. */
export function useHomeLayout(): HomeLayout {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_HOME_LAYOUT)
}
