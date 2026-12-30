"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationAgentsCollection } from "@/collections/conversation-agents"
import { conversationAgentPlaceholderKey } from "@/features/conversations/hooks/use-sync-conversation-agents"
import { deleteConversationAgent } from "@/services/delete-conversation-agent"
import type { ConversationAgent } from "@/types/conversation-agent"

export function useRemoveConversationAgent() {
  const client = useDbClient()
  const collection = client.collection(conversationAgentsCollection)

  return useMutation({
    mutationKey: ["conversation-agents", "remove"],
    retry: false,
    mutationFn: async (conversationAgent: ConversationAgent) => {
      const placeholderKey = conversationAgentPlaceholderKey(
        conversationAgent.conversationId,
        conversationAgent.agentId
      )

      collection.utils.applyPatches([
        {
          type: "delete",
          key: conversationAgent.id,
        },
        {
          type: "update",
          value: {
            id: placeholderKey,
            conversationId: conversationAgent.conversationId,
            agentId: conversationAgent.agentId,
            state: "missing",
            createTime: new Date(0),
          },
        },
      ])

      try {
        await deleteConversationAgent(
          conversationAgent.conversationId,
          conversationAgent.id
        )
      } catch (error) {
        collection.utils.applyPatches([
          ...(collection.has(placeholderKey)
            ? [{ type: "delete" as const, key: placeholderKey }]
            : []),
          {
            type: "update",
            value: conversationAgent,
          },
        ])

        throw error
      }
    },
  })
}
