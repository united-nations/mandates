'use client'

import { useEffect, useState } from 'react'
import {
  writeListQuery,
  type DocumentPage,
  type ListQuery,
} from '@/lib/document-breakdown/list-request'

export function useBoxDocuments(query: ListQuery) {
  const address = `/api/secretariat/document-breakdown?${writeListQuery(query)}`
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<{
    address: string
    attempt: number
    page: DocumentPage | null
  }>()

  useEffect(() => {
    const controller = new AbortController()
    fetch(address, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Document list: ${response.status}`)
        return response.json() as Promise<DocumentPage>
      })
      .then((page) => setAnswer({ address, attempt, page }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error(error)
        setAnswer({ address, attempt, page: null })
      })
    return () => controller.abort()
  }, [address, attempt])

  return {
    page: answer?.page ?? null,
    isPending: answer?.address !== address || answer.attempt !== attempt,
    retry: () => setAttempt((count) => count + 1),
  }
}
