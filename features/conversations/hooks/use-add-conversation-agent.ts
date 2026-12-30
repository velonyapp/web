"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationAgentsCollection } from "@/collections/conversation-agents"
import { conversationAgentPlaceholderKey } from "@/features/conversations/hooks/use-sync-conversation-agents"
import { KratosError } from "@/lib/api/errors"
import { createConversationAgent } from "@/services/create-conversation-agent"
import { lookupConversationAgents } from "@/services/lookup-conversation-agents"

export function useAddConversationAgent(conversationId: string) {
  const client = useDbClient()
  const collection = client.collection(conversationAgentsCollection)

  return useMutation({
    mutationKey: ["conversation-agents", "add", conversationId],
    retry: false,
    mutationFn: async (agentId: string) => {
      const placeholderKey = conversationAgentPlaceholderKey(
        conversationId,
        agentId
      )

      try {
        const conversationAgent = await createConversationAgent(
          conversationId,
          agentId
        )

        collection.utils.applyPatches([
          ...(collection.has(placeholderKey)
            ? [{ type: "delete" as const, key: placeholderKey }]
            : []),
          {
            type: "update",
            value: conversationAgent,
          },
        ])

        return conversationAgent
      } catch (error) {
        if (
          error instanceof KratosError &&
          error.reason === "CONVERSATION_AGENT_ALREADY_EXISTS"
        ) {
          const existing = (
            await lookupConversationAgents(conversationId, [agentId])
          ).get(agentId)

          if (existing) {
            collection.utils.applyPatches([
              ...(collection.has(placeholderKey)
                ? [{ type: "delete" as const, key: placeholderKey }]
                : []),
              {
                type: "update",
                value: existing,
              },
            ])
          }
        }

        throw error
      }
    },
  })
}
