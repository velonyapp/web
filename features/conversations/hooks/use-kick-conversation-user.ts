"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { kickConversationUser } from "@/services/kick-conversation-user"
import type { ConversationUser } from "@/types/conversation-user"

export function useKickConversationUser() {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  return useMutation({
    mutationKey: ["conversation-users", "kick"],
    retry: false,
    mutationFn: async (conversationUser: ConversationUser) => {
      collection.utils.applyPatches([
        {
          type: "delete",
          key: conversationUser.id,
        },
      ])

      try {
        await kickConversationUser(
          conversationUser.conversationId,
          conversationUser.id
        )
      } catch (error) {
        collection.utils.applyPatches([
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
