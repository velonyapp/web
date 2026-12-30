"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { agentsCollection } from "@/collections/agents"
import { conversationAgentsCollection } from "@/collections/conversation-agents"
import { userAgentsCollection } from "@/collections/user-agents"
import { deleteAgent } from "@/services/delete-agent"

export function useDeleteAgent() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const client = useDbClient()
  const agentCol = client.collection(agentsCollection)
  const userAgentCol = client.collection(userAgentsCollection)
  const conversationAgentCol = client.collection(conversationAgentsCollection)

  return useMutation({
    mutationKey: ["agents", "delete"],
    retry: false,
    mutationFn: (agentId: string) => deleteAgent(agentId),
    onSuccess: (_data, agentId) => {
      agentCol.utils.applyPatches([
        {
          type: "delete",
          key: agentId,
        },
      ])

      const matchingUserAgentIds: string[] = []
      for (const item of userAgentCol.values()) {
        if (item.agentId === agentId) {
          matchingUserAgentIds.push(item.id)
        }
      }
      if (matchingUserAgentIds.length > 0) {
        userAgentCol.utils.applyPatches(
          matchingUserAgentIds.map((key) => ({
            type: "delete" as const,
            key,
          }))
        )
      }

      const matchingConversationAgentIds: string[] = []
      for (const item of conversationAgentCol.values()) {
        if (item.agentId === agentId) {
          matchingConversationAgentIds.push(item.id)
        }
      }
      if (matchingConversationAgentIds.length > 0) {
        conversationAgentCol.utils.applyPatches(
          matchingConversationAgentIds.map((key) => ({
            type: "delete" as const,
            key,
          }))
        )
      }

      void queryClient.invalidateQueries({
        queryKey: ["user-agents", "list"],
      })

      router.replace("/a")
    },
  })
}
