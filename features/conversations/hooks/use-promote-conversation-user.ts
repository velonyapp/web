"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { promoteConversationUser } from "@/services/promote-conversation-user"
import type { ConversationUser } from "@/types/conversation-user"

export function usePromoteConversationUser() {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  return useMutation({
    mutationKey: ["conversation-users", "promote"],
    retry: false,
    mutationFn: async (conversationUser: ConversationUser) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: {
            ...conversationUser,
            role: "admin",
          },
        },
      ])

      try {
        const updated = await promoteConversationUser(
          conversationUser.conversationId,
          conversationUser.id
        )

        collection.utils.applyPatches([
          {
            type: "update",
            value: updated,
          },
        ])

        return updated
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
