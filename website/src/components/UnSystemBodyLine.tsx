'use client'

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
import type { UnSystemBody, UnSystemContact } from '@/types'
import { ExternalLink, Info, Mail } from 'lucide-react'

const iconButton =
  'ml-1 inline-flex h-5 w-5 items-center justify-center rounded align-middle text-accent-foreground transition-colors hover:bg-accent'

function contactHref(contact: UnSystemContact) {
  return contact.email ? `mailto:${contact.email}` : contact.url!
}

/**
 * One governing body as a list line: name followed by its own page and
 * contact icons. Single targets link directly (with a tooltip); multiple
 * contacts open a popover.
 */
export function UnSystemBodyLine({
  body,
  showInfo = true,
}: {
  body: UnSystemBody
  showInfo?: boolean
}) {
  const contacts = body.contacts ?? []
  const bodyLink = (
    <a
      href={body.url}
      target="_blank"
      rel="noopener noreferrer"
      className="min-w-0 break-words text-un-blue-text transition-colors hover:underline"
    >
      {body.name}
    </a>
  )
  return (
    <li className="min-w-0 leading-snug break-words">
      {/* The body's name is its own link; only extra affordances get an icon. */}
      {body.url ? (
        body.overview && showInfo ? (
          <Tooltip>
            <TooltipTrigger asChild>{bodyLink}</TooltipTrigger>
            <TooltipContent side="top">
              Governing bodies — overview page
            </TooltipContent>
          </Tooltip>
        ) : (
          bodyLink
        )
      ) : (
        <span className="min-w-0 break-words">{body.name}</span>
      )}
      {contacts.length === 1 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={contactHref(contacts[0])}
              target={contacts[0].email ? undefined : '_blank'}
              rel={contacts[0].email ? undefined : 'noopener noreferrer'}
              aria-label={`${body.name} — contact`}
              className={iconButton}
            >
              <Mail className="h-3.5 w-3.5" />
            </a>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-80 break-words">
            <div>{contacts[0].label ?? 'Contact'}</div>
            {showInfo && contacts[0].scope && (
              <div className="mt-1 whitespace-pre-wrap">
                {contacts[0].scope}
              </div>
            )}
          </TooltipContent>
        </Tooltip>
      )}
      {contacts.length > 1 && (
        <Popover>
          <PopoverTrigger
            aria-label={`${body.name} — contacts`}
            className={iconButton}
          >
            <Mail className="h-3.5 w-3.5" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto max-w-80 p-3">
            <ul className="space-y-1.5">
              {contacts.map((contact, index) => (
                <li
                  key={`${contactHref(contact)}-${index}`}
                  className="min-w-0"
                >
                  <a
                    href={contactHref(contact)}
                    target={contact.email ? undefined : '_blank'}
                    rel={contact.email ? undefined : 'noopener noreferrer'}
                    className="inline-flex max-w-full min-w-0 items-start gap-1.5 text-sm text-un-blue-text hover:underline"
                  >
                    {contact.email ? (
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="min-w-0 break-words">
                      {contact.label ?? contact.email ?? contact.url}
                    </span>
                  </a>
                  {showInfo && contact.scope && (
                    <p className="mt-0.5 text-xs whitespace-pre-wrap text-muted-foreground">
                      {contact.scope}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      )}
      {showInfo && (body.role || body.note) && (
        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger
                type="button"
                aria-label={`${body.name} — information`}
                className={`${iconButton} text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`}
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              className="max-w-80 break-words whitespace-pre-wrap"
            >
              {body.role && <p>{body.role}</p>}
              {body.note && (
                <p className={body.role ? 'mt-2' : undefined}>{body.note}</p>
              )}
            </TooltipContent>
          </Tooltip>
          <PopoverContent
            align="start"
            aria-label={`${body.name} — information`}
            className="max-w-80 text-sm break-words whitespace-pre-wrap"
          >
            {body.role && <p>{body.role}</p>}
            {body.note && (
              <p className={body.role ? 'mt-2' : undefined}>{body.note}</p>
            )}
          </PopoverContent>
        </Popover>
      )}
    </li>
  )
}
