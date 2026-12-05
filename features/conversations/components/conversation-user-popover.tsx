"use client"

import * as React from "react"
import { cn } from "cn"

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "@/components/ui/popover"
import { ConversationUserAvatar } from "@/features/conversations/components/conversation-user-avatar"
import type { User } from "@/types/user"

export function ConversationUserPopover({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<Element | undefined>(undefined)

  React.useEffect(() => {
    if (!open) return

    const closeOnScroll = (event: Event) => {
      const target = event.target
      if (
        target === window ||
        (target instanceof Node && target.contains(triggerRef.current ?? null))
      ) {
        setOpen(false)
      }
    }
    window.addEventListener("scroll", closeOnScroll, {
      capture: true,
      passive: true,
    })
    return () => window.removeEventListener("scroll", closeOnScroll, true)
  }, [open])

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen, details) => {
        triggerRef.current = details.trigger
        setOpen(nextOpen)
      }}
    >
      {children}
    </Popover>
  )
}

type ConversationUserPopoverContentProps = Omit<
  React.ComponentProps<typeof PopoverContent>,
  "children"
> & {
  user: User
}

export function ConversationUserPopoverContent({
  user,
  className,
  ...props
}: ConversationUserPopoverContentProps) {
  return (
    <PopoverContent
      className={cn(
        "w-64 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0",
        className
      )}
      {...props}
    >
      <div aria-hidden="true" className="h-12 bg-muted" />

      <PopoverHeader className="items-center text-center">
        <ConversationUserAvatar
          user={user}
          size="xl"
          className="-mt-7 bg-popover ring-4 ring-popover"
        />
        <PopoverTitle className="w-full wrap-anywhere">
          {user.username}
        </PopoverTitle>
      </PopoverHeader>

      <PopoverDescription className="m-4 wrap-anywhere">
        {user.email}
      </PopoverDescription>
    </PopoverContent>
  )
}
