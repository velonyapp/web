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
import { isCoarsePointer } from "@/lib/device"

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
    <ContextMenu
      onOpenChange={(open) => {
        if (open && isCoarsePointer()) {
          navigator.vibrate?.(10)
        }
      }}
    >
      <ContextMenuTrigger
        render={children}
        className="pointer-fine:select-text pointer-coarse:[-webkit-tap-highlight-color:transparent] pointer-coarse:[-webkit-touch-callout:none]"
      />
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
