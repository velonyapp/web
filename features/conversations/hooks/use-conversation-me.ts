"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { useMe } from "@/hooks/use-me"

export function useConversationMe(conversationId: string) {
  const { data: me } = useMe()

  return useLiveQuery({
    query: (q) =>
      q
        .from({ conversationUser: conversationUsersCollection })
        .where(({ conversationUser }) =>
          eq(conversationUser.conversationId, conversationId)
        )
        .where(({ conversationUser }) => eq(conversationUser.userId, me.id))
        .findOne(),
  })
}
