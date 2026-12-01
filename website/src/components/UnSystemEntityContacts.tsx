import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { explainerTexts } from '@/lib/en_text_contents'
import type { UnSystemContact } from '@/types'
import { Info, Mail } from 'lucide-react'

function ContactScope({ label, scope }: { label: string; scope: string }) {
  const description = `${label} — ${explainerTexts.systemResources.contactScope}`
  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger
            type="button"
            aria-label={description}
            className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded align-middle text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="max-w-80 break-words whitespace-pre-wrap"
        >
          {scope}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        align="start"
        aria-label={description}
        className="max-w-80 text-sm break-words whitespace-pre-wrap"
      >
        {scope}
      </PopoverContent>
    </Popover>
  )
}

/** Entity-wide contacts stay separate from governing-body contacts. */
export function UnSystemEntityContacts({
  contacts,
  showInfo = true,
}: {
  contacts?: UnSystemContact[]
  showInfo?: boolean
}) {
  if (!contacts?.length) return null

  return (
    <section className="mt-5 min-w-0">
      <h4 className="mb-2 text-xs font-medium text-muted-foreground">
        {explainerTexts.systemResources.entityContacts}
      </h4>
      <ul className="space-y-2 text-sm">
        {contacts.map((contact, index) => {
          const href = contact.email ? `mailto:${contact.email}` : contact.url
          const label = contact.label ?? contact.email ?? contact.url
          return (
            <li
              key={`${href ?? label}-${index}`}
              className="min-w-0 break-words"
            >
              {href ? (
                <a
                  href={href}
                  target={contact.email ? undefined : '_blank'}
                  rel={contact.email ? undefined : 'noopener noreferrer'}
                  className="break-words text-un-blue-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {contact.email && (
                    <Mail
                      className="mr-1.5 inline-block h-3.5 w-3.5 align-middle"
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 break-words">{label}</span>
                </a>
              ) : (
                <span className="break-words">{label}</span>
              )}
              {showInfo && contact.scope && (
                <ContactScope label={label ?? ''} scope={contact.scope} />
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
