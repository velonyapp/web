"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { agentsCollection } from "@/collections/agents"

export function useAgent(id: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ agent: agentsCollection })
        .where(({ agent }) => eq(agent.id, id))
        .findOne(),
  })
}
