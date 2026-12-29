"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { userAgentsCollection } from "@/collections/user-agents"
import { useMe } from "@/hooks/use-me"
import { createUserAgent } from "@/services/create-user-agent"

export function useCreateUserAgent() {
  const { data: me } = useMe()
  const queryClient = useQueryClient()
  const client = useDbClient()
  const collection = client.collection(userAgentsCollection)

  return useMutation({
    mutationKey: ["user-agents", "create"],
    retry: false,
    mutationFn: async (agentId: string) => {
      const placeholderKey = `agent-${agentId}`
      const previousPlaceholder = collection.get(placeholderKey)
      const optimisticId = `optimistic-agent-${agentId}-${crypto.randomUUID()}`
      const now = new Date()

      collection.utils.applyPatches([
        ...(previousPlaceholder
          ? [{ type: "delete" as const, key: placeholderKey }]
          : []),
        {
          type: "insert",
          value: {
            id: optimisticId,
            userId: me.id,
            agentId,
            state: "ready",
            createTime: now,
            updateTime: now,
          },
        },
      ])

      try {
        const userAgent = await createUserAgent(agentId)

        collection.utils.applyPatches([
          ...(collection.has(optimisticId)
            ? [{ type: "delete" as const, key: optimisticId }]
            : []),
          ...(collection.has(placeholderKey)
            ? [{ type: "delete" as const, key: placeholderKey }]
            : []),
          {
            type: "update",
            value: userAgent,
          },
        ])

        void queryClient.invalidateQueries({
          queryKey: ["user-agents", "list"],
        })

        return userAgent
      } catch (error) {
        collection.utils.applyPatches([
          ...(collection.has(optimisticId)
            ? [{ type: "delete" as const, key: optimisticId }]
            : []),
          {
            type: "update",
            value: previousPlaceholder ?? {
              id: placeholderKey,
              userId: me.id,
              agentId,
              state: "missing",
              createTime: new Date(0),
              updateTime: new Date(0),
            },
          },
        ])

        throw error
      }
    },
  })
}
