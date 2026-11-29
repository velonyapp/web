"use client"

import { eq, like, not, or, useLiveQuery } from "@tanstack/react-db"
import type { Ref } from "@tanstack/db"

import { messagesCollection } from "@/collections/messages"
import type { Message } from "@/types/message"

export function useConversationLatestMessage(conversationId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ message: messagesCollection })
        .where(({ message }) => eq(message.conversationId, conversationId))
        .where(({ message }) =>
          or(not(eq(message.state, "missing")), like(message.id, "latest-%"))
        )
        .orderBy(({ message }) => (message as Ref<Message>).createTime, "desc")
        .orderBy(({ message }) => message.id, "desc")
        .select(({ message }) => message as Ref<Message>)
        .limit(1)
        .findOne(),
  })
}
