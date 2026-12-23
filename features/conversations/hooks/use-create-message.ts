"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { createMessage } from "@/services/create-message"
import { messagesCollection } from "@/collections/messages"
import { useMe } from "@/hooks/use-me"

export function useCreateMessage(conversationId: string) {
  const { data: me } = useMe()
  const client = useDbClient()
  const collection = client.collection(messagesCollection)

  return useMutation({
    mutationKey: ["conversations", conversationId, "messages", "create"],
    retry: false,
    mutationFn: async (content: string) => {
      const id = crypto.randomUUID()
      const now = new Date()

      collection.utils.applyPatches([
        {
          type: "insert",
          value: {
            id,
            conversationId,
            userId: me.id,
            content,
            state: "creating",
            createTime: now,
            updateTime: now,
          },
        },
      ])

      try {
        const message = await createMessage(conversationId, id, content)

        collection.utils.applyPatches([
          {
            type: "update",
            value: {
              ...message,
              state: "ready",
            },
          },
        ])
      } catch (error) {
        collection.utils.applyPatches([
          {
            type: "delete",
            key: id,
          },
        ])

        throw error
      }
    },
  })
}
