"use client"

import * as React from "react"
import { Check, Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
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
  const [copied, setCopied] = React.useState(false)
  const { canAct, canEdit, canDelete, copy, startEditing, remove } =
    useConversationMessageActions()

  if (!canAct) {
    return null
  }

  function handleCopy() {
    void copy().then((ok) => {
      if (!ok) return
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-0.5 self-end pb-0.5 transition-opacity duration-150",
        menuOpen
          ? "opacity-100"
          : "pointer-events-none opacity-0 group-has-[:focus-visible]/message:pointer-events-auto group-has-[:focus-visible]/message:opacity-100 group-hover/message:pointer-events-auto group-hover/message:opacity-100"
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label="Copy message"
        className="cursor-pointer text-muted-foreground hover:text-foreground"
        onClick={handleCopy}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </Button>

      {canEdit && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Edit message"
          className="cursor-pointer text-muted-foreground hover:text-foreground"
          onClick={startEditing}
        >
          <Pencil className="size-3.5" />
        </Button>
      )}

      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="More message actions"
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            />
          }
        >
          <MoreHorizontal className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="bottom">
          <DropdownMenuItem className="cursor-pointer" onClick={handleCopy}>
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
