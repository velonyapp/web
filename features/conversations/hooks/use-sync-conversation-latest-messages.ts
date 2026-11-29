"use client"

import { useQuery } from "@tanstack/react-query"
import { useDbClient } from "@tanstack/react-db"

import { lookupConversationLatestMessages } from "@/features/conversations/api/lookup-conversation-latest-messages"
import { conversationsCollection } from "@/features/conversations/collections/conversations"
import { messagesCollection } from "@/features/conversations/collections/messages"

export function useSyncConversationLatestMessages(ids: string[]) {
  const client = useDbClient()
  const collection = client.collection(messagesCollection)
  const conversationCollection = client.collection(conversationsCollection)

  const conversationIds = [...new Set(ids)].sort()

  const { data, ...query } = useQuery({
    queryKey: ["conversations", "latest-messages", conversationIds],
    queryFn: async () => {
      if (conversationIds.length > 0) {
        collection.utils.applyPatches(
          conversationIds.map((id) => ({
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
          const messages =
            await lookupConversationLatestMessages(conversationIds)

          collection.utils.applyPatches(
            Array.from(messages.values(), (value) => ({
              type: "update",
              value,
            }))
          )
        } finally {
          collection.utils.applyPatches(
            conversationIds.map((id) => ({
              type: "delete",
              key: `latest-${id}`,
            }))
          )
        }
      }

      return null
    },
  })

  return query
}
