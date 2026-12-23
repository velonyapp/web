"use client"

import * as React from "react"
import { Copy, Pencil, Trash2 } from "lucide-react"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { useConversationMessageActions } from "@/features/conversations/components/conversation-message-actions-provider"

type ConversationMessageContextMenuProps = {
  children: React.ReactElement
}

export function ConversationMessageContextMenu({
  children,
}: ConversationMessageContextMenuProps) {
  const { canAct, canEdit, canDelete, copy, startEditing, remove } =
    useConversationMessageActions()

  if (!canAct) {
    return <>{children}</>
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger render={children} className="select-text" />
      <ContextMenuContent>
        <ContextMenuItem
          onClick={() => {
            void copy()
          }}
        >
          <Copy />
          Copy
        </ContextMenuItem>
        {canEdit && (
          <ContextMenuItem onClick={startEditing}>
            <Pencil />
            Edit
          </ContextMenuItem>
        )}
        {canDelete && (
          <>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive" onClick={remove}>
              <Trash2 />
              Delete
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}
