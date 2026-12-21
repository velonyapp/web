import {
  ConversationUserSchema,
  toConversationUser,
} from "@/services/schemas"
import { conversationUsersMock } from "@/services/mock"
import type { ConversationUser } from "@/types/conversation-user"
import { conversationUserName } from "@/lib/api/resource-names"

const GetConversationMeResponseSchema =
  ConversationUserSchema.transform(toConversationUser)

export async function getConversationMe(
  conversationId: string
): Promise<ConversationUser> {
  const name = conversationUserName.render({
    conversation: conversationId,
    conversation_user: "me",
  })
  const response = await fetchMock(name)

  if (response.status === 404) {
    return {
      id: "me",
      conversationId,
      userId: "",
      role: "member",
      state: "missing",
      createTime: new Date(0),
      updateTime: new Date(0),
    }
  }

  const data: unknown = await response.json()
  return GetConversationMeResponseSchema.parse(data)
}

async function fetchMock(name: string): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const { conversation } = conversationUserName.match(name)
  const parent = `conversations/${conversation}/users/`
  // The authenticated caller in this mock.
  const user = "users/0e276ae1-61d2-41d6-8293-d0be73112e85"
  const conversationUser = [...conversationUsersMock.values()].find(
    (sample) => sample.name.startsWith(parent) && sample.user === user
  )

  return conversationUser
    ? Response.json(conversationUser)
    : new Response(null, { status: 404 })
}
