"use client"

import * as React from "react"
import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useConversationMessageActions } from "@/features/conversations/components/conversation-message-actions-provider"

export function ConversationMessageActions() {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const { canAct, canEdit, canDelete, copy, startEditing, remove } =
    useConversationMessageActions()

  if (!canAct) {
    return null
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center self-center transition-opacity duration-150",
        menuOpen
          ? "opacity-100"
          : "pointer-events-none opacity-0 group-has-[:focus-visible]/message:pointer-events-auto group-has-[:focus-visible]/message:opacity-100 group-hover/message:pointer-events-auto group-hover/message:opacity-100"
      )}
    >
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Message actions"
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            />
          }
        >
          <MoreHorizontal className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="bottom">
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              void copy()
            }}
          >
            <Copy />
            Copy
          </DropdownMenuItem>
          {canEdit && (
            <DropdownMenuItem className="cursor-pointer" onClick={startEditing}>
              <Pencil />
              Edit
            </DropdownMenuItem>
          )}
          {canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                className="cursor-pointer"
                onClick={remove}
              >
                <Trash2 />
                Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
