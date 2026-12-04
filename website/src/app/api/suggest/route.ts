import { NextResponse, type NextRequest } from 'next/server'
import { getSuggestIndex } from '@/lib/suggest/load'
import { suggestFull } from '@/lib/suggest/search-index'

/** Autocomplete for the search box of the home: grouped suggestions from an
 * in-memory index (src/lib/suggest). GET /api/suggest?q=climate */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q') ?? ''
  const index = await getSuggestIndex()
  const started = performance.now()
  const { groups, didYouMean } = suggestFull(index, query)
  const took = Math.round((performance.now() - started) * 10) / 10
  return NextResponse.json(
    { query, groups, didYouMean },
    {
      headers: {
        'Cache-Control': 'public, max-age=300',
        'Server-Timing': `suggest;dur=${took}`,
      },
    }
  )
}
