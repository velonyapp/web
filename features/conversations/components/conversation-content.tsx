import { ConversationMessageList } from "@/features/conversations/components/conversation-message-list"
import { ConversationMessageInput } from "@/features/conversations/components/conversation-message-input"

type ConversationContentProps = {
  conversationId: string
}

export function ConversationContent({
  conversationId,
}: ConversationContentProps) {
  return (
    <>
      <ConversationMessageList conversationId={conversationId} />
      <ConversationMessageInput
        key={conversationId}
        conversationId={conversationId}
      />
    </>
  )
}
