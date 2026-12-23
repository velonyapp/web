"use client"

import { useDbClient } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { useMe } from "@/hooks/use-me"
import { getConversationUser } from "@/services/get-conversation-user"

export function useSyncConversationMe(conversationId: string) {
  const { data: me } = useMe()
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  return useQuery({
    queryKey: ["conversations", conversationId, "me"],
    queryFn: async () => {
      const exists = Array.from(collection.values()).some(
        (cu) =>
          cu.conversationId === conversationId &&
          cu.userId === me.id &&
          cu.state === "ready"
      )

      if (!exists) {
        const placeholderKey = `me-${conversationId}`

        collection.utils.applyPatches([
          {
            type: "update",
            value: {
              id: placeholderKey,
              conversationId,
              userId: me.id,
              role: "member",
              state: "pending",
              createTime: new Date(0),
              updateTime: new Date(0),
            },
          },
        ])

        try {
          const conversationUser = await getConversationUser(
            conversationId,
            "me"
          )

          if (conversationUser.state === "missing") {
            collection.utils.applyPatches([
              {
                type: "update",
                value: {
                  ...conversationUser,
                  id: placeholderKey,
                  userId: me.id,
                },
              },
            ])
          } else {
            collection.utils.applyPatches([
              {
                type: "delete",
                key: placeholderKey,
              },
              {
                type: "update",
                value: conversationUser,
              },
            ])
          }
        } catch (error) {
          collection.utils.applyPatches([
            {
              type: "delete",
              key: placeholderKey,
            },
          ])

          throw error
        }
      }

      return null
    },
  })
}
