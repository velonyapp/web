"use client"

import * as React from "react"
import { ConversationAvatar } from "./conversation-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { Conversation } from "@/features/conversations/types/conversation"
import { useConversationLatestMessage } from "@/features/conversations/hooks/use-conversation-latest-message"
import { useUser } from "@/features/identity/hooks/use-user"
import Link from "next/link"

type ConversationSidebarListItemProps = React.ComponentProps<"div"> & {
  conversation: Conversation
}

export function ConversationSidebarListItem({
  conversation,
  ...props
}: ConversationSidebarListItemProps) {
  const { data: lastMessage } = useConversationLatestMessage(conversation.id)
  const { data: lastMessageUser } = useUser(lastMessage?.userId ?? "")

  const isPreviewPending =
    lastMessage?.state === "pending" || lastMessageUser?.state === "pending"

  const username =
    lastMessageUser?.state === "ready" ? lastMessageUser.username : undefined

  let preview = "No messages yet."
  if (isPreviewPending) {
    preview = "Loading..."
  } else if (lastMessage !== undefined) {
    preview = `${username ?? "Unknown"}: ${lastMessage.content}`
  }

  return (
    <Tooltip disabled={!lastMessage || isPreviewPending}>
      <TooltipTrigger
        render={<Link href={`/c/${conversation.id}`} className="block" />}
      >
        <div
          className="flex w-full max-w-full min-w-0 items-start gap-2 overflow-hidden border-b p-4 text-sm leading-tight last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          {...props}
        >
          <ConversationAvatar conversation={conversation} />

          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
            <div className="flex w-full min-w-0 items-start gap-2">
              <p className="min-w-0 flex-1 truncate">{conversation.title}</p>

              {lastMessage && !isPreviewPending && (
                <time
                  dateTime={lastMessage.createTime.toISOString()}
                  className="shrink-0 text-[10px] text-muted-foreground"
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
        </div>
      </TooltipTrigger>

      <TooltipContent
        side="right"
        align="center"
        className="bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 [&>div]:bg-popover"
      >
        <p className="wrap-anywhere whitespace-pre-wrap">{preview}</p>
      </TooltipContent>
    </Tooltip>
  )
}

export function ConversationSidebarListItemSkeleton({
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className="flex w-full max-w-full min-w-0 items-start gap-2 overflow-hidden border-b p-4 text-sm leading-tight last:border-b-0"
      {...props}
    >
      <Skeleton className="size-10 shrink-0 rounded-full" />

      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <div className="flex w-full min-w-0 items-start gap-2">
          <Skeleton className="h-4 w-3/4" />
        </div>

        <div className="flex w-full min-w-0 items-end">
          <Skeleton className="h-3 w-full" />
        </div>
      </div>
    </div>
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
