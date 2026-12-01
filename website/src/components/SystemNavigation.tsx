'use client'

import {
  SecondaryHeader,
  type SecondaryHeaderLinkProps,
} from '@un-eosg/ui/components/secondary-header'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { explainerTexts } from '@/lib/en_text_contents'

const text = explainerTexts.systemNavigation
const items = [
  { href: '/system/contacts', label: text.contacts },
  { href: '/system/resources', label: text.resources },
]

export function SystemNavigation() {
  const pathname = usePathname().replace(/\/$/, '')
  const renderLink = ({ href, ...props }: SecondaryHeaderLinkProps) => (
    <Link href={href} {...props} />
  )

  return (
    <SecondaryHeader
      items={items}
      label={text.label}
      activeHref={pathname}
      renderLink={renderLink}
      containerClassName="max-w-6xl min-w-0 flex-wrap px-6 md:px-12 lg:px-16 overflow-x-visible [&>a]:min-w-0 [&>a]:shrink [&>a]:whitespace-normal"
      className="top-[var(--site-header-height,65px)] min-[1408px]:top-[var(--site-header-height,48.83px)]"
    />
  )
}
