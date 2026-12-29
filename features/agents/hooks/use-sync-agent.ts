"use client"

import { useQuery } from "@tanstack/react-query"
import { useDbClient } from "@tanstack/react-db"

import { agentsCollection } from "@/collections/agents"
import { getAgent } from "@/services/get-agent"

export function useSyncAgent(id: string) {
  const client = useDbClient()
  const collection = client.collection(agentsCollection)

  const { data, ...query } = useQuery({
    queryKey: ["agents", id],
    queryFn: async () => {
      const existing = collection.get(id)

      if (!existing) {
        collection.utils.applyPatches([
          {
            type: "update",
            value: {
              id,
              userId: "",
              alias: "",
              description: "",
              internalSystemPrompt: null,
              internalSystemPromptVisibility: "PRIVATE",
              externalSystemPrompt: null,
              externalSystemPromptVisibility: "PRIVATE",
              avatarUrl: null,
              createTime: new Date(0),
              updateTime: new Date(0),
              state: "pending",
            },
          },
        ])
      }

      try {
        const agent = await getAgent(id)

        collection.utils.applyPatches([
          {
            type: "update",
            value: agent,
          },
        ])
      } catch (error) {
        if (!existing) {
          collection.utils.applyPatches([
            {
              type: "delete",
              key: id,
            },
          ])
        }

        throw error
      }

      return null
    },
  })

  return query
}
