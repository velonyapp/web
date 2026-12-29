"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { userAgentsCollection } from "@/collections/user-agents"
import { deleteUserAgent } from "@/services/delete-user-agent"

export function useDeleteUserAgent() {
  const queryClient = useQueryClient()
  const client = useDbClient()
  const collection = client.collection(userAgentsCollection)

  return useMutation({
    mutationKey: ["user-agents", "delete"],
    retry: false,
    mutationFn: async (userAgentId: string) => {
      const existing = collection.get(userAgentId)
      const placeholderKey = existing ? `agent-${existing.agentId}` : null

      collection.utils.applyPatches([
        ...(collection.has(userAgentId)
          ? [{ type: "delete" as const, key: userAgentId }]
          : []),
        ...(existing && placeholderKey
          ? [
              {
                type: "update" as const,
                value: {
                  ...existing,
                  id: placeholderKey,
                  state: "missing" as const,
                },
              },
            ]
          : []),
      ])

      try {
        await deleteUserAgent(userAgentId)

        void queryClient.invalidateQueries({
          queryKey: ["user-agents", "list"],
        })
      } catch (error) {
        if (existing) {
          collection.utils.applyPatches([
            ...(placeholderKey && collection.has(placeholderKey)
              ? [{ type: "delete" as const, key: placeholderKey }]
              : []),
            {
              type: "update",
              value: existing,
            },
          ])
        }

        throw error
      }
    },
  })
}
