import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { agentName } from "@/lib/api/resource-names"
import { AgentSchema, toAgent } from "@/services/schemas"
import type { Agent } from "@/types/agent"

const LookupAgentsResponseSchema = z.object({
  agents: z.record(z.string(), AgentSchema.transform(toAgent)).default({}),
})

const MAX_BATCH_SIZE = 100

export async function lookupAgents(ids: string[]): Promise<Map<string, Agent>> {
  const agentMap = new Map<string, Agent>()
  if (ids.length === 0) {
    return agentMap
  }

  const allNames = ids.map((id) =>
    id.startsWith("agents/") ? id : agentName.render({ agent: id })
  )

  for (let i = 0; i < allNames.length; i += MAX_BATCH_SIZE) {
    const batch = allNames.slice(i, i + MAX_BATCH_SIZE)
    const response = await apiFetch("/api/agents/lookup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ names: batch }),
    })

    if (!response.ok) {
      throw await KratosError.fromResponse(response)
    }

    const data: unknown = await response.json()
    const { agents } = LookupAgentsResponseSchema.parse(data)

    for (const name of batch) {
      agentMap.set(
        name,
        agents[name] ?? {
          id: agentName.match(name).agent.toString(),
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
      )
    }
  }

  return agentMap
}
