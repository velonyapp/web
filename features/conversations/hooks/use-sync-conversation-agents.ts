"use client"

import { useDbClient } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { conversationAgentsCollection } from "@/collections/conversation-agents"
import { lookupConversationAgents } from "@/services/lookup-conversation-agents"

export function conversationAgentPlaceholderKey(
  conversationId: string,
  agentId: string
) {
  return `agent-${conversationId}-${agentId}`
}

export function useSyncConversationAgents(
  conversationId: string,
  ids: string[]
) {
  const client = useDbClient()
  const collection = client.collection(conversationAgentsCollection)

  const agentIds = [...new Set(ids.filter(Boolean))].sort()

  const { data, ...query } = useQuery({
    queryKey: ["conversations", conversationId, "agents", "sync", agentIds],
    enabled: Boolean(conversationId) && agentIds.length > 0,
    queryFn: async () => {
      const existingIds = new Set(
        Array.from(collection.values())
          .filter((ca) => ca.conversationId === conversationId)
          .map((ca) => ca.agentId)
      )

      const missingIds = agentIds.filter((id) => !existingIds.has(id))

      if (missingIds.length > 0) {
        collection.utils.applyPatches(
          missingIds.map((agentId) => ({
            type: "update",
            value: {
              id: conversationAgentPlaceholderKey(conversationId, agentId),
              conversationId,
              agentId,
              state: "pending",
              createTime: new Date(0),
            },
          }))
        )

        try {
          const conversationAgents = await lookupConversationAgents(
            conversationId,
            missingIds
          )

          const patches = missingIds.flatMap((agentId) => {
            const found = conversationAgents.get(agentId)
            const placeholderKey = conversationAgentPlaceholderKey(
              conversationId,
              agentId
            )

            if (found) {
              return [
                ...(collection.has(placeholderKey)
                  ? [{ type: "delete" as const, key: placeholderKey }]
                  : []),
                { type: "update" as const, value: found },
              ]
            }

            if (!collection.has(placeholderKey)) {
              return []
            }

            return [
              {
                type: "update" as const,
                value: {
                  id: placeholderKey,
                  conversationId,
                  agentId,
                  state: "missing" as const,
                  createTime: new Date(0),
                },
              },
            ]
          })

          if (patches.length > 0) {
            collection.utils.applyPatches(patches)
          }
        } catch (error) {
          const rollbackPatches = missingIds
            .map((agentId) =>
              conversationAgentPlaceholderKey(conversationId, agentId)
            )
            .filter((key) => collection.has(key))
            .map((key) => ({
              type: "delete" as const,
              key,
            }))

          if (rollbackPatches.length > 0) {
            collection.utils.applyPatches(rollbackPatches)
          }

          throw error
        }
      }

      return null
    },
  })

  return query
}
