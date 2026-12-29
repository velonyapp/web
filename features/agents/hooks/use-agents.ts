"use client"

import { inArray, useLiveQuery } from "@tanstack/react-db"

import { agentsCollection } from "@/collections/agents"

export function useAgents(ids: string[]) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ agent: agentsCollection })
        .where(({ agent }) => inArray(agent.id, ids)),
  })
}
