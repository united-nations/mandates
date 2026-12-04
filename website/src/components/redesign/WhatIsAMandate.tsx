import Link from 'next/link'
import { getMandateBySymbol } from '@/lib/data/mandates'
import { readableTitle } from '@/lib/readable-title'
import { mandatePath } from '@/lib/seo'
import { SectionTitle } from '@/components/look'
import { bodyName, type BodyNames } from './bodies'
import styles from './redesign.module.css'

/** The one real example of the intro. A General Assembly resolution that
 * many offices cite, so the idea of "cited in the budget" is visible. */
export const EXAMPLE_SYMBOL = 'A/RES/70/1'

/** Plain-language explanation of a mandate with one real example. */
export async function WhatIsAMandate({
  names,
  budgetYear,
}: {
  names: BodyNames
  budgetYear: number
}) {
  const example = await getMandateBySymbol(EXAMPLE_SYMBOL)
  return (
    <section
      aria-labelledby="what-is-a-mandate"
      className="grid gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <div className="lg:col-span-5">
        <SectionTitle id="what-is-a-mandate" light=" in plain words">
          What is a mandate,
        </SectionTitle>
        <div className={`${styles.prose} mt-5 grid gap-4`}>
          <p>
            A <strong>mandate</strong> is a decision of a UN body, such as the
            General Assembly or the Security Council, that asks the UN
            Secretariat to do something: hold a meeting, write a report, run a
            mission, help countries.
          </p>
          <p>
            Each year, every office of the Secretariat lists the mandates behind
            its work in the proposed programme budget. A mandate in that list is{' '}
            <strong>cited in the budget</strong>. This site collects those
            citations, so you can see who asks for what.
          </p>
        </div>
      </div>
      {example && (
        <figure className={`${styles.example} self-start lg:col-span-7`}>
          <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            One example
          </p>
          <blockquote className="mt-3 text-xl leading-snug font-light text-pretty sm:text-2xl">
            <Link
              href={mandatePath(example.full_document_symbol)}
              className="hover:underline"
            >
              {readableTitle(example)}
            </Link>
          </blockquote>
          <figcaption className={`${styles.prose} mt-4`}>
            Resolution {example.full_document_symbol}, adopted by the{' '}
            {bodyName(example.body, names)} in {example.year}.{' '}
            {example.num_entities > 0 ? (
              <>
                In the budget documents for {budgetYear},{' '}
                <strong>{example.num_entities} offices</strong> cite it, among
                them {example.entities.slice(0, 4).join(', ')}.
              </>
            ) : (
              <>No office cites it in the budget documents for {budgetYear}.</>
            )}
          </figcaption>
        </figure>
      )}
    </section>
  )
}
