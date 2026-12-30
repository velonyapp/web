"use client"

import { useDbClient } from "@tanstack/react-db"
import { useInfiniteQuery } from "@tanstack/react-query"

import { conversationAgentsCollection } from "@/collections/conversation-agents"
import { conversationAgentPlaceholderKey } from "@/features/conversations/hooks/use-sync-conversation-agents"
import { listConversationAgents } from "@/services/list-conversation-agents"

export function useSyncConversationAgentList(conversationId: string) {
  const client = useDbClient()
  const collection = client.collection(conversationAgentsCollection)

  const { data, ...query } = useInfiniteQuery({
    queryKey: ["conversations", conversationId, "agents"],
    initialPageParam: "",
    queryFn: async ({ pageParam }) => {
      const page = await listConversationAgents(conversationId, {
        pageToken: pageParam,
      })

      collection.utils.applyPatches(
        page.conversationAgents.flatMap((value) => {
          const placeholderKey = conversationAgentPlaceholderKey(
            value.conversationId,
            value.agentId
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
