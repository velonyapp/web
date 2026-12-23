"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { messagesCollection } from "@/collections/messages"
import { deleteMessage } from "@/services/delete-message"
import type { Message } from "@/types/message"

export function useDeleteMessage() {
  const client = useDbClient()
  const collection = client.collection(messagesCollection)

  return useMutation({
    mutationKey: ["messages", "delete"],
    retry: false,
    mutationFn: async (message: Message) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: {
            ...message,
            state: "deleting",
          },
        },
      ])

      try {
        await deleteMessage(message.conversationId, message.id)

        collection.utils.applyPatches([
          {
            type: "delete",
            key: message.id,
          },
        ])
      } catch (error) {
        collection.utils.applyPatches([
          {
            type: "update",
            value: message,
          },
        ])

        throw error
      }
    },
  })
}
