/** The two prototype layouts of the Secretariat pages: one scrolling home
 * with an "On this page" bar, or one tab (and subtabs) per question. The
 * choice comes from `?home=` and is kept in a cookie. No imports: client
 * and server code read it. */
export type HomeLayout = 'scroll' | 'tabs'

export const HOME_LAYOUT_PARAM = 'home'
export const HOME_LAYOUT_COOKIE = 'mandates-home'
export const DEFAULT_HOME_LAYOUT: HomeLayout = 'scroll'

/** A layout from a URL or cookie value; null for no or an unknown value. */
export function parseHomeLayout(value: unknown): HomeLayout | null {
  const one = Array.isArray(value) ? value[0] : value
  return one === 'scroll' || one === 'tabs' ? one : null
}
