import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { bodyColor } from './body-colors'
import { CHAMBERS, type ChamberCode } from './chambers'
import styles from './questions.module.css'
import { src } from './src-attrs'

/** The four chambers as photo tiles (as the area tiles of UN Results): a
 * dark gradient tinted in the colour of the body under the name, and the
 * credit as small text on the photo. The credits with their links are
 * repeated under the tiles (the tile itself is one link). */
export function ChamberCards({
  codes,
  counts,
  headingLevel = 'h3',
  sizes = '(min-width: 1100px) 22rem, 50vw',
  href = (code) => `/bodies/${code}`,
}: {
  codes: ChamberCode[]
  /** Documents in the registry per body. */
  counts: Record<string, number>
  headingLevel?: 'h3' | 'h4'
  sizes?: string
  /** The page a card opens (default: the body page). */
  href?: (code: ChamberCode) => string
}) {
  const Heading = headingLevel
  return (
    <figure>
      <ul className={styles.chambers} data-count={codes.length}>
        {codes.map((code) => {
          const chamber = CHAMBERS[code]
          const count = counts[code]
          return (
            <li
              key={code}
              className={styles.chamber}
              style={{ '--body': bodyColor(code) } as CSSProperties}
            >
              <Link href={href(code)} className={styles.chamberLink}>
                <Image
                  src={chamber.photo.src}
                  alt=""
                  width={chamber.photo.width}
                  height={chamber.photo.height}
                  sizes={sizes}
                  style={{ objectPosition: chamber.photo.focus }}
                  {...src(
                    'repo',
                    `public/images/chambers (${chamber.photo.sourceUrl})`,
                    chamber.photo.caveat
                  )}
                />
                <span className={styles.chamberShade} aria-hidden />
                <span className={styles.chamberCredit} aria-hidden>
                  {chamber.photo.credit}
                </span>
                <span className={styles.chamberText}>
                  <Heading
                    className={styles.chamberName}
                    {...src('data', 'ppb2026.organs.long')}
                  >
                    {chamber.name}
                  </Heading>
                  {count !== undefined && (
                    <span
                      className={styles.chamberCount}
                      {...src(
                        'data',
                        'public.unified_documents (registry membership), count by ppb_body'
                      )}
                    >
                      {count.toLocaleString('en')} documents
                    </span>
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <figcaption className={styles.credit}>
        Photos:{' '}
        {codes.map((code, i) => (
          <span key={code}>
            {i > 0 && ' · '}
            <a href={CHAMBERS[code].photo.sourceUrl}>
              {CHAMBERS[code].name}, {CHAMBERS[code].photo.credit}
            </a>
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
