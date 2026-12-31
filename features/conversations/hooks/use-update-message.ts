"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { messagesCollection } from "@/collections/messages"
import { updateMessage } from "@/services/update-message"
import type { Message } from "@/types/message"

type UpdateMessageVariables = {
  message: Message
  content: string
}

export function useUpdateMessage() {
  const client = useDbClient()
  const collection = client.collection(messagesCollection)

  return useMutation({
    mutationKey: ["messages", "update"],
    retry: false,
    mutationFn: async ({ message, content }: UpdateMessageVariables) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: {
            ...message,
            content,
            state: "updating",
          },
        },
      ])

      try {
        const updated = await updateMessage(
          message.conversationId,
          message.id,
          content
        )

        collection.utils.applyPatches([
          {
            type: "update",
            value: {
              ...updated,
              state: "ready",
            },
          },
        ])

        return updated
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
