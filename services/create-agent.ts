import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { AgentSchema, toAgent } from "@/services/schemas"
import type { Agent, AgentPromptVisibility } from "@/types/agent"

const CreateAgentResponseSchema = AgentSchema.transform(toAgent)

export type CreateAgentInput = {
  alias: string
  description?: string
  internalSystemPrompt?: string
  internalSystemPromptVisibility?: AgentPromptVisibility
  externalSystemPrompt?: string
  externalSystemPromptVisibility?: AgentPromptVisibility
}

export async function createAgent({
  alias,
  description,
  internalSystemPrompt,
  internalSystemPromptVisibility,
  externalSystemPrompt,
  externalSystemPromptVisibility,
}: CreateAgentInput): Promise<Agent> {
  const response = await apiFetch("/api/agents", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      alias,
      ...(description !== undefined && { description }),
      ...(internalSystemPrompt !== undefined && { internalSystemPrompt }),
      ...(internalSystemPromptVisibility !== undefined && {
        internalSystemPromptVisibility,
      }),
      ...(externalSystemPrompt !== undefined && { externalSystemPrompt }),
      ...(externalSystemPromptVisibility !== undefined && {
        externalSystemPromptVisibility,
      }),
    }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return CreateAgentResponseSchema.parse(data)
}
