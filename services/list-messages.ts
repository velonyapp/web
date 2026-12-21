import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { MessageSchema, toMessage } from "@/services/schemas"
import type { Message } from "@/types/message"

type Options = {
  pageSize?: number
  pageToken?: string
}

const ListMessagesResponseSchema = z.object({
  messages: z.array(MessageSchema.transform(toMessage)).default([]),
  nextPageToken: z.string().default(""),
})

export async function listMessages(
  conversationId: string,
  options: Options = {}
): Promise<{ messages: Message[]; nextPageToken: string }> {
  const params = new URLSearchParams()
  if (options.pageSize !== undefined) {
    params.set("pageSize", String(options.pageSize))
  }
  if (options.pageToken) {
    params.set("pageToken", options.pageToken)
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages${query ? `?${query}` : ""}`
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListMessagesResponseSchema.parse(data)
}
