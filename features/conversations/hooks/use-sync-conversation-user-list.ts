"use client"

import { useDbClient } from "@tanstack/react-db"
import { useInfiniteQuery } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { conversationUserPlaceholderKey } from "@/features/conversations/hooks/use-sync-conversation-users"
import { listConversationUsers } from "@/services/list-conversation-users"

export function useSyncConversationUserList(conversationId: string) {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)

  const { data, ...query } = useInfiniteQuery({
    queryKey: ["conversations", conversationId, "users"],
    initialPageParam: "",
    queryFn: async ({ pageParam }) => {
      const page = await listConversationUsers(conversationId, {
        pageToken: pageParam,
      })

      collection.utils.applyPatches(
        page.conversationUsers.flatMap((value) => {
          const placeholderKey = conversationUserPlaceholderKey(
            value.conversationId,
            value.userId
          )
          return [
            ...(collection.has(placeholderKey)
              ? [{ type: "delete" as const, key: placeholderKey }]
              : []),
            { type: "update" as const, value },
          ]
        })
      )

      return { nextPageToken: page.nextPageToken }
    },
    getNextPageParam: (lastPage) => lastPage.nextPageToken || undefined,
  })

  return query
}
