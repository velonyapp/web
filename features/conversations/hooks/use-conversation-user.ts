"use client"

import { and, eq, useLiveQuery } from "@tanstack/react-db"

import { conversationUsersCollection } from "@/collections/conversation-users"

export function useConversationUser(conversationId: string, userId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ member: conversationUsersCollection })
        .where(({ member }) =>
          and(
            eq(member.conversationId, conversationId),
            eq(member.userId, userId)
          )
        )
        .findOne(),
  })
}
