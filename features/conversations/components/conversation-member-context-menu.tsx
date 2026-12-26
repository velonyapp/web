"use client"

import * as React from "react"
import { ShieldMinus, ShieldPlus, UserMinus } from "lucide-react"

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
    canPromote,
    canDemote,
    canKick,
    promote,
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
        {canPromote && (
          <ContextMenuItem onClick={promote}>
            <ShieldPlus />
            Make admin
          </ContextMenuItem>
        )}
        {canDemote && (
          <ContextMenuItem onClick={demote}>
            <ShieldMinus />
            Dismiss admin
          </ContextMenuItem>
        )}
        {(canPromote || canDemote) && canKick && <ContextMenuSeparator />}
        {canKick && (
          <ContextMenuItem variant="destructive" onClick={requestKick}>
            <UserMinus />
            Remove
          </ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}
