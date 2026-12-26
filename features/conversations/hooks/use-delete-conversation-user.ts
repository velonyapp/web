"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { deleteConversationUser } from "@/services/delete-conversation-user"
import type { ConversationUser } from "@/types/conversation-user"

export function useDeleteConversationUser() {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  return useMutation({
    mutationKey: ["conversation-users", "delete"],
    retry: false,
    mutationFn: async (conversationUser: ConversationUser) => {
      collection.utils.applyPatches([
        {
          type: "delete",
          key: conversationUser.id,
        },
      ])

      try {
        await deleteConversationUser(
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
