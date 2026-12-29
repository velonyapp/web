"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { agentsCollection } from "@/collections/agents"
import { createAgent, type CreateAgentInput } from "@/services/create-agent"

export function useCreateAgent() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const client = useDbClient()
  const collection = client.collection(agentsCollection)

  return useMutation({
    mutationKey: ["agents", "create"],
    retry: false,
    mutationFn: (input: CreateAgentInput) => createAgent(input),
    onSuccess: (agent) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: agent,
        },
      ])

      void queryClient.invalidateQueries({
        queryKey: ["user-agents", "list"],
      })

      router.push(`/a/${agent.id}`)
    },
  })
}
