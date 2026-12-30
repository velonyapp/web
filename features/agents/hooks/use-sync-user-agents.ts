"use client"

import { useDbClient } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { userAgentsCollection } from "@/collections/user-agents"
import { useMe } from "@/hooks/use-me"
import { lookupUserAgents } from "@/services/lookup-user-agents"

export function useSyncUserAgents(ids: string[]) {
  const { data: me } = useMe()
  const client = useDbClient()
  const collection = client.collection(userAgentsCollection)

  const agentIds = [...new Set(ids.filter(Boolean))].sort()

  const { data, ...query } = useQuery({
    queryKey: ["user-agents", "sync", agentIds],
    enabled: agentIds.length > 0,
    queryFn: async () => {
      const existingIds = new Set(
        Array.from(collection.values(), (ua) => ua.agentId)
      )

      const missingIds = agentIds.filter((id) => !existingIds.has(id))

      if (missingIds.length > 0) {
        collection.utils.applyPatches(
          missingIds.map((agentId) => ({
            type: "update",
            value: {
              id: `agent-${agentId}`,
              userId: me.id,
              agentId,
              state: "pending",
              createTime: new Date(0),
              updateTime: new Date(0),
            },
          }))
        )

        try {
          const userAgents = await lookupUserAgents(missingIds)

          const patches = missingIds.flatMap((agentId) => {
            const found = userAgents.get(agentId)
            const placeholderKey = `agent-${agentId}`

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
                  userId: me.id,
                  agentId,
                  state: "missing" as const,
                  createTime: new Date(0),
                  updateTime: new Date(0),
                },
              },
            ]
          })

          if (patches.length > 0) {
            collection.utils.applyPatches(patches)
          }
        } catch (error) {
          const rollbackPatches = missingIds
            .map((agentId) => `agent-${agentId}`)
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
