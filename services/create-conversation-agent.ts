import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { agentName } from "@/lib/api/resource-names"
import {
  ConversationAgentSchema,
  toConversationAgent,
} from "@/services/schemas"
import type { ConversationAgent } from "@/types/conversation-agent"

export async function createConversationAgent(
  conversationId: string,
  agentId: string
): Promise<ConversationAgent> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/agents`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        agent: agentName.render({ agent: agentId }),
      }),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return toConversationAgent(ConversationAgentSchema.parse(data))
}
