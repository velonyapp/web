import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import {
  ConversationAgentSchema,
  toConversationAgent,
} from "@/services/schemas"
import type { ConversationAgent } from "@/types/conversation-agent"

type Options = {
  pageSize?: number
  pageToken?: string
}

const ListConversationAgentsResponseSchema = z.object({
  conversationAgents: z
    .array(ConversationAgentSchema.transform(toConversationAgent))
    .default([]),
  nextPageToken: z.string().default(""),
})

export async function listConversationAgents(
  conversationId: string,
  options: Options = {}
): Promise<{
  conversationAgents: ConversationAgent[]
  nextPageToken: string
}> {
  const params = new URLSearchParams()
  if (options.pageSize !== undefined) {
    params.set("pageSize", String(options.pageSize))
  }
  if (options.pageToken) {
    params.set("pageToken", options.pageToken)
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/agents${query ? `?${query}` : ""}`
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListConversationAgentsResponseSchema.parse(data)
}
