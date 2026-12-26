"use client"

import * as React from "react"
import {
  MoreHorizontal,
  ShieldMinus,
  ShieldPlus,
  UserMinus,
} from "lucide-react"
import { cn } from "cn"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import {
  SubSidebarMenuButton,
  SubSidebarMenuItem,
} from "@/components/ui/sub-sidebar"
import {
  ConversationUserAvatar,
  ConversationUserAvatarPending,
} from "@/features/conversations/components/conversation-user-avatar"
import {
  ConversationUserPopover,
  ConversationUserPopoverContent,
} from "@/features/conversations/components/conversation-user-popover"
import { useConversationMe } from "@/features/conversations/hooks/use-conversation-me"
import { useDeleteConversationUser } from "@/features/conversations/hooks/use-delete-conversation-user"
import { useDemoteConversationUser } from "@/features/conversations/hooks/use-demote-conversation-user"
import { usePromoteConversationUser } from "@/features/conversations/hooks/use-promote-conversation-user"
import { useUser } from "@/features/conversations/hooks/use-user"
import { useMe } from "@/hooks/use-me"
import type { ConversationUser } from "@/types/conversation-user"

const ROLE_BADGE_CLASSES = {
  owner:
    "border-sky-500/25 bg-sky-500/10 text-sky-800 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300",
  admin:
    "border-slate-500/20 bg-slate-500/10 text-slate-600 dark:border-slate-400/20 dark:bg-slate-500/15 dark:text-slate-300",
} satisfies Record<Exclude<ConversationUser["role"], "member">, string>

type ConversationDetailsMemberMenuItemProps = React.ComponentProps<
  typeof SubSidebarMenuItem
> & {
  conversationUser: ConversationUser
}

export function ConversationDetailsMemberMenuItem({
  conversationUser,
  className,
  ...props
}: ConversationDetailsMemberMenuItemProps) {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [kickDialogOpen, setKickDialogOpen] = React.useState(false)

  const { data: me } = useMe()
  const { data: conversationMe } = useConversationMe(
    conversationUser.conversationId
  )
  const { data: user } = useUser(conversationUser.userId)

  const { mutate: promoteConversationUser } = usePromoteConversationUser()
  const { mutate: demoteConversationUser } = useDemoteConversationUser()
  const { mutate: deleteConversationUser } = useDeleteConversationUser()

  if (user?.state === "missing") return null

  if (!user || user.state === "pending") {
    return (
      <ConversationDetailsMemberMenuItemSkeleton
        className={className}
        {...props}
      />
    )
  }

  const isMe = conversationUser.userId === me.id

  const canManage =
    !isMe &&
    conversationMe?.state === "ready" &&
    conversationUser.state === "ready" &&
    conversationMe.id !== conversationUser.id &&
    (conversationMe.role === "owner" ||
      (conversationMe.role === "admin" && conversationUser.role !== "owner"))

  const canPromote = canManage && conversationUser.role === "member"
  const canDemote = canManage && conversationUser.role === "admin"
  const canKick = canManage

  function handlePromote() {
    if (!canPromote) return
    promoteConversationUser(conversationUser)
  }

  function handleDemote() {
    if (!canDemote) return
    demoteConversationUser(conversationUser)
  }

  function handleKick() {
    if (!canKick) return
    setKickDialogOpen(false)
    deleteConversationUser(conversationUser)
  }

  const memberRow = (
    <div className="relative">
      <ConversationUserPopover>
        <PopoverTrigger
          render={
            <SubSidebarMenuButton
              className={cn(
                "h-auto cursor-pointer gap-3 py-3 group-hover/sub-sidebar-menu-item:bg-sidebar-accent group-hover/sub-sidebar-menu-item:text-sidebar-accent-foreground",
                menuOpen && "bg-sidebar-accent text-sidebar-accent-foreground"
              )}
            />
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

              {conversationUser.role !== "member" && (
                <Badge
                  variant="secondary"
                  className={cn(
                    "w-16 justify-center text-center capitalize",
                    ROLE_BADGE_CLASSES[conversationUser.role]
                  )}
                >
                  {conversationUser.role}
                </Badge>
              )}
            </span>

            <span className="block truncate text-xs text-muted-foreground">
              {user.email ?? "No email"}
            </span>
          </span>
        </PopoverTrigger>
        <ConversationUserPopoverContent user={user} side="left" align="start" />
      </ConversationUserPopover>

      {canManage && (
        <div
          className={cn(
            "absolute right-2 bottom-2.5 flex items-center bg-linear-to-r from-transparent via-sidebar-accent via-35% to-sidebar-accent pl-5 transition-opacity duration-150",
            menuOpen
              ? "opacity-100"
              : "pointer-events-none opacity-0 group-hover/sub-sidebar-menu-item:pointer-events-auto group-hover/sub-sidebar-menu-item:opacity-100 group-has-[:focus-visible]/sub-sidebar-menu-item:pointer-events-auto group-has-[:focus-visible]/sub-sidebar-menu-item:opacity-100"
          )}
        >
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Manage ${user.username}`}
                  className="h-5 w-6 cursor-pointer text-muted-foreground hover:bg-transparent hover:text-foreground aria-expanded:bg-transparent aria-expanded:text-foreground dark:hover:bg-transparent"
                />
              }
            >
              <MoreHorizontal className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="bottom" className="w-auto">
              {canPromote && (
                <DropdownMenuItem
                  className="cursor-pointer whitespace-nowrap"
                  onClick={handlePromote}
                >
                  <ShieldPlus />
                  Make admin
                </DropdownMenuItem>
              )}
              {canDemote && (
                <DropdownMenuItem
                  className="cursor-pointer whitespace-nowrap"
                  onClick={handleDemote}
                >
                  <ShieldMinus />
                  Dismiss admin
                </DropdownMenuItem>
              )}
              {(canPromote || canDemote) && canKick && (
                <DropdownMenuSeparator />
              )}
              {canKick && (
                <DropdownMenuItem
                  variant="destructive"
                  className="cursor-pointer whitespace-nowrap"
                  onClick={() => setKickDialogOpen(true)}
                >
                  <UserMinus />
                  Remove
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  )

  return (
    <SubSidebarMenuItem className={cn("min-w-0", className)} {...props}>
      {canManage ? (
        <ContextMenu>
          <ContextMenuTrigger render={memberRow} />
          <ContextMenuContent>
            {canPromote && (
              <ContextMenuItem onClick={handlePromote}>
                <ShieldPlus />
                Make admin
              </ContextMenuItem>
            )}
            {canDemote && (
              <ContextMenuItem onClick={handleDemote}>
                <ShieldMinus />
                Dismiss admin
              </ContextMenuItem>
            )}
            {(canPromote || canDemote) && canKick && <ContextMenuSeparator />}
            {canKick && (
              <ContextMenuItem
                variant="destructive"
                onClick={() => setKickDialogOpen(true)}
              >
                <UserMinus />
                Remove
              </ContextMenuItem>
            )}
          </ContextMenuContent>
        </ContextMenu>
      ) : (
        memberRow
      )}

      {canKick && (
        <AlertDialog open={kickDialogOpen} onOpenChange={setKickDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove {user.username}?</AlertDialogTitle>
              <AlertDialogDescription>
                They will lose access to this conversation.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="cursor-pointer">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                className="cursor-pointer"
                onClick={handleKick}
              >
                Remove
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </SubSidebarMenuItem>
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
