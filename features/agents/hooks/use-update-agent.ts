"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { agentsCollection } from "@/collections/agents"
import { updateAgent, type UpdateAgentInput } from "@/services/update-agent"

type UpdateAgentVariables = UpdateAgentInput & {
  agentId: string
}

export function useUpdateAgent() {
  const client = useDbClient()
  const collection = client.collection(agentsCollection)

  return useMutation({
    mutationKey: ["agents", "update"],
    retry: false,
    mutationFn: async ({ agentId, ...input }: UpdateAgentVariables) => {
      const updated = await updateAgent(agentId, input)

      collection.utils.applyPatches([
        {
          type: "update",
          value: updated,
        },
      ])

      return updated
    },
  })
}
