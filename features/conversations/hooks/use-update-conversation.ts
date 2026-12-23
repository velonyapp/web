"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationsCollection } from "@/collections/conversations"
import {
  updateConversation,
  type UpdateConversationInput,
} from "@/services/update-conversation"
import type { Conversation } from "@/types/conversation"

type UpdateConversationVariables = UpdateConversationInput & {
  conversation: Conversation
}

export function useUpdateConversation() {
  const client = useDbClient()
  const collection = client.collection(conversationsCollection)

  return useMutation({
    mutationKey: ["conversations", "update"],
    retry: false,
    mutationFn: async ({
      conversation,
      title,
      description,
    }: UpdateConversationVariables) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: {
            ...conversation,
            ...(title !== undefined && { title }),
            ...(description !== undefined && { description }),
          },
        },
      ])

      try {
        const updated = await updateConversation(conversation.id, {
          title,
          description,
        })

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
            value: conversation,
          },
        ])

        throw error
      }
    },
  })
}
