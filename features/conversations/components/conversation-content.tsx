import * as React from "react"
import { cn } from "cn"

import { ConversationMessageScroller } from "@/features/conversations/components/conversation-message-scroller"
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
      <ConversationMessageScroller conversationId={conversationId} />
      <ConversationMessageInput
        key={conversationId}
        conversationId={conversationId}
        className="m-3 mt-0"
      />
    </div>
  )
}
