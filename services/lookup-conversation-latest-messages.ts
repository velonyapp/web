import * as z from "zod"

import { MessageSchema, toMessage } from "@/services/schemas"
import { messagesMock } from "@/services/mock"
import type { Message } from "@/types/message"

const LookupConversationLatestMessagesResponseSchema = z
  .object({
    messages: z.record(z.string(), MessageSchema.transform(toMessage)),
  })
  .transform(({ messages }) => new Map(Object.entries(messages)))

export async function lookupConversationLatestMessages(
  conversationIds: string[]
): Promise<Map<string, Message>> {
  const response = await fetchMock(conversationIds)
  const data: unknown = await response.json()
  return LookupConversationLatestMessagesResponseSchema.parse(data)
}

async function fetchMock(conversationIds: string[]): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const ids = new Set(conversationIds)
  const messageMap = new Map<string, { data: unknown; message: Message }>()

  for (const sample of messagesMock.values()) {
    const message = toMessage(MessageSchema.parse(sample))

    if (!ids.has(message.conversationId)) {
      continue
    }

    const latest = messageMap.get(message.conversationId)?.message

    if (
      latest === undefined ||
      message.createTime.getTime() > latest.createTime.getTime() ||
      (message.createTime.getTime() === latest.createTime.getTime() &&
        message.id.localeCompare(latest.id) > 0)
    ) {
      messageMap.set(message.conversationId, { data: sample, message })
    }
  }

  return Response.json({
    messages: Object.fromEntries(
      Array.from(messageMap, ([id, { data }]) => [id, data])
    ),
  })
}
