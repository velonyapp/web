"use client"

import { useQuery } from "@tanstack/react-query"
import { useDbClient } from "@tanstack/react-db"

import { lookupConversationLatestMessages } from "@/services/lookup-conversation-latest-messages"
import { conversationsCollection } from "@/collections/conversations"
import { messagesCollection } from "@/collections/messages"

export function useSyncConversationLatestMessages(ids: string[]) {
  const client = useDbClient()
  const collection = client.collection(messagesCollection)
  const conversationCollection = client.collection(conversationsCollection)

  const conversationIds = [...new Set(ids)].sort()

  const { data, ...query } = useQuery({
    queryKey: ["conversations", "latest-messages", conversationIds],
    queryFn: async () => {
      const existingIds = new Set(
        Array.from(collection.values())
          .filter(
            (message) =>
              message.state !== "missing" || message.id.startsWith("latest-")
          )
          .map((message) => message.conversationId)
      )

      const missingIds = conversationIds.filter((id) => !existingIds.has(id))

      if (missingIds.length > 0) {
        collection.utils.applyPatches(
          missingIds.map((id) => ({
            type: "update",
            value: {
              id: `latest-${id}`,
              conversationId: id,
              userId: null,
              content: "",
              state: "pending",
              createTime: conversationCollection.get(id)!.createTime,
              updateTime: new Date(0),
            },
          }))
        )

        try {
          const messages = await lookupConversationLatestMessages(missingIds)

          collection.utils.applyPatches([
            ...Array.from(messages.values(), (value) => ({
              type: "update" as const,
              value,
            })),
            ...missingIds.map((id) =>
              messages.has(id)
                ? {
                    type: "delete" as const,
                    key: `latest-${id}`,
                  }
                : {
                    type: "update" as const,
                    value: {
                      id: `latest-${id}`,
                      conversationId: id,
                      userId: null,
                      content: "",
                      state: "missing" as const,
                      createTime: conversationCollection.get(id)!.createTime,
                      updateTime: new Date(0),
                    },
                  }
            ),
          ])
        } catch (error) {
          collection.utils.applyPatches(
            missingIds.map((id) => ({
              type: "delete",
              key: `latest-${id}`,
            }))
          )

          throw error
        }
      }

      return null
    },
  })

  return query
}
