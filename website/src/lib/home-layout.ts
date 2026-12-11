/** The prototype layouts of the registry: one scrolling home with an "On
 * this page" bar; one tab (and subtabs) per question; or a landing page
 * on "/" with the sections in tabs ("landing": the first version, after
 * the UN Results home; "landing-d": the revised one). The choice comes
 * from `?home=` and is kept in a cookie. No imports: client and server
 * code read it. */
export const HOME_LAYOUTS = [
  'scroll',
  'tabs',
  'landing',
  'landing-d',
] as const
export type HomeLayout = (typeof HOME_LAYOUTS)[number]

export const HOME_LAYOUT_PARAM = 'home'
export const HOME_LAYOUT_COOKIE = 'mandates-home'
export const DEFAULT_HOME_LAYOUT: HomeLayout = 'scroll'

/** A layout from a URL or cookie value; null for no or an unknown value. */
export function parseHomeLayout(value: unknown): HomeLayout | null {
  const one = Array.isArray(value) ? value[0] : value
  return HOME_LAYOUTS.find((layout) => layout === one) ?? null
}

/** The landing layouts (a landing page and sections in tabs). */
export const isLanding = (layout: HomeLayout) =>
  layout === 'landing' || layout === 'landing-d'
