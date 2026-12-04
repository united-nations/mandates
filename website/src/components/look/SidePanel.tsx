'use client'

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import Image from 'next/image'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import styles from './panel.module.css'

export type PanelPhoto = {
  src: string
  width: number
  height: number
  /** Shown small in the header; always pass the credit of the photo. */
  credit: string
}

export type PanelHeaderProps = {
  title: ReactNode
  /** Small uppercase line above the title, e.g. the area or goal name. */
  eyebrow?: ReactNode
  /** One line under the title: status pill, programme, office, … */
  meta?: ReactNode
  /** Identity colour (area, goal): tinted header with a 4px top bar.
   * Without it the header is warm neutral. */
  color?: string
  /** Photo header (area drawers only): photo, dark gradient, white text. */
  photo?: PanelPhoto | null
  closeLabel?: string
}

/** The header of every side panel (C5): identity tint and 4px bar, eyebrow
 * 12/600, title 30/700, meta 15/400, round close button top right. Must be
 * rendered inside a Radix `Dialog.Content` (SidePanel does that). */
export function PanelHeader({
  title,
  eyebrow,
  meta,
  color,
  photo,
  closeLabel = 'Close',
}: PanelHeaderProps) {
  return (
    <header
      className={styles.header}
      data-neutral={!color && !photo ? '' : undefined}
      data-photo={photo ? '' : undefined}
      style={{ '--panel-color': color ?? '#3b3936' } as CSSProperties}
    >
      {photo && (
        <>
          <Image
            src={photo.src}
            alt=""
            width={photo.width}
            height={photo.height}
            sizes="40rem"
            className={styles.photo}
          />
          <span aria-hidden className={styles.photoShade} />
          <span className={styles.credit}>{photo.credit}</span>
        </>
      )}
      {eyebrow && (
        <p className={styles.eyebrow}>
          {color && <span aria-hidden className={styles.dot} />}
          {eyebrow}
        </p>
      )}
      <Dialog.Title className={styles.title}>{title}</Dialog.Title>
      {meta && <div className={styles.meta}>{meta}</div>}
      <Dialog.Close aria-label={closeLabel} className={styles.close}>
        <X aria-hidden className="size-5" />
      </Dialog.Close>
    </header>
  )
}

/** Mirrors results/src/components/look/SidePanel.tsx. The one side panel: 640px from the right, warm body, the
 * PanelHeader on top. Controlled by `open`/`onOpenChange`. On close, focus
 * returns to the element that had it when the panel opened, unless
 * `onCloseAutoFocus` is given. `style` is set on the panel (e.g. an
 * `areaStyle()` for the content). */
export function SidePanel({
  open,
  onOpenChange,
  onCloseAutoFocus,
  className,
  style,
  children,
  ...header
}: PanelHeaderProps & {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const opener = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (open && document.activeElement instanceof HTMLElement)
      opener.current = document.activeElement
  }, [open])
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay data-look="" className={styles.overlay} />
        <Dialog.Content
          data-look=""
          aria-describedby={undefined}
          className={cn(styles.shell, className)}
          style={style}
          onCloseAutoFocus={(event) => {
            if (onCloseAutoFocus) return onCloseAutoFocus(event)
            if (opener.current?.isConnected) {
              event.preventDefault()
              opener.current.focus()
            }
          }}
        >
          <PanelHeader {...header} />
          <div className={styles.body}>{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
