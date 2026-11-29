"use client"

import { useQuery } from "@tanstack/react-query"
import { useDbClient } from "@tanstack/react-db"

import { getConversation } from "@/features/conversations/api/get-conversation"
import { conversationsCollection } from "@/features/conversations/collections/conversations"

export function useSyncConversation(id: string) {
  const client = useDbClient()
  const collection = client.collection(conversationsCollection)

  const { data, ...query } = useQuery({
    queryKey: ["conversations", id],
    queryFn: async () => {
      if (!collection.has(id)) {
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
        } catch (error) {
          collection.utils.applyPatches([
            {
              type: "delete",
              key: id,
            },
          ])

          throw error
        }
      }

      return null
    },
  })

  return query
}
