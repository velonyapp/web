"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { conversationUserPlaceholderKey } from "@/features/conversations/hooks/use-sync-conversation-users"
import { kickConversationUser } from "@/services/kick-conversation-user"
import type { ConversationUser } from "@/types/conversation-user"

export function useKickConversationUser() {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  return useMutation({
    mutationKey: ["conversation-users", "kick"],
    retry: false,
    mutationFn: async (conversationUser: ConversationUser) => {
      const placeholderKey = conversationUserPlaceholderKey(
        conversationUser.conversationId,
        conversationUser.userId
      )

      collection.utils.applyPatches([
        {
          type: "delete",
          key: conversationUser.id,
        },
        {
          type: "update",
          value: {
            ...conversationUser,
            id: placeholderKey,
            state: "missing",
          },
        },
      ])

      try {
        await kickConversationUser(
          conversationUser.conversationId,
          conversationUser.id
        )
      } catch (error) {
        collection.utils.applyPatches([
          ...(collection.has(placeholderKey)
            ? [{ type: "delete" as const, key: placeholderKey }]
            : []),
          {
            type: "update",
            value: conversationUser,
          },
        ])

        throw error
      }
    },
  })
}
