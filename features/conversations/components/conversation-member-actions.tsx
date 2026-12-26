"use client"

import * as React from "react"
import {
  MoreHorizontal,
  ShieldMinus,
  ShieldPlus,
  UserMinus,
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
    canPromote,
    canDemote,
    canKick,
    promote,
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
          {canPromote && (
            <DropdownMenuItem
              className="cursor-pointer whitespace-nowrap"
              onClick={promote}
            >
              <ShieldPlus />
              Make admin
            </DropdownMenuItem>
          )}
          {canDemote && (
            <DropdownMenuItem
              className="cursor-pointer whitespace-nowrap"
              onClick={demote}
            >
              <ShieldMinus />
              Dismiss admin
            </DropdownMenuItem>
          )}
          {(canPromote || canDemote) && canKick && <DropdownMenuSeparator />}
          {canKick && (
            <DropdownMenuItem
              variant="destructive"
              className="cursor-pointer whitespace-nowrap"
              onClick={requestKick}
            >
              <UserMinus />
              Remove
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
