"use client"

import { eq, like, not, or, useLiveQuery } from "@tanstack/react-db"

import { messagesCollection } from "@/collections/messages"

export function useConversationLatestMessage(conversationId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ message: messagesCollection })
        .where(({ message }) => eq(message.conversationId, conversationId))
        .where(({ message }) =>
          or(not(eq(message.state, "missing")), like(message.id, "latest-%"))
        )
        .orderBy(({ message }) => message.createTime, "desc")
        .orderBy(({ message }) => message.id, "desc")
        .select(({ message }) => message)
        .findOne(),
  })
}
