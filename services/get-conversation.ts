import {
  ConversationSchema,
  toConversation,
} from "@/services/schemas"
import { conversationsMock } from "@/services/mock"
import type { Conversation } from "@/types/conversation"

const GetConversationResponseSchema =
  ConversationSchema.transform(toConversation)

export async function getConversation(id: string): Promise<Conversation> {
  const response = await fetchMock(id)

  if (response.status === 404) {
    return {
      id,
      state: "missing",
      title: "",
      description: "",
      avatarUrl: null,
      createTime: new Date(0),
      updateTime: new Date(0),
    }
  }

  const data: unknown = await response.json()
  return GetConversationResponseSchema.parse(data)
}

async function fetchMock(id: string): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const conversation = conversationsMock.get(`conversations/${id}`)

  return conversation
    ? Response.json(conversation)
    : new Response(null, { status: 404 })
}
