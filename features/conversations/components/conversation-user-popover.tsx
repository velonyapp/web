"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
} from "@/components/ui/popover"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import { ConversationMemberActions } from "@/features/conversations/components/conversation-member-actions"
import { ConversationMemberActionsProvider } from "@/features/conversations/components/conversation-member-actions-provider"
import { ConversationMemberRoleBadge } from "@/features/conversations/components/conversation-member-role-badge"
import { ConversationUserAvatar } from "@/features/conversations/components/conversation-user-avatar"
import { useConversationUser } from "@/features/conversations/hooks/use-conversation-user"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import type { User } from "@/types/user"

const joinedTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
})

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
        "w-72 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0",
        className
      )}
      {...props}
    >
      <ConversationUserPopoverBody user={user} />
    </PopoverContent>
  )
}

function ConversationUserPopoverBody({ user }: { user: User }) {
  const { conversationId } = useConversationActions()
  const { data: member } = useConversationUser(conversationId, user.id)
  const { copy, copied } = useCopyToClipboard()
  const membership = member?.state === "ready" ? member : undefined

  return (
    <div className="space-y-2 p-3.5">
      <div className="flex items-start gap-3">
        <ConversationUserAvatar user={user} size="lg" />
        <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
          <PopoverTitle className="min-w-0 wrap-anywhere">
            {user.username}
          </PopoverTitle>
          <div className="flex items-start gap-1.5">
            <PopoverDescription className="min-w-0 wrap-anywhere">
              {user.email || "No email"}
            </PopoverDescription>
            {user.email && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={copied ? "Email copied" : "Copy email"}
                className="-my-0.5 min-w-12 cursor-pointer text-muted-foreground"
                onClick={() => {
                  if (user.email) void copy(user.email)
                }}
              >
                {copied ? "Copied" : "Copy"}
              </Button>
            )}
          </div>
        </div>

        {membership && (
          <ConversationMemberActionsProvider
            conversationUser={membership}
            user={user}
          >
            <ConversationMemberActions inline />
          </ConversationMemberActionsProvider>
        )}
      </div>

      {membership && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            Joined{" "}
            <time dateTime={membership.createTime.toISOString()}>
              {joinedTimeFormatter.format(membership.createTime)}
            </time>
          </p>
          <ConversationMemberRoleBadge role={membership.role} />
        </div>
      )}
    </div>
  )
}
