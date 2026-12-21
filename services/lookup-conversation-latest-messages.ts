import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { messageName } from "@/lib/api/resource-names"
import { MessageSchema, toMessage } from "@/services/schemas"
import type { Message } from "@/types/message"

const LookupConversationLatestMessagesResponseSchema = z
  .object({
    messages: z
      .record(z.string(), MessageSchema.transform(toMessage))
      .default({}),
  })
  .transform(
    ({ messages }) =>
      new Map(
        Object.values(messages).map((message) => [
          message.conversationId,
          message,
        ])
      )
  )

export async function lookupConversationLatestMessages(
  conversationIds: string[]
): Promise<Map<string, Message>> {
  if (conversationIds.length === 0) {
    return new Map()
  }

  const names = conversationIds.map((id) =>
    messageName.render({ conversation: id, message: "latest" })
  )
  const response = await apiFetch("/api/conversations/-/messages/lookup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ names }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return LookupConversationLatestMessagesResponseSchema.parse(data)
}
