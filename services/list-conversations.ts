import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationSchema, toConversation } from "@/services/schemas"
import type { Conversation } from "@/types/conversation"

type Options = {
  pageSize?: number
  pageToken?: string
}

const ListConversationsResponseSchema = z.object({
  conversations: z
    .array(ConversationSchema.transform(toConversation))
    .default([]),
  nextPageToken: z.string().default(""),
})

export async function listConversations(options: Options = {}): Promise<{
  conversations: Conversation[]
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
    `/api/conversations${query ? `?${query}` : ""}`
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListConversationsResponseSchema.parse(data)
}
