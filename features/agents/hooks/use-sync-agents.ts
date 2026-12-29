"use client"

import { useQuery } from "@tanstack/react-query"
import { useDbClient } from "@tanstack/react-db"

import { agentsCollection } from "@/collections/agents"
import { lookupAgents } from "@/services/lookup-agents"

export function useSyncAgents(ids: string[]) {
  const client = useDbClient()
  const collection = client.collection(agentsCollection)

  const agentIds = [...new Set(ids)].sort()

  const { data, ...query } = useQuery({
    queryKey: ["agents", "sync", agentIds],
    queryFn: async () => {
      const missingIds = agentIds.filter((id) => !collection.has(id))

      if (missingIds.length > 0) {
        collection.utils.applyPatches(
          missingIds.map((id) => ({
            type: "update",
            value: {
              id,
              userId: "",
              alias: "",
              description: "",
              internalSystemPrompt: null,
              internalSystemPromptVisibility: "PRIVATE" as const,
              externalSystemPrompt: null,
              externalSystemPromptVisibility: "PRIVATE" as const,
              avatarUrl: null,
              createTime: new Date(0),
              updateTime: new Date(0),
              state: "pending" as const,
            },
          }))
        )

        try {
          const agents = await lookupAgents(missingIds)

          collection.utils.applyPatches(
            Array.from(agents.values(), (value) => ({
              type: "update",
              value,
            }))
          )
        } catch (error) {
          collection.utils.applyPatches(
            missingIds.map((id) => ({
              type: "delete",
              key: id,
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
