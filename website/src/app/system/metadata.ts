import type { Metadata } from 'next'

/** Metadata of the directory version of /system/contacts and
 * /system/resources (one page under both paths). */
export const systemMetadata: Metadata = {
  title: 'Mandate Registry — UN System organizations',
  description:
    'Who gives each UN System organization its mandate: governing bodies, founding texts, official pages on plans, finances and results, and contacts, with links to Open UN and UN Results.',
  alternates: { canonical: '/system/contacts' },
}
