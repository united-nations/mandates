'use client'

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Maximize2, X } from 'lucide-react'
import { DetailPanel } from '@un-eosg/ui/components/detail-panel'
import { DetailPanelControls } from '@un-eosg/ui/components/detail-panel-controls'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

/**
 * The one side panel of the site, in the look of the document sidebar
 * (MandateDetailSheet): a white sheet from the right (672–768px), a quiet
 * header (small muted line, title, one meta line), icon buttons for "open
 * the full page" and close, and the body sections under it. Entity and
 * organization panels use it, so every panel looks the same.
 */
export function SidePanel({
  open,
  onOpenChange,
  onCloseAutoFocus,
  title,
  eyebrow,
  meta,
  description,
  expand,
  className,
  style,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
  title: ReactNode
  /** One small line above the title (a group or area name). */
  eyebrow?: string
  /** One line under the title (code, place in the budget). */
  meta?: ReactNode
  /** For screen readers: what the panel holds. */
  description?: string
  /** The full page of the same thing ("Open full page"). */
  expand?: { href: string; label: string }
  className?: string
  /** Set on the panel (e.g. an `areaStyle()` for the content). */
  style?: CSSProperties
  children: ReactNode
}) {
  const opener = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (open && document.activeElement instanceof HTMLElement)
      opener.current = document.activeElement
  }, [open])
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        hideClose
        data-look=""
        style={style}
        className={cn(
          'flex w-full flex-col gap-0 p-0 sm:max-w-2xl lg:max-w-3xl',
          className
        )}
        onCloseAutoFocus={(event) => {
          if (onCloseAutoFocus) return onCloseAutoFocus(event)
          if (opener.current?.isConnected) {
            event.preventDefault()
            opener.current.focus()
          }
        }}
      >
        <SheetTitle className="sr-only">{title}</SheetTitle>
        <SheetDescription className="sr-only">
          {description ?? 'Details'}
        </SheetDescription>
        <DetailPanel
          title={title}
          eyebrow={eyebrow}
          headerMetadata={
            meta ? (
              <div className="text-sm text-muted-foreground">{meta}</div>
            ) : undefined
          }
          controls={
            <DetailPanelControls
              expand={
                expand
                  ? {
                      label: expand.label,
                      href: expand.href,
                      icon: <Maximize2 aria-hidden className="h-4 w-4" />,
                    }
                  : undefined
              }
              close={{
                label: 'Close',
                onClick: () => onOpenChange(false),
                icon: <X aria-hidden className="h-4 w-4" />,
              }}
            />
          }
        >
          {children}
        </DetailPanel>
      </SheetContent>
    </Sheet>
  )
}
