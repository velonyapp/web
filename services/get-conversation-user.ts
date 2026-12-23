import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationUserSchema, toConversationUser } from "@/services/schemas"
import type { ConversationUser } from "@/types/conversation-user"

const GetConversationUserResponseSchema =
  ConversationUserSchema.transform(toConversationUser)

export async function getConversationUser(
  conversationId: string,
  id: string
): Promise<ConversationUser> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/users/${encodeURIComponent(id)}`
  )

  if (response.status === 404) {
    return {
      id,
      conversationId,
      userId: "",
      role: "member",
      state: "missing",
      createTime: new Date(0),
      updateTime: new Date(0),
    }
  }

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return GetConversationUserResponseSchema.parse(data)
}
