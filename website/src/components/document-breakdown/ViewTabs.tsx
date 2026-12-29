'use client'

import { ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BREAKDOWN_KEYS,
  isBreakdownKey,
  viewSettings,
  type BreakdownKey,
} from '@/lib/document-breakdown/views'
import { page, views } from '@/lib/document-breakdown/words'
import { cn } from '@/lib/utils'

const TAB =
  '-mb-px rounded-none border-b-2 border-transparent px-3 py-3 text-sm font-normal text-gray-600 transition-colors first:pl-0 hover:border-border hover:text-foreground focus-visible:ring-inset focus-visible:ring-offset-0 data-[state=active]:border-un-blue data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-un-blue-text data-[state=active]:shadow-none'

const mainViews = BREAKDOWN_KEYS.filter((key) => viewSettings[key].main)
const otherViews = BREAKDOWN_KEYS.filter((key) => !viewSettings[key].main)

export function ViewTabs({
  current,
  onShow,
}: {
  current: BreakdownKey
  onShow: (key: BreakdownKey) => void
}) {
  const isOther = !viewSettings[current].main
  return (
    <div className="contents md:flex md:items-center">
      <TabsList
        aria-label={page.viewsLabel}
        className="h-auto rounded-none bg-transparent p-0"
      >
        {mainViews.map((key) => (
          <TabsTrigger
            key={key}
            value={key}
            className={TAB}
            onMouseDown={(event) => {
              if (event.button !== 0 || event.ctrlKey) return
              event.preventDefault()
              onShow(key)
            }}
          >
            {views[key].tab}
          </TabsTrigger>
        ))}
      </TabsList>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className={cn(
            '-mb-px inline-flex cursor-pointer items-center gap-1 border-b-2 border-transparent px-3 py-3 text-sm whitespace-nowrap text-gray-600 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-un-blue focus-visible:outline-none focus-visible:ring-inset max-md:pl-0',
            isOther && 'border-un-blue font-semibold text-un-blue-text'
          )}
        >
          {page.otherViews}
          {isOther && `: ${views[current].tab}`}
          <ChevronDown aria-hidden className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuRadioGroup
            value={current}
            onValueChange={(key) => isBreakdownKey(key) && onShow(key)}
          >
            {otherViews.map((key) => (
              <DropdownMenuRadioItem key={key} value={key}>
                {views[key].tab}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
