"use client"

import { useSyncUserAgents } from "@/features/agents/hooks/use-sync-user-agents"

export function useSyncUserAgent(agentId: string, enabled = true) {
  return useSyncUserAgents(enabled && agentId ? [agentId] : [])
}
