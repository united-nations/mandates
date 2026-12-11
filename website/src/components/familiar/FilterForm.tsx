'use client'

import type { ComponentProps } from 'react'

/**
 * A GET form whose choices apply at once, as the filters of the home do:
 * a select or a checkbox submits the form; text still waits for Enter or
 * the button.
 */
export function FilterForm(props: ComponentProps<'form'>) {
  return (
    <form
      {...props}
      onChange={(event) => {
        const target = event.target as HTMLElement
        if (
          target instanceof HTMLSelectElement ||
          (target instanceof HTMLInputElement && target.type === 'checkbox')
        )
          event.currentTarget.requestSubmit()
      }}
    />
  )
}
