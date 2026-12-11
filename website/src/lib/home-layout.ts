/** The prototype layouts of the registry: one scrolling home with an "On
 * this page" bar; one tab (and subtabs) per question; or a landing page
 * with sections in tabs ("landing": plain tabs as on Open UN;
 * "landing-cards": the Secretariat subtabs as count cards, as on the dev
 * site). The choice comes from `?home=` and is kept in a cookie. No
 * imports: client and server code read it. */
export const HOME_LAYOUTS = [
  'scroll',
  'tabs',
  'landing',
  'landing-cards',
  'landing-tasks',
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
  layout === 'landing' ||
  layout === 'landing-cards' ||
  layout === 'landing-tasks'
