"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { electConversationUser } from "@/services/elect-conversation-user"
import type { ConversationUser } from "@/types/conversation-user"

type ElectConversationUserVariables = {
  actor: ConversationUser
  target: ConversationUser
}

export function useElectConversationUser() {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  return useMutation({
    mutationKey: ["conversation-users", "elect"],
    retry: false,
    mutationFn: async ({ actor, target }: ElectConversationUserVariables) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: {
            ...actor,
            role: "admin",
          },
        },
        {
          type: "update",
          value: {
            ...target,
            role: "owner",
          },
        },
      ])

      try {
        const updated = await electConversationUser(
          target.conversationId,
          target.id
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
            value: actor,
          },
          {
            type: "update",
            value: target,
          },
        ])

        throw error
      }
    },
  })
}
