import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { agentName } from "@/lib/api/resource-names"
import { UserAgentSchema, toUserAgent } from "@/services/schemas"
import type { UserAgent } from "@/types/user-agent"

export async function createUserAgent(agentId: string): Promise<UserAgent> {
  const response = await apiFetch("/api/users/me/agents", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      agent: agentName.render({ agent: agentId }),
    }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return toUserAgent(UserAgentSchema.parse(data))
}
