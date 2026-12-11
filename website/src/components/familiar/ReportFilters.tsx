'use client'

import { Search } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { ChoicePicker, type ChoiceOption } from './ChoicePicker'

/**
 * The filters of the Reports page: a search field and three pickers in the
 * look of the design system. They apply at once (no Search button); the
 * state is in the URL, so a filtered list can be shared.
 */
export function ReportFilters({
  bodies,
  offices,
  years,
}: {
  bodies: ChoiceOption[]
  offices: ChoiceOption[]
  years: ChoiceOption[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()
  const [words, setWords] = useState(params.get('q') ?? '')

  const set = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    startTransition(() =>
      router.replace(`${pathname}${next.size ? `?${next}` : ''}`, {
        scroll: false,
      })
    )
  }

  // The search field applies after a short pause in the typing.
  useEffect(() => {
    if (words === (params.get('q') ?? '')) return
    const timer = setTimeout(() => set('q', words.trim() || undefined), 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words])

  return (
    <div
      role="search"
      aria-label="Filter the reports"
      aria-busy={pending}
      className="flex flex-wrap items-center gap-2"
    >
      <div className="relative w-full sm:w-72">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={words}
          onChange={(event) => setWords(event.target.value)}
          placeholder="Symbol or words: A/80/94, Haiti"
          aria-label="Symbol or words"
          className="h-9 pl-8"
        />
      </div>
      <ChoicePicker
        variant="field"
        label="Asked for by"
        any="All bodies"
        value={params.get('body') ?? ''}
        groups={[{ label: 'Bodies', options: bodies }]}
        onChange={(value) => set('body', value)}
      />
      <ChoicePicker
        variant="field"
        label="Entity citing the mandate"
        any="All entities"
        value={params.get('office') ?? ''}
        groups={[{ label: 'Entities', options: offices }]}
        onChange={(value) => set('office', value)}
      />
      <ChoicePicker
        variant="field"
        label="Year"
        any="All years"
        value={params.get('year') ?? ''}
        groups={[{ label: 'Years', options: years }]}
        onChange={(value) => set('year', value)}
      />
      <label className="ml-1 inline-flex items-center gap-2 text-sm">
        <Checkbox
          checked={params.get('series') === '1'}
          onCheckedChange={(checked) =>
            set('series', checked === true ? '1' : undefined)
          }
        />
        Latest report of each series only
      </label>
    </div>
  )
}
