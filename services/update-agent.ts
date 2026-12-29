import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { AgentSchema, toAgent } from "@/services/schemas"
import type { Agent, AgentPromptVisibility } from "@/types/agent"

const UpdateAgentResponseSchema = AgentSchema.transform(toAgent)

export type UpdateAgentInput = {
  alias?: string
  description?: string
  internalSystemPrompt?: string
  internalSystemPromptVisibility?: AgentPromptVisibility
  externalSystemPrompt?: string
  externalSystemPromptVisibility?: AgentPromptVisibility
}

export async function updateAgent(
  agentId: string,
  input: UpdateAgentInput
): Promise<Agent> {
  const paths: string[] = []
  const body: UpdateAgentInput = {}

  if (input.alias !== undefined) {
    paths.push("alias")
    body.alias = input.alias
  }
  if (input.description !== undefined) {
    paths.push("description")
    body.description = input.description
  }
  if (input.internalSystemPrompt !== undefined) {
    paths.push("internal_system_prompt")
    body.internalSystemPrompt = input.internalSystemPrompt
  }
  if (input.internalSystemPromptVisibility !== undefined) {
    paths.push("internal_system_prompt_visibility")
    body.internalSystemPromptVisibility = input.internalSystemPromptVisibility
  }
  if (input.externalSystemPrompt !== undefined) {
    paths.push("external_system_prompt")
    body.externalSystemPrompt = input.externalSystemPrompt
  }
  if (input.externalSystemPromptVisibility !== undefined) {
    paths.push("external_system_prompt_visibility")
    body.externalSystemPromptVisibility = input.externalSystemPromptVisibility
  }

  const params = new URLSearchParams()
  if (paths.length > 0) {
    params.set("update_mask", paths.join(","))
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/agents/${encodeURIComponent(agentId)}${query ? `?${query}` : ""}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return UpdateAgentResponseSchema.parse(data)
}
