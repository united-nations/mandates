'use client'

import { headingMarkClassName } from '@/components/MandateDetailUi'
import { DisclosurePopover } from '@/components/ui/disclosure-popover'

/** The circled "i" beside a heading, as on the mandate pages. */
export function InfoNote({
  label,
  children,
}: {
  label: string
  children: string
}) {
  return (
    <DisclosurePopover
      label={label}
      trigger="i"
      triggerClassName={headingMarkClassName}
    >
      {children}
    </DisclosurePopover>
  )
}
