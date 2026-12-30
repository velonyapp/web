import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { agentName } from "@/lib/api/resource-names"
import { UserAgentSchema, toUserAgent } from "@/services/schemas"
import type { UserAgent } from "@/types/user-agent"

const LookupUserAgentsResponseSchema = z.object({
  userAgents: z
    .record(z.string(), UserAgentSchema.transform(toUserAgent))
    .default({}),
})

const MAX_BATCH_SIZE = 100

export async function lookupUserAgents(
  agentIds: string[]
): Promise<Map<string, UserAgent>> {
  const userAgentMap = new Map<string, UserAgent>()
  if (agentIds.length === 0) {
    return userAgentMap
  }

  const allAgents = agentIds.map((id) =>
    id.startsWith("agents/") ? id : agentName.render({ agent: id })
  )

  for (let i = 0; i < allAgents.length; i += MAX_BATCH_SIZE) {
    const batch = allAgents.slice(i, i + MAX_BATCH_SIZE)
    const response = await apiFetch("/api/users/me/agents/lookup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ agents: batch }),
    })

    if (!response.ok) {
      throw await KratosError.fromResponse(response)
    }

    const data: unknown = await response.json()
    const { userAgents } = LookupUserAgentsResponseSchema.parse(data)

    for (const userAgent of Object.values(userAgents)) {
      userAgentMap.set(userAgent.agentId, userAgent)
    }
  }

  return userAgentMap
}
