"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { conversationUsersCollection } from "@/collections/conversation-users"

export function useConversationUser(conversationId: string, userId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ conversationUser: conversationUsersCollection })
        .where(({ conversationUser }) =>
          eq(conversationUser.conversationId, conversationId)
        )
        .where(({ conversationUser }) => eq(conversationUser.userId, userId))
        .findOne(),
  })
}
