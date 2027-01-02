"use client"

import { MessagesSquare } from "lucide-react"

import { NewConversationButton } from "@/features/conversations/components/new-conversation-button"

export function ConversationSidebarMenuEmpty() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
      <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
        <MessagesSquare className="size-4" />
      </div>
      <div className="max-w-52 space-y-0.5">
        <p className="text-xs font-medium text-foreground">
          No conversations yet
        </p>
        <p className="text-[0.6875rem] text-muted-foreground">
          Start a conversation and it will show up here.
        </p>
      </div>
      <NewConversationButton variant="empty" />
    </div>
  )
}
