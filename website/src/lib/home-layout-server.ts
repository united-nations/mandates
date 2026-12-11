import 'server-only'
import { cookies } from 'next/headers'
import {
  DEFAULT_HOME_LAYOUT,
  HOME_LAYOUT_COOKIE,
  HOME_LAYOUT_PARAM,
  HOME_LAYOUTS,
  parseHomeLayout,
  type HomeLayout,
} from './home-layout'

/** The layout of this request: `?home=`, else the cookie, else the
 * default. An unknown `?home=` value fails loudly. */
export async function getHomeLayout(
  params: Record<string, string | string[] | undefined> = {}
): Promise<HomeLayout> {
  const requested = params[HOME_LAYOUT_PARAM]
  if (requested !== undefined) {
    const layout = parseHomeLayout(requested)
    if (!layout)
      throw new Error(
        `Unknown ?${HOME_LAYOUT_PARAM}=${String(requested)}; use ${HOME_LAYOUTS.join(', ')}`
      )
    return layout
  }
  const stored = (await cookies()).get(HOME_LAYOUT_COOKIE)?.value
  return parseHomeLayout(stored) ?? DEFAULT_HOME_LAYOUT
}
