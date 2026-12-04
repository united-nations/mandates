import type { CSSProperties } from 'react'
import Image from 'next/image'
import {
  areaShortName,
  areaSlug,
  areaStyle,
  DisplayTitle,
  Eyebrow,
  priorityAreas,
  SectionTitle,
} from '@/components/look'
import home from '@/components/look/home.module.css'
import { getAllOrgans } from '@/lib/data/organs'
import { getSecretariatProgrammes } from '@/lib/data/secretariat-programmes'
import { bodyNames } from './bodies'
import { LinkCoverageNote } from './LinkCoverageNote'
import { OfficeRows } from './OfficePanel'
import { WhatIsAMandate } from './WhatIsAMandate'
import styles from './redesign.module.css'

const officeCount = (count: number) =>
  `${count} ${count === 1 ? 'office' : 'offices'}`

const container = 'mx-auto max-w-6xl px-4 sm:px-6 md:px-12 lg:px-16'

/** Version "By priority area": the nine areas as the photo mosaic of
 * Results, then per area its offices; each office opens a panel with its
 * subprogrammes, mandating bodies and the three facets. */
export async function ByAreaView() {
  const [data, organs] = await Promise.all([
    getSecretariatProgrammes(),
    getAllOrgans(),
  ])
  const names = bodyNames(organs)
  const year = data.budgetVersion.ppb_year
  const offices = new Set(
    data.areas.flatMap((area) => area.offices.map((office) => office.code))
  )
  const figures: [string, string][] = [
    [
      data.totalDocuments.toLocaleString('en'),
      `mandates cited in the proposed programme budget for ${year}`,
    ],
    [
      offices.size.toLocaleString('en'),
      'offices, departments and missions that cite them',
    ],
    [
      data.coverage.subprogrammes.total.toLocaleString('en'),
      'subprogrammes, the parts of their work plans',
    ],
  ]
  const areaCounts = new Map(
    data.areas.map((area) => [
      area.name,
      new Set(area.offices.map((office) => office.code)).size,
    ])
  )
  return (
    <div className={`${styles.page} ${container} pt-10 sm:pt-14`}>
      <section aria-labelledby="page-title">
        <Eyebrow>UN Mandate Registry · UN Secretariat</Eyebrow>
        <DisplayTitle
          as="h1"
          id="page-title"
          size="hero"
          lead="What the UN is asked to do,"
          className="mt-4 max-w-5xl"
        >
          {' '}
          and who asks
        </DisplayTitle>
        <div className="mt-6 grid gap-8 sm:gap-10 lg:mt-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-0">
          <p className={`${home.lead} max-w-xl lg:col-span-4`}>
            The decisions of UN bodies behind the work of the Secretariat, by
            priority area, office and subprogramme, with links to their
            resources and results.
          </p>
          <dl className="grid max-w-md gap-4 border-t pt-5 sm:grid-cols-3 lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:mt-6 lg:grid-cols-1 lg:content-start">
            {figures.map(([value, label]) => (
              <div key={label} className={home.figureItem}>
                <dt>{label}</dt>
                <dd className={home.figure}>{value}</dd>
              </div>
            ))}
          </dl>
          <figure className="lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1">
            <ul
              className={home.mosaic}
              aria-label="The nine priority areas of the UN Secretariat"
            >
              {priorityAreas.map((area) => (
                <li
                  key={area.name}
                  className={home.tile}
                  style={{ '--area': area.color } as CSSProperties}
                >
                  <Image
                    src={area.photo.src}
                    alt=""
                    width={area.photo.width}
                    height={area.photo.height}
                    sizes="(min-width: 1024px) 18rem, 33vw"
                    className={home.tileImage}
                  />
                  <span className={home.tileShade} aria-hidden />
                  <span className={home.tileCredit} aria-hidden>
                    {area.photo.credit}
                  </span>
                  <a
                    href={`#${areaSlug(area.name)}`}
                    className={home.tileLink}
                    aria-label={`${area.shortName}: ${officeCount(areaCounts.get(area.name) ?? 0)}. Photo: ${area.photo.caption} ${area.photo.credit}`}
                  >
                    <span className={home.tileName}>{area.shortName}</span>
                    <span className={home.tileCount}>
                      <b>{areaCounts.get(area.name) ?? 0}</b>{' '}
                      {areaCounts.get(area.name) === 1 ? 'office' : 'offices'}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">
              The nine priority areas of the Secretariat. Photos:{' '}
              <a
                href="https://www.un.org/en/annualreport"
                className="underline underline-offset-2 hover:text-foreground"
              >
                Secretary-General’s Annual Report 2026
              </a>
              .
              <details className={`${home.credits} mt-1`}>
                <summary>Photo credits</summary>
                <p className="mt-1">
                  {priorityAreas
                    .map((area) => `${area.shortName} ${area.photo.credit}`)
                    .join(' · ')}
                </p>
              </details>
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="mt-20 sm:mt-28">
        <WhatIsAMandate names={names} budgetYear={year} />
      </div>

      <div className="mt-20 grid gap-20 sm:mt-28 sm:gap-24">
        {data.areas
          .filter(
            (area) => area.offices.length + area.withoutMandates.length > 0
          )
          .map((area) => (
            <section
              key={area.name ?? 'other'}
              aria-labelledby={areaSlug(area.name)}
              style={areaStyle(area.name)}
            >
              <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
                <header className="self-start lg:sticky lg:top-6 lg:col-span-4">
                  <SectionTitle
                    id={areaSlug(area.name)}
                    className={styles.areaHeading}
                  >
                    <span className={styles.dot} aria-hidden />
                    {areaShortName(area.name)}
                  </SectionTitle>
                  <p className={`${styles.muted} mt-3 text-sm`}>
                    {area.name ??
                      'Offices without a main priority area on UN Results.'}
                  </p>
                  <p className={`${styles.muted} mt-3 text-sm`}>
                    {officeCount(areaCounts.get(area.name) ?? 0)}. Select an
                    office to see its subprogrammes, who asks, and its resources
                    and results.
                  </p>
                </header>
                <div className="lg:col-span-8">
                  <OfficeRows
                    offices={area.offices}
                    names={names}
                    budgetYear={year}
                  />
                  {area.withoutMandates.length > 0 && (
                    <p className={`${styles.muted} mt-4 text-sm`}>
                      Also in the budget, with no mandate cited:{' '}
                      {area.withoutMandates
                        .map((office) => office.name)
                        .join('; ')}
                      .
                    </p>
                  )}
                </div>
              </div>
            </section>
          ))}
      </div>

      <LinkCoverageNote coverage={data.coverage} />
    </div>
  )
}
