import { NextResponse, type NextRequest } from 'next/server'
import { suggest } from '@/lib/diff/suggest'

/** GET /compare/suggest?q=A/HRC/RES/59 → up to 8 documents with parsed
 * English text, for the comparison's symbol inputs. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') ?? ''
  const items = await suggest(q.slice(0, 120))
  return NextResponse.json(
    { items },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  )
}
