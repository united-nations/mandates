'use client'

import { ChevronDown } from 'lucide-react'
import { SystemOverviewCompactContext } from '@/lib/system-overview-layout'
import { explainerTexts } from '@/lib/en_text_contents'
import {
  Children,
  useContext,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'

/** A native row and its inline disclosure; detail links stay outside the activation row. */
export function SystemResourceOverviewEntry({
  code,
  name,
  relationship,
  card,
  children,
}: {
  code: string
  name: string
  relationship?: string
  card: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const compact = useContext(SystemOverviewCompactContext)
  const trigger = useRef<HTMLButtonElement>(null)
  const detail = useRef<HTMLDivElement>(null)
  const detailId = useId()
  const triggerId = `${detailId}-trigger`
  const toggle = () => {
    if (open && detail.current?.contains(document.activeElement)) {
      trigger.current?.focus()
    }
    setOpen((previous) => !previous)
  }
  return (
    <>
      <tr
        onClick={toggle}
        className="group cursor-pointer focus-within:bg-accent hover:bg-accent"
      >
        <th
          scope="row"
          className={`sticky left-0 z-10 bg-white py-2 pr-4 text-left text-sm font-medium group-focus-within:bg-accent group-hover:bg-accent ${relationship ? 'pl-7' : 'pl-3'}`}
        >
          <span title={name} className="block py-2 text-un-blue-text">
            {code}
            {relationship && <span className="sr-only"> — {relationship}</span>}
          </span>
        </th>
        {!compact && children}
        <td className="sticky right-0 w-14 bg-white px-1 py-2 text-center group-focus-within:bg-accent group-hover:bg-accent">
          <button
            ref={trigger}
            id={triggerId}
            type="button"
            aria-label={`${name} — ${explainerTexts.systemResources.overview.details}`}
            aria-expanded={open}
            aria-controls={detailId}
            onClick={(event) => {
              event.stopPropagation()
              toggle()
            }}
            className="inline-flex cursor-pointer items-center rounded border border-border bg-white p-1 text-muted-foreground transition-colors group-hover:border-un-blue group-hover:text-un-blue-text focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            />
          </button>
        </td>
      </tr>
      <tr>
        <td
          colSpan={compact ? 2 : Children.count(children) + 2}
          className="border-b border-border/60 p-0"
        >
          <div
            ref={detail}
            id={detailId}
            role="region"
            aria-labelledby={triggerId}
            aria-hidden={!open}
            inert={!open}
            className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
          >
            <div className="min-h-0 overflow-hidden">
              <ul className="list-none p-0">{card}</ul>
            </div>
          </div>
        </td>
      </tr>
    </>
  )
}
