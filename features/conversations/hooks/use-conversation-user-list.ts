"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { conversationUsersCollection } from "@/collections/conversation-users"

export function useConversationUserList(conversationId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ conversationUser: conversationUsersCollection })
        .where(({ conversationUser }) =>
          eq(conversationUser.conversationId, conversationId)
        )
        .where(({ conversationUser }) => eq(conversationUser.state, "ready"))
        .orderBy(
          ({ conversationUser }) => eq(conversationUser.role, "owner"),
          "desc"
        )
        .orderBy(
          ({ conversationUser }) => eq(conversationUser.role, "admin"),
          "desc"
        )
        .orderBy(({ conversationUser }) => conversationUser.updateTime, "asc")
        .orderBy(({ conversationUser }) => conversationUser.id, "asc"),
  })
}
