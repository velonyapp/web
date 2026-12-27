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
    <ContextMenu>
      <ContextMenuTrigger render={children} />
      <ContextMenuContent>
        {canElect && (
          <ContextMenuItem onClick={requestElect}>
            <Crown />
            Transfer ownership
          </ContextMenuItem>
        )}
        {canPromote && (
          <ContextMenuItem onClick={requestPromote}>
            <ChevronsUp />
            Promote to admin
          </ContextMenuItem>
        )}
        {canDemote && (
          <ContextMenuItem onClick={demote}>
            <ChevronsDown />
            Demote to member
          </ContextMenuItem>
        )}
        {(canElect || canPromote || canDemote) && canKick && (
          <ContextMenuSeparator />
        )}
        {canKick && (
          <ContextMenuItem variant="destructive" onClick={requestKick}>
            <UserX />
            Kick member
          </ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}
