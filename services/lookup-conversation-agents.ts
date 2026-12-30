import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { agentName } from "@/lib/api/resource-names"
import {
  ConversationAgentSchema,
  toConversationAgent,
} from "@/services/schemas"
import type { ConversationAgent } from "@/types/conversation-agent"

const LookupConversationAgentsResponseSchema = z.object({
  conversationAgents: z
    .record(z.string(), ConversationAgentSchema.transform(toConversationAgent))
    .default({}),
})

const MAX_BATCH_SIZE = 100

export async function lookupConversationAgents(
  conversationId: string,
  agentIds: string[]
): Promise<Map<string, ConversationAgent>> {
  const conversationAgentMap = new Map<string, ConversationAgent>()
  if (agentIds.length === 0) {
    return conversationAgentMap
  }

  const allAgents = agentIds.map((id) =>
    id.startsWith("agents/") ? id : agentName.render({ agent: id })
  )

  for (let i = 0; i < allAgents.length; i += MAX_BATCH_SIZE) {
    const batch = allAgents.slice(i, i + MAX_BATCH_SIZE)
    const response = await apiFetch(
      `/api/conversations/${encodeURIComponent(conversationId)}/agents/lookup`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ agents: batch }),
      }
    )

    if (!response.ok) {
      throw await KratosError.fromResponse(response)
    }

    const data: unknown = await response.json()
    const { conversationAgents } =
      LookupConversationAgentsResponseSchema.parse(data)

    for (const conversationAgent of Object.values(conversationAgents)) {
      conversationAgentMap.set(conversationAgent.agentId, conversationAgent)
    }
  }

  return conversationAgentMap
}
