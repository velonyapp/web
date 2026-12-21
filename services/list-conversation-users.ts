import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationUserSchema, toConversationUser } from "@/services/schemas"
import type { ConversationUser } from "@/types/conversation-user"

type Options = {
  pageSize?: number
  pageToken?: string
}

const ListConversationUsersResponseSchema = z.object({
  conversationUsers: z
    .array(ConversationUserSchema.transform(toConversationUser))
    .default([]),
  nextPageToken: z.string().default(""),
})

export async function listConversationUsers(
  conversationId: string,
  options: Options = {}
): Promise<{
  conversationUsers: ConversationUser[]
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
    `/api/conversations/${encodeURIComponent(conversationId)}/users${query ? `?${query}` : ""}`
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListConversationUsersResponseSchema.parse(data)
}
