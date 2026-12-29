"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { userAgentsCollection } from "@/collections/user-agents"

export function useUserAgent(agentId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ userAgent: userAgentsCollection })
        .where(({ userAgent }) => eq(userAgent.agentId, agentId))
        .findOne(),
  })
}
