"use client"

import * as React from "react"
import { ChevronsDown, ChevronsUp, Crown, UserX } from "lucide-react"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { useConversationMemberActions } from "@/features/conversations/components/conversation-member-actions-provider"
import { isCoarsePointer } from "@/lib/device"

type ConversationMemberContextMenuProps = {
  children: React.ReactElement
}

export function ConversationMemberContextMenu({
  children,
}: ConversationMemberContextMenuProps) {
  const {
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
    return <>{children}</>
  }

  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (open && isCoarsePointer()) {
          navigator.vibrate?.(10)
        }
      }}
    >
      <ContextMenuTrigger
        render={children}
        className="pointer-coarse:[-webkit-tap-highlight-color:transparent] pointer-coarse:[-webkit-touch-callout:none]"
      />
      <ContextMenuContent>
        {canElect && (
          <ContextMenuItem onClick={requestElect}>
            <Crown />
            Elect
          </ContextMenuItem>
        )}
        {canPromote && (
          <ContextMenuItem onClick={requestPromote}>
            <ChevronsUp />
            Promote
          </ContextMenuItem>
        )}
        {canDemote && (
          <ContextMenuItem onClick={demote}>
            <ChevronsDown />
            Demote
          </ContextMenuItem>
        )}
        {(canElect || canPromote || canDemote) && canKick && (
          <ContextMenuSeparator />
        )}
        {canKick && (
          <ContextMenuItem variant="destructive" onClick={requestKick}>
            <UserX />
            Kick
          </ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}
