import { BarChart } from '@/components/citation-review/BarChart'
import { Card } from '@/components/citation-review/Card'
import { FiguresTable } from '@/components/citation-review/FiguresTable'
import { Fold } from '@/components/citation-review/Fold'
import type { ReviewChart } from '@/lib/citation-review/chart'
import { labels } from '@/lib/citation-review/content'
import { typography } from '@/lib/typography'

/** A chart with its figures, and a second chart that extends it, folded beneath. */
export function ChartCard({
  chart,
  secondary,
}: {
  chart: ReviewChart
  secondary?: ReviewChart
}) {
  return (
    <Card title={chart.title} line={chart.line} info={chart.info}>
      <BarChart {...chart.bars} />
      <div className="mt-5 -mb-2 flex flex-wrap gap-x-6 border-t border-border pt-2">
        <FiguresFold chart={chart} />
        {secondary && (
          <Fold summary={secondary.title}>
            {secondary.line && (
              <p className={`mb-4 max-w-3xl text-pretty ${typography.meta}`}>
                {secondary.line}
              </p>
            )}
            <BarChart {...secondary.bars} />
            <div className="mt-4">
              <FiguresFold chart={secondary} />
            </div>
          </Fold>
        )}
      </div>
    </Card>
  )
}

function FiguresFold({ chart }: { chart: ReviewChart }) {
  return (
    <Fold
      summary={
        <span>
          {labels.figures}
          <span className="sr-only">: {chart.title}</span>
        </span>
      }
    >
      <FiguresTable caption={chart.title} table={chart.table} />
    </Fold>
  )
}
