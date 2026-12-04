/**
 * Grouping of reports of the Secretary-General into series (pure).
 *
 * The catalogue has no series identifier for reports. A series here is the
 * reports with the same title once the parts that change from issue to issue
 * are removed (ordinals such as "Twenty-fourth", "report of the
 * Secretary-General", years, months, dates), within one symbol family
 * (A, A/HRC, S, E). It is a calculated grouping: label it so on the page.
 * Different issues that share a generic title can fall into one series.
 */

export type ReportBody = 'GA' | 'SC' | 'ECOSOC' | 'HRC' | 'Other'

/** The body a report is addressed to, from its symbol. */
export function reportBody(symbol: string): ReportBody {
  const value = symbol.trim().toUpperCase()
  if (value.startsWith('A/HRC/')) return 'HRC'
  if (value.startsWith('A/')) return 'GA'
  if (value.startsWith('S/')) return 'SC'
  if (value.startsWith('E/')) return 'ECOSOC'
  return 'Other'
}

const ORDINAL =
  /\b(?:(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-?)?(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|thirtieth|fortieth|fiftieth|sixtieth|seventieth|eightieth|ninetieth|hundredth)\b|\b\d+(?:st|nd|rd|th)\b/g

const MONTHS =
  /\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/g

const NOISE = new Set([
  'a',
  'an',
  'and',
  'annual',
  'by',
  'for',
  'from',
  'general',
  'in',
  'its',
  'note',
  'of',
  'on',
  'report',
  'reports',
  'secretary',
  'the',
  'to',
  'period',
  'covering',
])

/** "S|united nations organization mission democratic republic congo". */
export function reportSeriesKey(symbol: string, title: string): string {
  const family = reportBody(symbol)
  const words = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/secretary[\s-]*general/g, ' ')
    .replace(ORDINAL, ' ')
    .replace(MONTHS, ' ')
    // Years and day numbers change from issue to issue; other numbers
    // (resolution 2139, Article 73) name the subject and stay.
    .replace(/\d+/g, (n) =>
      n.length <= 2 || (Number(n) >= 1940 && Number(n) <= 2099) ? ' ' : n
    )
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !NOISE.has(word))
  // A title with nothing left ("Report of the Secretary-General.") is a
  // series of its own.
  return `${family}|${words.join(' ') || `#${symbol}`}`
}
