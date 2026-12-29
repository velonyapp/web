"use client"

import * as React from "react"
import { Link2, LogOut, MoreVertical, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import {
  ConversationAvatar,
  ConversationAvatarSkeleton,
} from "@/features/conversations/components/conversation-avatar"
import { cn } from "cn"
import type { Conversation } from "@/types/conversation"

type ConversationHeaderProps = React.ComponentProps<"div"> & {
  conversation: Conversation
}

export function ConversationHeader({
  conversation,
  className,
  ...props
}: ConversationHeaderProps) {
  const {
    canManageInvites,
    canLeave,
    canDelete,
    openInvites,
    requestLeave,
    requestDelete,
  } = useConversationActions()

  const hasMenuActions = canManageInvites || canLeave || canDelete
  const subtitle =
    conversation.description.trim() ||
    `Created at ${createTimeFormatter.format(conversation.createTime)}`

  return (
    <div
      className={cn(
        "flex w-full max-w-full min-w-0 items-center gap-3 overflow-hidden border-b px-4 py-2.5 text-sm leading-tight last:border-b-0",
        className
      )}
      {...props}
    >
      <SidebarOpenTrigger />
      <ConversationAvatar conversation={conversation} />

      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <div className="flex w-full min-w-0 items-start gap-2">
          <p className="min-w-0 flex-1 truncate">{conversation.title}</p>
        </div>

        <div className="flex w-full min-w-0 items-end">
          <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            {subtitle}
          </p>
        </div>
      </div>

      {hasMenuActions && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Conversation options"
                onClick={(event) => event.stopPropagation()}
                className="shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
              />
            }
          >
            <MoreVertical />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="bottom"
            className="w-auto"
            onClick={(event) => event.stopPropagation()}
          >
            {canManageInvites && (
              <DropdownMenuItem
                className="cursor-pointer whitespace-nowrap"
                onClick={openInvites}
              >
                <Link2 />
                Invite
              </DropdownMenuItem>
            )}
            {canManageInvites && (canLeave || canDelete) && (
              <DropdownMenuSeparator />
            )}
            {canLeave && (
              <DropdownMenuItem
                variant="destructive"
                className="cursor-pointer whitespace-nowrap"
                onClick={requestLeave}
              >
                <LogOut />
                Leave
              </DropdownMenuItem>
            )}
            {canLeave && canDelete && <DropdownMenuSeparator />}
            {canDelete && (
              <DropdownMenuItem
                variant="destructive"
                className="cursor-pointer whitespace-nowrap"
                onClick={requestDelete}
              >
                <Trash2 />
                Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}

export function ConversationHeaderSkeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex w-full max-w-full min-w-0 items-center gap-3 overflow-hidden border-b px-4 py-2.5 text-sm leading-tight last:border-b-0",
        className
      )}
      {...props}
    >
      <SidebarOpenTrigger />
      <ConversationAvatarSkeleton />

      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <div className="flex w-full min-w-0 items-start gap-2">
          <Skeleton className="h-4 w-3/5" />
        </div>

        <div className="flex w-full min-w-0 items-end">
          <Skeleton className="h-3 w-3/4" />
        </div>
      </div>
    </div>
  )
}

const createTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
})
