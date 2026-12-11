import { LookScope } from '@/components/look'
import { HomeSearchField } from '@/components/search/HomeSearchField'
import { explainerTexts } from '@/lib/en_text_contents'
import {
  HOME_LAYOUT_PARAM,
  isLanding,
  parseHomeLayout,
  type HomeLayout,
} from '@/lib/home-layout'
import styles from './familiar.module.css'
import { HomeTabs } from './HomeTabs'
import { LandingSectionNav } from './LandingSectionNav'
import { LayoutBand } from './LayoutBand'
import { SubpageHeader } from './SubpageHeader'

type Params = Record<string, string | string[] | undefined>

/**
 * The top of every Secretariat page, rendered by the page itself with the
 * layout the page was rendered in, so the header and the page always agree
 * (also after Back, and under a mandate opened over the page): the
 * prototype band, then in the tabs layout the title, intro, search and
 * tabs; in the scrolling layout the subpage header (the home has its own).
 */
export function SecretariatHeader({
  layout,
  pathname,
  params,
}: {
  layout: HomeLayout
  pathname: string
  params: Params
}) {
  const flat = Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ])
  )
  return (
    <>
      <LayoutBand
        layout={layout}
        pathname={pathname}
        params={flat}
        remember={parseHomeLayout(flat[HOME_LAYOUT_PARAM]) ?? undefined}
      />
      {isLanding(layout) ? (
        <LandingSectionNav
          layout={layout}
          pathname={pathname}
          ppbVersion={flat.ppb_version}
        />
      ) : layout === 'tabs' ? (
        <LookScope className="mx-auto max-w-6xl px-6 pt-8 pb-10 md:px-12 lg:px-16">
          <h1 className={styles.h1}>{explainerTexts.mainHeader.headline}</h1>
          <p className={styles.intro}>
            {explainerTexts.mainHeader.introLines.map((line, i) => (
              <span key={i} className="sm:block">
                {line}{' '}
              </span>
            ))}
          </p>
          <HomeSearchField query={flat.keyword} className="mt-6" />
          <HomeTabs pathname={pathname} params={flat} />
        </LookScope>
      ) : pathname === '/secretariat' ? null : (
        <SubpageHeader pathname={pathname} ppbVersion={flat.ppb_version} />
      )}
    </>
  )
}
