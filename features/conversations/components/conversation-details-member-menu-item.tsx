"use client"

import * as React from "react"
import { cn } from "cn"

import { PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import {
  SubSidebarMenuButton,
  SubSidebarMenuItem,
} from "@/components/ui/sub-sidebar"
import { TouchRipple } from "@/components/ui/touch-ripple"
import { ConversationMemberActions } from "@/features/conversations/components/conversation-member-actions"
import {
  ConversationMemberActionsProvider,
  useConversationMemberActions,
} from "@/features/conversations/components/conversation-member-actions-provider"
import { ConversationMemberContextMenu } from "@/features/conversations/components/conversation-member-context-menu"
import { ConversationMemberRoleBadge } from "@/features/conversations/components/conversation-member-role-badge"
import {
  ConversationUserAvatar,
  ConversationUserAvatarPending,
} from "@/features/conversations/components/conversation-user-avatar"
import {
  ConversationUserPopover,
  ConversationUserPopoverContent,
} from "@/features/conversations/components/conversation-user-popover"
import type { ConversationUser } from "@/types/conversation-user"
import type { User } from "@/types/user"

type ConversationDetailsMemberMenuItemProps = React.ComponentProps<
  typeof SubSidebarMenuItem
> & {
  user: User
  conversationUser: ConversationUser
}

export function ConversationDetailsMemberMenuItem({
  user,
  conversationUser,
  className,
  ...props
}: ConversationDetailsMemberMenuItemProps) {
  if (user.state === "pending") {
    return (
      <ConversationDetailsMemberMenuItemSkeleton
        className={className}
        {...props}
      />
    )
  }

  return (
    <SubSidebarMenuItem className={cn("min-w-0", className)} {...props}>
      <ConversationMemberActionsProvider
        conversationUser={conversationUser}
        user={user}
      >
        <ConversationDetailsMemberRow />
      </ConversationMemberActionsProvider>
    </SubSidebarMenuItem>
  )
}

function ConversationDetailsMemberRow() {
  const { conversationUser, user, isMe } = useConversationMemberActions()

  return (
    <ConversationMemberContextMenu>
      <div className="relative">
        <ConversationUserPopover>
          <PopoverTrigger
            render={
              <SubSidebarMenuButton className="relative h-auto cursor-pointer gap-3 py-3 select-none group-hover/sub-sidebar-menu-item:bg-sidebar-accent group-hover/sub-sidebar-menu-item:text-sidebar-accent-foreground group-has-[[data-slot=member-actions-trigger][aria-expanded=true]]/sub-sidebar-menu-item:bg-sidebar-accent group-has-[[data-slot=member-actions-trigger][aria-expanded=true]]/sub-sidebar-menu-item:text-sidebar-accent-foreground pointer-coarse:[-webkit-tap-highlight-color:transparent] pointer-coarse:[-webkit-touch-callout:none]" />
            }
          >
            <ConversationUserAvatar user={user} size="md" />

            <span className="min-w-0 flex-1 space-y-1">
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="truncate font-medium">{user.username}</span>
                  {isMe && (
                    <span className="shrink-0 text-xs font-normal text-muted-foreground">
                      (You)
                    </span>
                  )}
                </span>

                <ConversationMemberRoleBadge role={conversationUser.role} />
              </span>

              <span className="block truncate text-xs text-muted-foreground">
                {user.email ?? "No email"}
              </span>
            </span>

            <TouchRipple />
          </PopoverTrigger>
          <ConversationUserPopoverContent
            user={user}
            side="left"
            align="start"
          />
        </ConversationUserPopover>

        <ConversationMemberActions />
      </div>
    </ConversationMemberContextMenu>
  )
}

export function ConversationDetailsMemberMenuItemSkeleton({
  className,
  ...props
}: React.ComponentProps<typeof SubSidebarMenuItem>) {
  return (
    <SubSidebarMenuItem
      aria-hidden="true"
      className={cn("flex min-w-0 items-center gap-3 px-2 py-3", className)}
      {...props}
    >
      <ConversationUserAvatarPending size="md" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex h-5 items-center">
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="flex h-4 items-center">
          <Skeleton className="h-3 w-4/5" />
        </div>
      </div>
    </SubSidebarMenuItem>
  )
}
