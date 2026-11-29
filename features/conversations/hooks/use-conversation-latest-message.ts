"use client"

import { eq, not, useLiveQuery } from "@tanstack/react-db"
import type { Ref } from "@tanstack/db"

import { messagesCollection } from "@/features/conversations/collections/messages"
import type { Message } from "@/features/conversations/types/message"

export function useConversationLatestMessage(conversationId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ message: messagesCollection })
        .where(({ message }) => eq(message.conversationId, conversationId))
        .where(({ message }) => not(eq(message.state, "missing")))
        .orderBy(
          ({ message }) => (message as Ref<Message>).createTime,
          "desc"
        )
        .orderBy(({ message }) => message.id, "desc")
        .select(({ message }) => message as Ref<Message>)
        .limit(1)
        .findOne(),
  })
}
