import { NextResponse, type NextRequest } from 'next/server'
import {
  getBreakdownBoxes,
  getBreakdownDocuments,
} from '@/lib/data/document-breakdown'
import {
  ListRequestError,
  readListQuery,
} from '@/lib/document-breakdown/list-request'
import { BREAKDOWN_SNAPSHOT_ID } from '@/lib/document-breakdown/views'

export async function GET(request: NextRequest) {
  try {
    const { boxes } = await getBreakdownBoxes(BREAKDOWN_SNAPSHOT_ID)
    const query = readListQuery(request.nextUrl.searchParams, boxes)
    return NextResponse.json(
      await getBreakdownDocuments(BREAKDOWN_SNAPSHOT_ID, query),
      { headers: { 'Cache-Control': 'public, max-age=3600' } }
    )
  } catch (error) {
    if (!(error instanceof ListRequestError)) throw error
    return NextResponse.json(
      { error: error.message },
      { status: error.status, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
