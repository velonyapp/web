"use client"

import { and, eq, useLiveQuery } from "@tanstack/react-db"

import { conversationAgentsCollection } from "@/collections/conversation-agents"

export function useConversationAgent(conversationId: string, agentId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ conversationAgent: conversationAgentsCollection })
        .where(({ conversationAgent }) =>
          and(
            eq(conversationAgent.conversationId, conversationId),
            eq(conversationAgent.agentId, agentId)
          )
        )
        .findOne(),
  })
}
