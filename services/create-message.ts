import * as z from "zod"

import { MessageSchema, toMessage } from "@/services/schemas"
import {
  conversationsMock,
  messagesMock,
  usersMock,
} from "@/services/mock"
import type { Message } from "@/types/message"
import {
  conversationName,
  messageName,
  userName,
} from "@/lib/api/resource-names"

const CreateMessageResponseSchema = MessageSchema.transform(toMessage)

export async function createMessage(
  conversationId: string,
  messageId: string,
  userId: string,
  content: string
): Promise<Message> {
  const response = await fetchMock(conversationId, messageId, userId, content)
  const data: unknown = await response.json()
  return CreateMessageResponseSchema.parse(data)
}

async function fetchMock(
  conversationId: string,
  messageId: string,
  userId: string,
  content: string
): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  z.uuid().parse(messageId)

  const parent = conversationName.render({ conversation: conversationId })
  if (!conversationsMock.has(parent)) {
    throw new Error(`Conversation not found: ${conversationId}`)
  }

  // userId represents the authenticated caller in this mock.
  const user = usersMock.get(userName.render({ user: userId }))
  if (!user) {
    throw new Error(`User not found: ${userId}`)
  }

  const contentLength = Array.from(content).length
  if (contentLength === 0 || contentLength > 65536) {
    throw new Error("Message content must be between 1 and 65536 characters")
  }

  const now = new Date().toISOString()
  const message = {
    name: messageName.render({
      conversation: conversationId,
      message: messageId,
    }),
    user: user.name,
    content,
    createTime: now,
    updateTime: now,
  }

  if (messagesMock.has(message.name)) {
    throw new Error(`Message already exists: ${messageId}`)
  }

  toMessage(MessageSchema.parse(message))
  messagesMock.set(message.name, message)
  return Response.json(message)
}
