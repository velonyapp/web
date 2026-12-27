"use client"

import * as React from "react"
import {
  ChevronsDown,
  ChevronsUp,
  Crown,
  MoreHorizontal,
  UserX,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useConversationMemberActions } from "@/features/conversations/components/conversation-member-actions-provider"

export function ConversationMemberActions() {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const {
    user,
    canManage,
    canElect,
    canPromote,
    canDemote,
    canKick,
    requestElect,
    requestPromote,
    demote,
    requestKick,
  } = useConversationMemberActions()

  if (!canManage) {
    return null
  }

  return (
    <div
      className={cn(
        "absolute right-2 bottom-2.5 flex items-center bg-linear-to-r from-transparent via-sidebar-accent via-35% to-sidebar-accent pl-5 transition-opacity duration-150",
        menuOpen
          ? "opacity-100"
          : "pointer-events-none opacity-0 group-has-[:focus-visible]/sub-sidebar-menu-item:pointer-events-auto group-has-[:focus-visible]/sub-sidebar-menu-item:opacity-100 group-hover/sub-sidebar-menu-item:pointer-events-auto group-hover/sub-sidebar-menu-item:opacity-100"
      )}
    >
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              data-slot="member-actions-trigger"
              aria-label={`Manage ${user.username}`}
              className="h-5 w-6 cursor-pointer text-muted-foreground hover:bg-transparent hover:text-foreground aria-expanded:bg-transparent aria-expanded:text-foreground dark:hover:bg-transparent"
            />
          }
        >
          <MoreHorizontal className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="bottom" className="w-auto">
          {canElect && (
            <DropdownMenuItem
              className="cursor-pointer whitespace-nowrap"
              onClick={requestElect}
            >
              <Crown />
              Transfer ownership
            </DropdownMenuItem>
          )}
          {canPromote && (
            <DropdownMenuItem
              className="cursor-pointer whitespace-nowrap"
              onClick={requestPromote}
            >
              <ChevronsUp />
              Promote to admin
            </DropdownMenuItem>
          )}
          {canDemote && (
            <DropdownMenuItem
              className="cursor-pointer whitespace-nowrap"
              onClick={demote}
            >
              <ChevronsDown />
              Demote to member
            </DropdownMenuItem>
          )}
          {(canElect || canPromote || canDemote) && canKick && (
            <DropdownMenuSeparator />
          )}
          {canKick && (
            <DropdownMenuItem
              variant="destructive"
              className="cursor-pointer whitespace-nowrap"
              onClick={requestKick}
            >
              <UserX />
              Kick member
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
