import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { agentName } from "@/lib/api/resource-names"
import { UserAgentSchema, toUserAgent } from "@/services/schemas"
import type { UserAgent } from "@/types/user-agent"

type Options = {
  pageSize?: number
  pageToken?: string
  agentId?: string
}

const ListUserAgentsResponseSchema = z.object({
  userAgents: z.array(UserAgentSchema.transform(toUserAgent)).default([]),
  nextPageToken: z.string().default(""),
})

export async function listUserAgents(options: Options = {}): Promise<{
  userAgents: UserAgent[]
  nextPageToken: string
}> {
  const params = new URLSearchParams()
  if (options.pageSize !== undefined) {
    params.set("pageSize", String(options.pageSize))
  }
  if (options.pageToken) {
    params.set("pageToken", options.pageToken)
  }
  if (options.agentId) {
    params.set(
      "filter",
      `agent = "${agentName.render({ agent: options.agentId })}"`
    )
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/users/me/agents${query ? `?${query}` : ""}`
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListUserAgentsResponseSchema.parse(data)
}
