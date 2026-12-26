import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import {
  ConversationInviteSchema,
  toConversationInvite,
} from "@/services/schemas"
import type { ConversationInvite } from "@/types/conversation-invite"

type Options = {
  pageSize?: number
  pageToken?: string
  active?: boolean
}

const ListConversationInvitesResponseSchema = z.object({
  conversationInvites: z
    .array(ConversationInviteSchema.transform(toConversationInvite))
    .default([]),
  nextPageToken: z.string().default(""),
})

export async function listConversationInvites(
  conversationId: string,
  options: Options = {}
): Promise<{
  conversationInvites: ConversationInvite[]
  nextPageToken: string
}> {
  const params = new URLSearchParams()
  if (options.pageSize !== undefined) {
    params.set("pageSize", String(options.pageSize))
  }
  if (options.pageToken) {
    params.set("pageToken", options.pageToken)
  }
  if (options.active !== undefined) {
    params.set("filter", options.active ? "active = true" : "active = false")
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/invites${query ? `?${query}` : ""}`
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListConversationInvitesResponseSchema.parse(data)
}
