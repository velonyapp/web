"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { conversationAgentsCollection } from "@/collections/conversation-agents"

export function useConversationAgentList(conversationId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ conversationAgent: conversationAgentsCollection })
        .where(({ conversationAgent }) =>
          eq(conversationAgent.conversationId, conversationId)
        )
        .where(({ conversationAgent }) => eq(conversationAgent.state, "ready"))
        .orderBy(({ conversationAgent }) => conversationAgent.createTime, "asc")
        .orderBy(({ conversationAgent }) => conversationAgent.id, "asc"),
  })
}
