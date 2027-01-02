"use client"

import * as React from "react"
import { cn } from "cn"
import {
  ConversationAvatar,
  ConversationAvatarSkeleton,
} from "@/features/conversations/components/conversation-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { TouchRipple } from "@/components/ui/touch-ripple"
import type { Conversation } from "@/types/conversation"
import { useConversationLatestMessage } from "@/features/conversations/hooks/use-conversation-latest-message"
import { useUser } from "@/features/conversations/hooks/use-user"
import Link from "next/link"
import { usePathname } from "next/navigation"

type ConversationSidebarMenuItemProps = React.ComponentProps<
  typeof SidebarMenuItem
> & {
  conversation: Conversation
}

export function ConversationSidebarMenuItem({
  conversation,
  className,
  ...props
}: ConversationSidebarMenuItemProps) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const { data: lastMessage } = useConversationLatestMessage(conversation.id)
  const { data: lastMessageUser } = useUser(lastMessage?.userId ?? "")
  const isActive = pathname === `/c/${conversation.id}`

  const isPreviewPending =
    lastMessage?.state === "pending" || lastMessageUser?.state === "pending"

  let preview = "No messages yet."
  if (isPreviewPending) {
    preview = "Loading..."
  } else if (lastMessage && lastMessage.state !== "missing") {
    preview = `${lastMessageUser?.state === "ready" ? lastMessageUser.username : "Unknown"}: ${lastMessage.content}`
  }

  return (
    <SidebarMenuItem
      data-flip-id={conversation.id}
      className={cn("border-b bg-sidebar last:border-b-0", className)}
      {...props}
    >
      <Link
        href={`/c/${conversation.id}`}
        aria-current={isActive ? "page" : undefined}
        title={
          lastMessage && lastMessage.state !== "missing" && !isPreviewPending
            ? preview
            : undefined
        }
        onClick={() => {
          if (isMobile) {
            setOpenMobile(false)
          }
        }}
        className={cn(
          "relative flex w-full max-w-full min-w-0 items-start gap-2 overflow-hidden p-4 text-sm leading-tight transition-colors select-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground pointer-coarse:[-webkit-tap-highlight-color:transparent] pointer-coarse:[-webkit-touch-callout:none]",
          isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
        )}
      >
        <ConversationAvatar conversation={conversation} />

        <div className="flex min-w-0 flex-1 flex-col items-start justify-between self-stretch">
          <div className="flex w-full min-w-0 items-start gap-2">
            <p
              className={cn(
                "min-w-0 flex-1 truncate",
                isActive && "font-medium"
              )}
            >
              {conversation.title}
            </p>

            {lastMessage && !isPreviewPending && (
              <time
                dateTime={lastMessage.createTime.toISOString()}
                className="shrink-0 text-[0.625rem] text-muted-foreground"
              >
                {formatLastMessageTime(lastMessage.createTime)}
              </time>
            )}
          </div>

          <div className="flex w-full min-w-0 items-end">
            <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
              {preview}
            </p>
          </div>
        </div>
        <TouchRipple />
      </Link>
    </SidebarMenuItem>
  )
}

export function ConversationSidebarMenuItemSkeleton({
  className,
  ...props
}: React.ComponentProps<typeof SidebarMenuItem>) {
  return (
    <SidebarMenuItem
      className={cn(
        "flex w-full max-w-full min-w-0 items-start gap-2 overflow-hidden border-b p-4 text-sm leading-tight last:border-b-0",
        className
      )}
      {...props}
    >
      <ConversationAvatarSkeleton />

      <div className="flex min-w-0 flex-1 flex-col items-start justify-between self-stretch">
        <div className="flex w-full min-w-0 items-start gap-2">
          <Skeleton className="h-4 w-3/4" />
        </div>

        <div className="flex w-full min-w-0 items-end">
          <Skeleton className="h-3 w-full" />
        </div>
      </div>
    </SidebarMenuItem>
  )
}

const timeFormatter = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
})

const weekdayFormatter = new Intl.DateTimeFormat("en", {
  weekday: "long",
})

const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
})

const fullDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatLastMessageTime(date: Date) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const lastWeek = new Date(today)
  lastWeek.setDate(lastWeek.getDate() - 6)

  if (date >= today) return timeFormatter.format(date)
  if (date >= yesterday) return "Yesterday"
  if (date >= lastWeek) return weekdayFormatter.format(date)

  if (date.getFullYear() === now.getFullYear()) {
    return dateFormatter.format(date)
  }

  return fullDateFormatter.format(date)
}
