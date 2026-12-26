"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { demoteConversationUser } from "@/services/demote-conversation-user"
import type { ConversationUser } from "@/types/conversation-user"

export function useDemoteConversationUser() {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  return useMutation({
    mutationKey: ["conversation-users", "demote"],
    retry: false,
    mutationFn: async (conversationUser: ConversationUser) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: {
            ...conversationUser,
            role: "member",
          },
        },
      ])

      try {
        const updated = await demoteConversationUser(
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
