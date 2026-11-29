"use client"

import { eq, useDbClient, useLiveQuery } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { conversationsCollection } from "@/collections/conversations"
import { getConversation } from "@/services/get-conversation"

export function useConversationDetails(id: string) {
  const client = useDbClient()
  const collection = client.collection(conversationsCollection)

  const sync = useQuery({
    queryKey: ["conversations", id],
    queryFn: async () => {
      const existing = collection.get(id)
      if (existing) return existing

      collection.utils.applyPatches([
        {
          type: "update",
          value: {
            id,
            title: "",
            description: "",
            avatarUrl: null,
            createTime: new Date(0),
            updateTime: new Date(0),
            state: "pending",
          },
        },
      ])

      try {
        const conversation = await getConversation(id)

        collection.utils.applyPatches([
          {
            type: "update",
            value: conversation,
          },
        ])
        return conversation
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

  const query = useLiveQuery({
    query: (q) =>
      q
        .from({ conversation: conversationsCollection })
        .where(({ conversation }) => eq(conversation.id, id))
        .findOne(),
  })

  return { sync, query }
}
