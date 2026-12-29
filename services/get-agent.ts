import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { AgentSchema, toAgent } from "@/services/schemas"
import type { Agent } from "@/types/agent"

const GetAgentResponseSchema = AgentSchema.transform(toAgent)

export async function getAgent(id: string): Promise<Agent> {
  const response = await apiFetch(`/api/agents/${encodeURIComponent(id)}`)

  if (response.status === 404) {
    return {
      id,
      userId: "",
      state: "missing",
      alias: "",
      description: "",
      internalSystemPrompt: null,
      internalSystemPromptVisibility: "PRIVATE",
      externalSystemPrompt: null,
      externalSystemPromptVisibility: "PRIVATE",
      avatarUrl: null,
      createTime: new Date(0),
      updateTime: new Date(0),
    }
  }

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return GetAgentResponseSchema.parse(data)
}
