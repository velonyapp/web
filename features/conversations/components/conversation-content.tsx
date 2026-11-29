import * as React from "react"
import { cn } from "cn"

import { ConversationMessageList } from "@/features/conversations/components/conversation-message-list"
import { ConversationMessageInput } from "@/features/conversations/components/conversation-message-input"

type ConversationContentProps = React.ComponentProps<"div"> & {
  conversationId: string
}

export function ConversationContent({
  conversationId,
  className,
  ...props
}: ConversationContentProps) {
  return (
    <div
      className={cn(
        "flex min-h-0 min-w-0 flex-1 flex-col justify-between",
        className
      )}
      {...props}
    >
      <ConversationMessageList conversationId={conversationId} />
      <ConversationMessageInput
        key={conversationId}
        conversationId={conversationId}
      />
    </div>
  )
}
